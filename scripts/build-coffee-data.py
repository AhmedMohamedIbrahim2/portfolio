"""Build the coffee explorer aggregates from his own workbook.

Source: data-private/coffee-excel.xlsx (sheets: orders 794 rows, customers, products).
Only group totals are emitted. No customer name, email, phone or address is written.
"""
import json, re, zipfile, datetime
from collections import defaultdict
from xml.etree import ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
SRC = 'data-private/coffee-excel.xlsx'
OUT = 'content/coffee-aggregates.json'


def load(path):
    z = zipfile.ZipFile(path)
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        r = ET.fromstring(z.read('xl/sharedStrings.xml'))
        for si in r.findall(NS + 'si'):
            ss.append(''.join(t.text or '' for t in si.iter(NS + 't')))
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    rmap = {r.get('Id'): r.get('Target') for r in rels}
    sheets = {}
    for s in wb.find(NS + 'sheets'):
        rid = s.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')
        t = rmap[rid]
        if not t.startswith('xl/'):
            t = 'xl/' + t.lstrip('/')
        sheets[s.get('name')] = t
    return z, ss, sheets


def rows(z, ss, target):
    r = ET.fromstring(z.read(target))
    out = []
    for row in r.iter(NS + 'row'):
        cells = {}
        for c in row.findall(NS + 'c'):
            col = re.match(r'([A-Z]+)', c.get('r')).group(1)
            v = c.find(NS + 'v')
            isel = c.find(NS + 'is')
            val = None
            if c.get('t') == 's' and v is not None:
                val = ss[int(v.text)]
            elif c.get('t') == 'inlineStr' and isel is not None:
                val = ''.join(t.text or '' for t in isel.iter(NS + 't'))
            elif v is not None:
                val = v.text
                try:
                    f = float(val)
                    val = int(f) if f == int(f) else f
                except ValueError:
                    pass
            cells[col] = val
        out.append(cells)
    return out


def table(z, ss, sheets, name):
    rs = rows(z, ss, sheets[name])
    head = rs[0]
    cols = {v: k for k, v in head.items() if v}
    data = []
    for r in rs[1:]:
        if not any(r.values()):
            continue
        data.append({name_: r.get(col) for name_, col in cols.items()})
    return data


def serial_to_date(n):
    return datetime.date(1899, 12, 30) + datetime.timedelta(days=int(n))


z, ss, sheets = load(SRC)
orders = table(z, ss, sheets, 'orders')
products = table(z, ss, sheets, 'products')

profit = {}
for p in products:
    if p.get('Product ID') is not None:
        profit[p['Product ID']] = float(p.get('Profit') or 0)
price_per_100g = {}
for p in products:
    if p.get('Product ID') is not None:
        price_per_100g[p['Product ID']] = float(p.get('Price per 100g') or 0)

MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

total_sales = 0.0
units = 0
order_ids = set()
by_country = defaultdict(lambda: {'sales': 0.0, 'orders': set(), 'units': 0})
by_year = defaultdict(lambda: {'sales': 0.0, 'orders': set()})
by_month = defaultdict(float)
by_type = defaultdict(lambda: {'sales': 0.0, 'units': 0})
by_roast = defaultdict(lambda: {'sales': 0.0, 'units': 0})
by_size = defaultdict(lambda: {'sales': 0.0, 'units': 0})
by_loyalty = defaultdict(lambda: {'sales': 0.0, 'orders': set()})
by_type_profit = defaultdict(float)
years = set()
biggest = 0.0

