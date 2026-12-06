#!/usr/bin/env python3
"""Build reviewed aggregates for the Pizza Sales explorer.

Input : data-private/pizza_sales.csv (gitignored)
Output: content/pizza-aggregates.json (committed)

Only group-level aggregates leave this script. The dataset has no customer
fields at all - it is order lines, pizza names and prices - but the same rule
applies: no row-level records are published, only counts, sums and averages.
"""
import csv, json, datetime, collections, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'data-private' / 'pizza_sales.csv'
OUT = ROOT / 'content' / 'pizza-aggregates.json'

rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
for r in rows:
    r['_qty'] = int(r['quantity'])
    r['_price'] = float(r['total_price'])
    r['_date'] = datetime.datetime.strptime(r['order_date'], '%d-%m-%Y').date()
    r['_hour'] = int(r['order_time'].split(':')[0])

n = len(rows)
orders = {r['order_id'] for r in rows}
revenue = round(sum(r['_price'] for r in rows), 2)
qty = sum(r['_qty'] for r in rows)

def group(key):
    out = collections.defaultdict(lambda: {'qty': 0, 'revenue': 0.0, 'lines': 0})
    for r in rows:
        g = out[r[key]]
        g['qty'] += r['_qty']
        g['revenue'] += r['_price']
        g['lines'] += 1
    return out

def rows_of(d, k=99):
    return sorted(d.items(), key=lambda kv: kv[1]['revenue'], reverse=True)[:k]

cat = group('pizza_category')
size = group('pizza_size')
pizza = group('pizza_name')

by_hour = collections.Counter()
by_hour_rev = collections.defaultdict(float)
for r in rows:
    by_hour[r['_hour']] += 1
    by_hour_rev[r['_hour']] += r['_price']

WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
by_day = collections.Counter()
by_day_rev = collections.defaultdict(float)
for r in rows:
    by_day[WEEK[r['_date'].weekday()]] += 1
    by_day_rev[WEEK[r['_date'].weekday()]] += r['_price']

monthly = collections.defaultdict(lambda: {'revenue': 0.0, 'orders': set()})
for r in rows:
    m = r['_date'].strftime('%Y-%m')
    monthly[m]['revenue'] += r['_price']
    monthly[m]['orders'].add(r['order_id'])

pizza_qty = sorted(((k, v['qty'], round(v['revenue'], 2)) for k, v in pizza.items()), key=lambda x: x[1], reverse=True)
size_rev_total = sum(v['revenue'] for v in size.values())
top_day = max(by_day.items(), key=lambda kv: kv[1])
peak_hours = sorted(((h, c) for h, c in by_hour.items()), key=lambda kv: kv[1], reverse=True)[:3]
best_month = max(monthly.items(), key=lambda kv: kv[1]['revenue'])

payload = {
    'meta': {
        'rows': n,
        'orders': len(orders),
        'firstSale': min(r['_date'] for r in rows).isoformat(),
        'lastSale': max(r['_date'] for r in rows).isoformat(),
        'source': 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/pizza-sales-dataset',
        'license': 'see dataset page',
        'note': 'Order-line aggregates computed at build time. No order-level rows are published.',
    },
    'totals': {
        'revenue': revenue,
        'orders': len(orders),
        'pizzas': qty,
        'aov': round(revenue / len(orders), 2),
        'perOrder': round(qty / len(orders), 2),
        'items': len(pizza),
        'categories': len(cat),
        'sizes': len(size),
    },
    'monthly': [{'m': k, 'revenue': round(v['revenue'], 2), 'orders': len(v['orders'])} for k, v in sorted(monthly.items())],
    'byDay': [{'name': d, 'orders': by_day[d], 'revenue': round(by_day_rev[d], 2)} for d in WEEK],
    'byHour': [{'name': f'{h:02d}', 'orders': by_hour[h], 'revenue': round(by_hour_rev[h], 2)} for h in sorted(by_hour)],
    'categories': [{'name': k, 'qty': v['qty'], 'revenue': round(v['revenue'], 2), 'share': round(v['qty'] / qty * 100, 1)} for k, v in rows_of(cat)],
    'sizes': [{'name': k, 'qty': v['qty'], 'revenue': round(v['revenue'], 2),
               'qtyShare': round(v['qty'] / qty * 100, 1),
               'revShare': round(v['revenue'] / size_rev_total * 100, 1)} for k, v in sorted(size.items(), key=lambda kv: kv[1]['qty'], reverse=True)],
    'pizzas': [{'name': k, 'qty': q, 'revenue': rev} for k, q, rev in pizza_qty],
    'answers': {
        'revenue': {'revenue': revenue, 'orders': len(orders)},
        'aov': {'aov': round(revenue / len(orders), 2), 'perOrder': round(qty / len(orders), 2), 'pizzas': qty},
        'day': {'name': top_day[0], 'orders': top_day[1], 'revenue': round(by_day_rev[top_day[0]], 2)},
        'hours': {'first': peak_hours[0][0], 'firstOrders': peak_hours[0][1], 'second': peak_hours[1][0], 'secondOrders': peak_hours[1][1]},
        'topPizza': {'name': pizza_qty[0][0], 'qty': pizza_qty[0][1]},
        'lowPizza': {'name': pizza_qty[-1][0], 'qty': pizza_qty[-1][1]},
        'category': {'name': rows_of(cat)[0][0], 'qty': rows_of(cat)[0][1]['qty'], 'share': round(rows_of(cat)[0][1]['qty'] / qty * 100, 1)},
        'size': {'name': max(size.items(), key=lambda kv: kv[1]['qty'])[0],
                 'qtyShare': round(max(size.items(), key=lambda kv: kv[1]['qty'])[1]['qty'] / qty * 100, 1),
                 'revShare': round(max(size.items(), key=lambda kv: kv[1]['qty'])[1]['revenue'] / size_rev_total * 100, 1)},
        'month': {'label': best_month[0], 'revenue': round(best_month[1]['revenue'], 2), 'orders': len(best_month[1]['orders'])},
        'topThree': [{'name': k, 'qty': q} for k, q, _ in pizza_qty[:3]],
        'revenuePerPizza': round(revenue / qty, 2),
    },
}

blob = json.dumps(payload, ensure_ascii=False, indent=2)
OUT.write_text(blob + '\n', encoding='utf-8')
print('rows', n, 'orders', len(orders), 'revenue', revenue, 'qty', qty, 'aov', round(revenue / len(orders), 2))
print('day', top_day, '| hours', peak_hours)
print('top', pizza_qty[:3], 'low', pizza_qty[-1])
print('sizes', payload['sizes'])
print('best month', best_month[0], round(best_month[1]['revenue'], 2))
print('bytes', len(blob))
