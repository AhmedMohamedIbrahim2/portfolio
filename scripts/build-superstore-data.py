"""Build the Superstore explorer aggregates from his own workbook.

Source: data-private/superstore.xlsx (Orders 9,994 rows, Return 296 returned orders).
Group totals only; no customer name or address is emitted.
"""
import json, re, zipfile, datetime
from collections import defaultdict
from xml.etree import ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
SRC = 'data-private/superstore.xlsx'
OUT = 'content/superstore-aggregates.json'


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


def table(z, ss, sheets, name):
    r = ET.fromstring(z.read(sheets[name]))
    rs = []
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
        rs.append(cells)
    head = rs[0]
    cols = {v: k for k, v in head.items() if v}
    out = []
    for r in rs[1:]:
        if not any(r.values()):
            continue
        out.append({k: r.get(col) for k, col in cols.items()})
    return out


def serial(n):
    return datetime.date(1899, 12, 30) + datetime.timedelta(days=int(n))


z, ss, sheets = load(SRC)
orders = table(z, ss, sheets, 'Orders')
returns = {r['Order ID'] for r in table(z, ss, sheets, 'Return') if r.get('Returned') == 'Yes'}

tot = defaultdict(float)
by_cat = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'orders': set(), 'returned': set()})
by_sub = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'qty': 0})
by_region = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'orders': set()})
by_state = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'orders': set()})
by_seg = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'orders': set()})
by_ship = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'orders': set()})
by_year = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'orders': set()})
by_month = defaultdict(float)
by_disc = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0, 'lines': 0})
by_cat_return = defaultdict(lambda: {'orders': set(), 'returned': set()})
prods = defaultdict(lambda: {'sales': 0.0, 'profit': 0.0})

for o in orders:
    sales = float(o.get('Sales') or 0)
    profit = float(o.get('Profit') or 0)
    qty = int(o.get('Quantity') or 0)
    disc = float(o.get('Discount') or 0)
    oid = o.get('Order ID')
    tot['sales'] += sales
    tot['profit'] += profit
    tot['units'] += qty
    tot['lines'] += 1
    tot['discountSum'] += disc
    tot['days'] += float(o.get('Delivery Duration') or 0)
    cat = o.get('Category') or 'Unknown'
    for bucket, key in ((by_cat, cat), (by_region, o.get('Region')), (by_state, o.get('State')),
                        (by_seg, o.get('Segment')), (by_ship, o.get('Ship Mode'))):
        bucket[key]['sales'] += sales
        bucket[key]['profit'] += profit
        bucket[key]['orders'].add(oid)
    by_cat[cat]['returned'].add(oid) if oid in returns else None
    by_cat_return[cat]['orders'].add(oid)
    if oid in returns:
        by_cat_return[cat]['returned'].add(oid)
    sub = o.get('Sub-Category') or 'Unknown'
    by_sub[sub]['sales'] += sales
    by_sub[sub]['profit'] += profit
    by_sub[sub]['qty'] += qty
    d = serial(o['Order Date']) if o.get('Order Date') else None
    if d:
        by_year[d.year]['sales'] += sales
        by_year[d.year]['profit'] += profit
        by_year[d.year]['orders'].add(oid)
        by_month[d.month] += sales
    band = '0%' if disc == 0 else ('1-10%' if disc <= 0.1 else ('11-20%' if disc <= 0.2 else ('21-40%' if disc <= 0.4 else 'Over 40%')))
    by_disc[band]['sales'] += sales
    by_disc[band]['profit'] += profit
    by_disc[band]['lines'] += 1
    p = o.get('Product Name') or ''
    prods[p]['sales'] += sales
    prods[p]['profit'] += profit

order_ids = {o.get('Order ID') for o in orders}
returned_orders = order_ids & returns
round2 = lambda v: round(v + 0.0, 2)
MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

def rows(d, extra=None):
    out = []
    for k, v in d.items():
        r = {'name': k, 'sales': round2(v['sales']), 'profit': round2(v['profit']),
             'orders': len(v['orders']) if 'orders' in v else 0,
             'margin': round(100.0 * v['profit'] / v['sales'], 1) if v['sales'] else 0.0}
        if extra:
            r.update(extra(k, v))
        out.append(r)
    return sorted(out, key=lambda x: -x['sales'])

out = {
    'totals': {
        'sales': round2(tot['sales']),
        'profit': round2(tot['profit']),
        'margin': round(100.0 * tot['profit'] / tot['sales'], 1),
        'orders': len(order_ids),
        'lines': int(tot['lines']),
        'units': int(tot['units']),
        'customers': len({o.get('Customer ID') for o in orders}),
        'avgDiscount': round(100.0 * tot['discountSum'] / tot['lines'], 1),
        'avgDelivery': round(tot['days'] / tot['lines'], 1),
        'returnedOrders': len(returned_orders),
        'returnRate': round(100.0 * len(returned_orders) / len(order_ids), 1),
        'years': sorted({serial(o['Order Date']).year for o in orders if o.get('Order Date')}),
    },
    'category': rows(by_cat, lambda k, v: {'returnRate': round(100.0 * len(v['returned']) / len(v['orders']), 1)}),
    'subCategory': sorted(
        [{'name': k, 'sales': round2(v['sales']), 'profit': round2(v['profit']), 'qty': v['qty'],
          'margin': round(100.0 * v['profit'] / v['sales'], 1) if v['sales'] else 0.0} for k, v in by_sub.items()],
        key=lambda x: -x['profit'],
    ),
    'region': rows(by_region),
    'state': rows(by_state)[:10],
    'segment': rows(by_seg),
    'shipMode': rows(by_ship),
    'year': [{'name': str(y), 'sales': round2(by_year[y]['sales']), 'profit': round2(by_year[y]['profit']),
              'orders': len(by_year[y]['orders'])} for y in sorted(by_year)],
    'month': [{'name': MONTHS[m - 1], 'month': m, 'sales': round2(by_month[m])} for m in range(1, 13)],
    'discount': [
        {'name': b, 'sales': round2(by_disc[b]['sales']), 'profit': round2(by_disc[b]['profit']),
         'margin': round(100.0 * by_disc[b]['profit'] / by_disc[b]['sales'], 1) if by_disc[b]['sales'] else 0.0,
         'lines': by_disc[b]['lines']}
        for b in ['0%', '1-10%', '11-20%', '21-40%', 'Over 40%']
    ],
    'topProducts': sorted(
        [{'name': k, 'sales': round2(v['sales']), 'profit': round2(v['profit'])} for k, v in prods.items()],
        key=lambda x: -x['profit'],
    )[:5],
}

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

print(json.dumps(out['totals'], indent=1))
print('category', [(c['name'], c['sales'], c['profit'], c['margin'], c['returnRate']) for c in out['category']])
print('sub top', [(c['name'], c['profit'], c['margin']) for c in out['subCategory'][:4]])
print('sub bottom', [(c['name'], c['profit'], c['margin']) for c in out['subCategory'][-4:]])
print('region', [(c['name'], c['sales'], c['margin']) for c in out['region']])
print('segment', [(c['name'], c['sales'], c['margin']) for c in out['segment']])
print('ship', [(c['name'], c['sales'], c['margin']) for c in out['shipMode']])
print('year', [(y['name'], y['sales'], y['profit']) for y in out['year']])
print('month', [(m['name'], m['sales']) for m in out['month']])
print('discount', [(b['name'], b['profit'], b['margin'], b['lines']) for b in out['discount']])
print('state top', [(s['name'], s['sales'], s['profit']) for s in out['state'][:5]])