for o in orders:
    sales = float(o.get('Sales') or 0)
    qty = int(o.get('Quantity') or 0)
    oid = o.get('Order ID')
    total_sales += sales
    units += qty
    if oid:
        order_ids.add(oid)
    d = serial_to_date(o['Order Date']) if o.get('Order Date') else None
    if d:
        years.add(d.year)
        by_year[d.year]['sales'] += sales
        by_year[d.year]['orders'].add(oid)
        by_month[d.month] += sales
    c = o.get('Country') or 'Unknown'
    by_country[c]['sales'] += sales
    by_country[c]['orders'].add(oid)
    by_country[c]['units'] += qty
    t = o.get('Coffee Type Name') or 'Unknown'
    by_type[t]['sales'] += sales
    by_type[t]['units'] += qty
    r = o.get('Roast Type Name') or 'Unknown'
    by_roast[r]['sales'] += sales
    by_roast[r]['units'] += qty
    s = o.get('Size')
    by_size[str(s)]['sales'] += sales
    by_size[str(s)]['units'] += qty
    loy = o.get('Loyalty Card') or 'Unknown'
    by_loyalty[loy]['sales'] += sales
    by_loyalty[loy]['orders'].add(oid)
    by_type_profit[t] += qty * profit.get(o.get('Product ID'), 0.0)
    biggest = max(biggest, sales)

round2 = lambda v: round(v + 0.0, 2)
share = lambda v: round(100.0 * v / total_sales, 1) if total_sales else 0.0

out = {
    'totals': {
        'sales': round2(total_sales),
        'orders': len(order_ids),
        'lines': len(orders),
        'units': units,
        'customers': len({o.get('Customer ID') for o in orders if o.get('Customer ID')}),
        'aov': round2(total_sales / len(order_ids)) if order_ids else 0,
        'years': sorted(years),
        'firstYear': min(years) if years else None,
        'lastYear': max(years) if years else None,
        'biggestOrder': round2(biggest),
        'profit': round2(sum(by_type_profit.values())),
        'profitMargin': round(100.0 * sum(by_type_profit.values()) / total_sales, 1) if total_sales else 0.0,
    },
    'country': sorted(
        [
            {'name': k, 'sales': round2(v['sales']), 'share': share(v['sales']), 'orders': len(v['orders']), 'units': v['units']}
            for k, v in by_country.items()
        ],
        key=lambda x: -x['sales'],
    ),
    'year': [
        {'name': str(y), 'sales': round2(by_year[y]['sales']), 'orders': len(by_year[y]['orders'])}
        for y in sorted(by_year)
    ],
    'month': [{'name': MONTHS[m - 1], 'month': m, 'sales': round2(by_month[m])} for m in range(1, 13)],
    'coffeeType': sorted(
        [
            {'name': k, 'sales': round2(v['sales']), 'share': share(v['sales']), 'units': v['units'], 'profit': round2(by_type_profit[k])}
            for k, v in by_type.items()
        ],
        key=lambda x: -x['sales'],
    ),
    'roast': sorted(
        [{'name': k, 'sales': round2(v['sales']), 'share': share(v['sales']), 'units': v['units']} for k, v in by_roast.items()],
        key=lambda x: -x['sales'],
    ),
    'size': sorted(
        [
            {
                'name': k,
                'sales': round2(v['sales']),
                'share': share(v['sales']),
                'units': v['units'],
                'per100g': round2(
                    sum(price_per_100g.get(o.get('Product ID'), 0.0) for o in orders if str(o.get('Size')) == k)
                    / max(1, sum(1 for o in orders if str(o.get('Size')) == k))
                ),
            }
            for k, v in by_size.items()
        ],
        key=lambda x: float(x['name']),
    ),
    'loyalty': {
        k: {'sales': round2(v['sales']), 'orders': len(v['orders']), 'share': share(v['sales']),
            'aov': round2(v['sales'] / len(v['orders'])) if v['orders'] else 0}
        for k, v in by_loyalty.items()
    },
}

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print(json.dumps({k: out[k] for k in ('totals', 'country', 'year')}, ensure_ascii=False, indent=1))
print('types:', [(t['name'], t['sales'], t['share']) for t in out['coffeeType']])
print('roast:', [(t['name'], t['sales'], t['share']) for t in out['roast']])
print('size:', [(t['name'], t['sales'], t['share'], t['per100g']) for t in out['size']])
print('loyalty:', out['loyalty'])
print('month:', [(m['name'], m['sales']) for m in out['month']])
