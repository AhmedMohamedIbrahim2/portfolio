#!/usr/bin/env python3
"""Aggregates for the Coffee Shop explorer. Input stays gitignored; output is group-level only."""
import csv, json, datetime, collections, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'data-private' / 'coffee.csv'
OUT = ROOT / 'content' / 'coffee-aggregates.json'

rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
for r in rows:
    r['_qty'] = int(r['transaction_qty'])
    r['_rev'] = r['_qty'] * float(r['unit_price'])
    r['_date'] = datetime.datetime.strptime(r['transaction_date'], '%d-%m-%Y').date()
    r['_hour'] = int(r['transaction_time'].split(':')[0])

n = len(rows)
revenue = round(sum(r['_rev'] for r in rows), 2)
qty = sum(r['_qty'] for r in rows)

def group(key):
    out = collections.defaultdict(lambda: {'tx': 0, 'rev': 0.0, 'qty': 0})
    for r in rows:
        g = out[r[key]]
        g['tx'] += 1
        g['rev'] += r['_rev']
        g['qty'] += r['_qty']
    return out

store = group('store_location')
cat = group('product_category')
ptype = group('product_type')
prod = group('product_detail')

def pack(d, k=99):
    return sorted(((name, v) for name, v in d.items()), key=lambda kv: kv[1]['rev'], reverse=True)[:k]

WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
by_day = collections.Counter()
by_hour = collections.Counter()
by_hour_rev = collections.defaultdict(float)
monthly = collections.defaultdict(float)
for r in rows:
    by_day[WEEK[r['_date'].weekday()]] += 1
    by_hour[r['_hour']] += 1
    by_hour_rev[r['_hour']] += r['_rev']
    monthly[r['_date'].strftime('%Y-%m')] += r['_rev']

best_month = max(monthly.items(), key=lambda kv: kv[1])
top_store = pack(store)[0]
peak_hour = by_hour.most_common(1)[0]
best_day = by_day.most_common(1)[0]
rev_per_tx = {k: round(v['rev'] / v['tx'], 2) for k, v in store.items()}
top_rev_per_tx = max(rev_per_tx.items(), key=lambda kv: kv[1])
months = sorted(monthly.items())

payload = {
    'meta': {
        'rows': n, 'firstSale': min(r['_date'] for r in rows).isoformat(),
        'lastSale': max(r['_date'] for r in rows).isoformat(),
        'source': 'https://www.kaggle.com/datasets/ahmedmohamedibrahim1/coffee-shop-sales-dataset',
        'note': 'Transaction aggregates computed at build time. No transaction-level rows are published.',
    },
    'totals': {'revenue': revenue, 'transactions': n, 'items': qty, 'avgTicket': round(revenue / n, 2),
               'stores': len(store), 'products': len(prod), 'categories': len(cat)},
    'stores': [{'name': k, 'tx': v['tx'], 'revenue': round(v['rev'], 2), 'revShare': round(v['rev'] / revenue * 100, 1),
                'revPerTx': round(v['rev'] / v['tx'], 2)} for k, v in pack(store)],
    'monthly': [{'m': k, 'revenue': round(v, 2)} for k, v in months],
    'byDay': [{'name': d, 'tx': by_day[d]} for d in WEEK],
    'byHour': [{'name': f'{h:02d}', 'tx': by_hour[h], 'revenue': round(by_hour_rev[h], 2)} for h in sorted(by_hour)],
    'categories': [{'name': k, 'revenue': round(v['rev'], 2), 'share': round(v['rev'] / revenue * 100, 1)} for k, v in pack(cat)],
    'types': [{'name': k, 'revenue': round(v['rev'], 2)} for k, v in pack(ptype, 8)],
    'products': [{'name': k, 'revenue': round(v['rev'], 2), 'qty': v['qty']} for k, v in pack(prod, 10)],
    'answers': {
        'topStore': {'name': top_store[0], 'revenue': round(top_store[1]['rev'], 2),
                     'share': round(top_store[1]['rev'] / revenue * 100, 1),
                     'secondName': pack(store)[1][0], 'secondRevenue': round(pack(store)[1][1]['rev'], 2)},
        'month': {'label': best_month[0], 'revenue': round(best_month[1], 2)},
        'hour': {'hour': peak_hour[0], 'tx': peak_hour[1]},
        'day': {'name': best_day[0], 'tx': best_day[1]},
        'category': {'name': pack(cat)[0][0], 'revenue': round(pack(cat)[0][1]['rev'], 2),
                     'share': round(pack(cat)[0][1]['rev'] / revenue * 100, 1)},
        'product': {'name': pack(prod)[0][0], 'revenue': round(pack(prod)[0][1]['rev'], 2)},
        'type': {'name': pack(ptype)[0][0], 'revenue': round(pack(ptype)[0][1]['rev'], 2)},
        'ticket': {'avg': round(revenue / n, 2), 'best': top_rev_per_tx[1], 'bestName': top_rev_per_tx[0]},
        'growth': {'first': months[0][0], 'firstRevenue': round(months[0][1], 2),
                   'last': months[-1][0], 'lastRevenue': round(months[-1][1], 2),
                   'pct': round((months[-1][1] - months[0][1]) / months[0][1] * 100, 1)},
        'coffeeTea': {'share': round((pack(cat)[0][1]['rev'] + pack(cat)[1][1]['rev']) / revenue * 100, 1)},
    },
}

blob = json.dumps(payload, ensure_ascii=False, indent=2)
OUT.write_text(blob + '\n', encoding='utf-8')
print('rows', n, 'revenue', revenue, 'avg ticket', round(revenue / n, 2))
print('stores', [(s['name'], s['revenue'], s['revShare']) for s in payload['stores']])
print('best month', best_month, 'peak hour', peak_hour, 'best day', best_day)
print('top product', payload['answers']['product'], 'top type', payload['answers']['type'])
print('growth', payload['answers']['growth'], 'coffee+tea', payload['answers']['coffeeTea'])
print('bytes', len(blob))
