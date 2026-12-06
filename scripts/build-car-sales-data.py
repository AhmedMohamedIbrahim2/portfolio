#!/usr/bin/env python3
"""Build reviewed aggregates for the Car Sales dataset explorer.

Input : data-private/car_sales.csv  (NOT committed - gitignored)
Output: content/car-sales-aggregates.json  (committed, reviewed)

Only group-level aggregates leave this script. Row-level fields - customer
name, phone, annual income - are never written to the output: no names, no
phones, no income values, no row samples, no individual price records.
"""
import csv, json, datetime, collections, pathlib, re, statistics

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'data-private' / 'car_sales.csv'
OUT = ROOT / 'content' / 'car-sales-aggregates.json'

rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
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

def ranked(d, by='sales'):
    return sorted(d.items(), key=lambda kv: kv[1][by], reverse=True)

def share(part, total):
    return round(part / total * 100, 1)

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
company_all = agg('Company')
company_23 = agg('Company', r23)
dealer_all = agg('Dealer_Name')
model_all = agg('Model')

bands = [('Under 20K', 0, 20000), ('20K-30K', 20000, 30000), ('30K-40K', 30000, 40000), ('40K-50K', 40000, 50000), ('50K+', 50000, 10**9)]
band_counts = [{'label': label, 'cars': sum(1 for r in data if lo <= r['_price'] < hi)} for label, lo, hi in bands]

avg = lambda rs: round(sum(r['_price'] for r in rs) / len(rs), 2) if rs else 0
s22, s23 = round(sum(r['_price'] for r in r22), 2), round(sum(r['_price'] for r in r23), 2)
prices = [r['_price'] for r in data]

body_avg = {k: avg([r for r in data if r['Body Style'] == k]) for k in body}
body_avg_sorted = sorted(body_avg.items(), key=lambda kv: kv[1], reverse=True)

dealer_rev = ranked(dealer_all, 'sales')
dealer_cars = ranked(dealer_all, 'cars')
company_23_sorted = ranked(company_23, 'sales')
company_all_sorted = ranked(company_all, 'sales')
model_sorted = ranked(model_all, 'cars')
region_sorted = ranked(region, 'sales')
color_sorted = ranked(color, 'cars')
trans_sorted = ranked(trans, 'cars')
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
    'totals': {
        'sales': round(sum(prices), 2), 'cars': n, 'avgPrice': avg(data),
        'medianPrice': round(statistics.median(prices), 2),
        'dealers': len(dealer_all), 'companies': len(company_all),
        'models': len(model_all), 'regions': len(region),
    },
    'yoy': {
        'y2022': {'sales': s22, 'cars': len(r22), 'avgPrice': avg(r22)},
        'y2023': {'sales': s23, 'cars': len(r23), 'avgPrice': avg(r23)},
        'growthPct': round((s23 - s22) / s22 * 100, 2),
        'unitsPct': round((len(r23) - len(r22)) / len(r22) * 100, 2),
    },
    'monthly': [{'m': k, 'sales': round(v['sales'], 2), 'cars': v['cars']} for k, v in sorted(monthly.items())],
    'bodyStyle': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'avgPrice': body_avg[k]} for k, v in ranked(body, 'cars')],
    'transmission': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'share': share(v['cars'], n)} for k, v in trans_sorted],
    'color': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'share': share(v['cars'], n)} for k, v in color_sorted],
    'companies': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'avgPrice': round(v['sales'] / v['cars'], 2)} for k, v in company_23_sorted[:8]],
    'dealers': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2), 'avgPrice': round(v['sales'] / v['cars'], 2)} for k, v in dealer_rev[:6]],
    'regions': [{'name': k, 'cars': v['cars'], 'sales': round(v['sales'], 2)} for k, v in region_sorted],
    'priceBands': band_counts,
    'answers': {
        'bodyStyle': {'name': ranked(body, 'cars')[0][0], 'cars': ranked(body, 'cars')[0][1]['cars'],
                      'share': share(ranked(body, 'cars')[0][1]['cars'], n)},
        'brand2023': {'name': company_23_sorted[0][0], 'cars': company_23_sorted[0][1]['cars'],
                      'sales': round(company_23_sorted[0][1]['sales'], 2)},
        'dealerCars': {'name': dealer_cars[0][0], 'cars': dealer_cars[0][1]['cars'],
                       'secondName': dealer_cars[1][0], 'secondCars': dealer_cars[1][1]['cars']},
        'dealerRevenue': {'name': dealer_rev[0][0], 'sales': round(dealer_rev[0][1]['sales'], 2), 'cars': dealer_rev[0][1]['cars']},
        'avgPriceByBody': {'highName': body_avg_sorted[0][0], 'highAvg': body_avg_sorted[0][1],
                           'lowName': body_avg_sorted[-1][0], 'lowAvg': body_avg_sorted[-1][1]},
        'region': {'name': region_sorted[0][0], 'cars': region_sorted[0][1]['cars'], 'sales': round(region_sorted[0][1]['sales'], 2)},
        'month': {'label': best_month, 'sales': round(best_month_v['sales'], 2), 'cars': best_month_v['cars']},
        'model': {'name': model_sorted[0][0], 'cars': model_sorted[0][1]['cars'],
                  'secondName': model_sorted[1][0], 'secondCars': model_sorted[1][1]['cars'],
                  'thirdName': model_sorted[2][0], 'thirdCars': model_sorted[2][1]['cars']},
        'transmission': {'autoCars': trans['Auto']['cars'], 'autoShare': share(trans['Auto']['cars'], n),
                         'manualCars': trans['Manual']['cars'], 'manualShare': share(trans['Manual']['cars'], n)},
        'colours': {'firstName': color_sorted[0][0], 'firstCars': color_sorted[0][1]['cars'],
                    'firstShare': share(color_sorted[0][1]['cars'], n),
                    'secondName': color_sorted[1][0], 'secondCars': color_sorted[1][1]['cars'],
                    'thirdName': color_sorted[2][0], 'thirdCars': color_sorted[2][1]['cars']},
        'price': {'avg': avg(data), 'median': round(statistics.median(prices), 2),
                  'min': min(prices), 'max': max(prices)},
        'growth': {'pct': round((s23 - s22) / s22 * 100, 2), 'unitsPct': round((len(r23) - len(r22)) / len(r22) * 100, 2),
                   's2022': s22, 's2023': s23},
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
print('dealer cars  ', dealer_cars[0][0], dealer_cars[0][1]['cars'], '|', dealer_cars[1][0], dealer_cars[1][1]['cars'])
print('dealer rev   ', [(k, round(v['sales'] / 1e6, 2)) for k, v in dealer_rev[:3]])
print('chev all     ', company_all['Chevrolet']['cars'], round(company_all['Chevrolet']['sales'] / 1e6, 2), 'M')
print('chev 2023    ', company_23['Chevrolet']['cars'], round(company_23['Chevrolet']['sales'] / 1e6, 2), 'M')
print('body avg     ', [(k, round(v / 1e3, 1)) for k, v in body_avg_sorted])
print('region top   ', region_sorted[0][0], region_sorted[0][1]['cars'], round(region_sorted[0][1]['sales'] / 1e6, 2))
print('month        ', best_month, round(best_month_v['sales'] / 1e6, 2), best_month_v['cars'])
print('model top    ', [(k, v['cars']) for k, v in model_sorted[:3]])
print('transmission ', payload['answers']['transmission'])
print('colours      ', payload['answers']['colours'])
print('price        ', payload['answers']['price'])
print('growth       ', payload['answers']['growth'])
