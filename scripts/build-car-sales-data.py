#!/usr/bin/env python3
"""Build reviewed aggregates for the Car Sales dataset explorer.

Input : data-private/car_sales.csv  (NOT committed - gitignored)
Output: content/car-sales-aggregates.json  (committed, reviewed)

Only group-level aggregates leave this script. Row-level fields - customer
name, phone, annual income - are never read into the output: no names, no
phones, no income values, no row samples, no individual price records.
"""
import csv, json, datetime, collections, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'data-private' / 'car_sales.csv'
OUT = ROOT / 'content' / 'car-sales-aggregates.json'

DENY = {'Customer Name', 'Phone', 'Annual Income'}

rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
cols = list(rows[0].keys())
price = lambda r: float(r['Price ($)'].strip().replace(',', '').replace('$', ''))
def dt(r):
    m, d, y = r['Date'].strip().split('/')
    return datetime.date(int(y), int(m), int(d))

data = [dict(r, _price=price(r), _date=dt(r)) for r in rows]
n = len(data)

def agg(key, subset=None):
    out = collections.defaultdict(lambda: {'cars': 0, 'sales': 0.0})
    for r in (subset if subset is not None else data):
        o = out[r[key]]
        o['cars'] += 1
        o['sales'] += r['_price']
    return out

def top(d, k, by='sales'):
    return sorted(d.items(), key=lambda kv: kv[1][by], reverse=True)[:k]

r22 = [r for r in data if r['_date'].year == 2022]
r23 = [r for r in data if r['_date'].year == 2023]

monthly = collections.defaultdict(lambda: {'cars': 0, 'sales': 0.0})
for r in data:
    m = r['_date'].strftime('%Y-%m')
    monthly[m]['cars'] += 1
    monthly[m]['sales'] += r['_price']

body = agg('Body Style')
trans = agg('Transmission')
color = agg('Color')
region = agg('Dealer_Region')
company = agg('Company', r23)
dealer = agg('Dealer_Name', r23)
company_all = agg('Company')
dealer_all = agg('Dealer_Name')

bands = [('Under 20K', 0, 20000), ('20K-30K', 20000, 30000), ('30K-40K', 30000, 40000), ('40K-50K', 40000, 50000), ('50K+', 50000, 10**9)]
band_counts = []
for label, lo, hi in bands:
    c = sum(1 for r in data if lo <= r['_price'] < hi)
    band_counts.append({'label': label, 'cars': c})

avg = lambda rs: round(sum(r['_price'] for r in rs) / len(rs), 2) if rs else 0
s22 = round(sum(r['_price'] for r in r22), 2)
s23 = round(sum(r['_price'] for r in r23), 2)

top_body, top_body_v = top(body, 1)[0]
top_company, top_company_v = top(company, 1)[0]
top_dealer, top_dealer_v = top(dealer, 1)[0]
best_month, best_month_v = max(monthly.items(), key=lambda kv: kv[1]['sales'])

payload = {
    'meta': {
        'rows': n,
        'firstSale': min(r['_date'] for r in data).isoformat(),
        'lastSale': max(r['_date'] for r in data).isoformat(),
        'source': 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/car-sales-dashboard',
        'license': 'Apache 2.0',
        'note': 'Aggregates computed at build time from the same 23,906-row dataset behind the dashboard. No customer-level rows are published.',
    },
    'totals': {'sales': round(sum(r['_price'] for r in data), 2), 'cars': n, 'avgPrice': avg(data),
               'dealers': len(dealer_all), 'companies': len(company_all), 'models': len({r['Model'] for r in data}),
               'regions': len(region)},
    'yoy': {
        'y2022': {'sales': s22, 'cars': len(r22), 'avgPrice': avg(r22)},
        'y2023': {'sales': s23, 'cars': len(r23), 'avgPrice': avg(r23)},
        'growthPct': round((s23 - s22) / s22 * 100, 2),
    },
    'monthly': [{'m': k, **{'sales': round(v['sales'], 2), 'cars': v['cars']}} for k, v in sorted(monthly.items())],
    'bodyStyle': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'avgPrice': avg([r for r in data if r['Body Style'] == k])} for k, v in top(body, 5)],
    'transmission': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2)} for k, v in top(trans, 2)],
    'color': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2)} for k, v in top(color, 3)],
    'companies': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'avgPrice': round(v['sales'] / v['cars'], 2)} for k, v in top(company, 8)],
    'dealers': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'avgPrice': round(v['sales'] / v['cars'], 2)} for k, v in top(dealer, 6)],
    'regions': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2)} for k, v in top(region, 7)],
    'priceBands': band_counts,
    'answers': {
        'bodyStyle': {'name': top_body, 'cars': top_body_v['cars'], 'share': round(top_body_v['cars'] / n * 100, 1)},
        'company': {'name': top_company, 'sales': round(top_company_v['sales'], 2), 'cars': top_company_v['cars']},
        'dealer': {'name': top_dealer, 'sales': round(top_dealer_v['sales'], 2), 'cars': top_dealer_v['cars']},
        'growth': {'pct': round((s23 - s22) / s22 * 100, 2), 's2022': s22, 's2023': s23},
        'month': {'label': best_month, 'sales': round(best_month_v['sales'], 2), 'cars': best_month_v['cars']},
        'avgPrice': {'overall': avg(data), 'min': min(r['_price'] for r in data), 'max': max(r['_price'] for r in data)},
    },
}

blob = json.dumps(payload, ensure_ascii=False, indent=2)

# Safety net: no row-level value may reach the published file.
def strings(node):
    if isinstance(node, str):
        yield node
    elif isinstance(node, dict):
        for k, v in node.items():
            yield k
            yield from strings(v)
    elif isinstance(node, list):
        for v in node:
            yield from strings(v)

texts = [t for t in strings(payload)]
joined = ' | '.join(texts).lower()
for banned in ('customer name', 'annual income', 'phone', 'car_id', 'c_cnd'):
    assert banned not in joined, banned
phones = {r['Phone'].strip() for r in rows}
assert not [t for t in texts if t.strip() in phones], 'phone value as string'
incomes = {r['Annual Income'].strip() for r in rows}
assert not [t for t in texts if t.strip() in incomes], 'income value as string'
published = ' | '.join([x['name'] for x in payload['dealers'] + payload['companies'] + payload['regions']]).lower()
leaks = [nm for nm in {r['Customer Name'].strip() for r in rows if len(r['Customer Name'].strip()) >= 4}
         if re.search(r'\b' + re.escape(nm.lower()) + r'\b', joined) and nm.lower() not in published]
assert not leaks, 'customer names in output: %s' % leaks
OUT.write_text(blob + '\n', encoding='utf-8')
print('rows', n, 'bytes', len(blob))
print('top company', top_company, round(top_company_v['sales'] / 1e6, 2), 'M')
print('top dealer', top_dealer, round(top_dealer_v['sales'] / 1e6, 2), 'M')
print('best month', best_month, round(best_month_v['sales'] / 1e6, 2), 'M')
print('growth', payload['yoy']['growthPct'])
print('body', payload['bodyStyle'])
print('bands', band_counts)
