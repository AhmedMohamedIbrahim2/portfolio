"""Build content/bike-aggregates.json from the bike_buyers sheet.

Aggregate-only: every published number is a group total or a group rate.
No individual row, name or income leaves this script.
"""
import json
import pandas as pd

SRC = 'data-private/bike.xlsx'
OUT = 'content/bike-aggregates.json'

df = pd.read_excel(SRC, sheet_name='bike_buyers')
df.columns = [c.strip() for c in df.columns]
# the source sheet spells it "Martial Status"
if 'Martial Status' in df.columns:
    df = df.rename(columns={'Martial Status': 'Marital Status'})

YES = 'Yes'


def pct(a, b):
    return round(100.0 * a / b, 1) if b else 0.0


def rate_table(col, order=None):
    g = df.groupby(col)['Purchased Bike']
    rows = []
    for name, grp in df.groupby(col):
        bought = int((grp['Purchased Bike'] == YES).sum())
        total = int(len(grp))
        rows.append(
            {
                'name': str(name),
                'total': total,
                'bought': bought,
                'rate': pct(bought, total),
                'avgIncomeBought': round(float(grp.loc[grp['Purchased Bike'] == YES, 'Income'].mean()), 0)
                if bought
                else 0,
            }
        )
    if order:
        rows.sort(key=lambda r: order.index(r['name']) if r['name'] in order else 99)
    else:
        rows.sort(key=lambda r: -r['rate'])
    return rows


bought = int((df['Purchased Bike'] == YES).sum())
total = int(len(df))
yes = df[df['Purchased Bike'] == YES]
no = df[df['Purchased Bike'] != YES]

income_bands = [
    ('Under 30K', 0, 30000),
    ('30-50K', 30000, 50000),
    ('50-70K', 50000, 70000),
    ('70-90K', 70000, 90000),
    ('90K+', 90000, 10**9),
]
bands = []
for label, lo, hi in income_bands:
    seg = df[(df['Income'] >= lo) & (df['Income'] < hi)]
    b = int((seg['Purchased Bike'] == YES).sum())
    bands.append({'name': label, 'total': int(len(seg)), 'bought': b, 'rate': pct(b, len(seg))})

data = {
    'meta': {
        'rows': total,
        'source': 'Bike Sales dataset - buyer demographics with Purchased Bike as the target',
        'note': 'Group totals and purchase rates only. No individual buyer, name or income is published.',
    },
    'totals': {
        'buyers': total,
        'bought': bought,
        'notBought': total - bought,
        'rate': pct(bought, total),
        'avgIncome': round(float(df['Income'].mean()), 0),
        'avgIncomeBought': round(float(yes['Income'].mean()), 0),
        'avgIncomeNot': round(float(no['Income'].mean()), 0),
        'avgAge': round(float(df['Age'].mean()), 0),
        'avgAgeBought': round(float(yes['Age'].mean()), 0),
        'childrenAvg': round(float(df['Children'].mean()), 2),
        'regions': int(df['Region'].nunique()),
        'occupations': int(df['Occupation'].nunique()),
    },
    'gender': rate_table('Gender'),
    'ageBracket': rate_table('Age Brackets', order=['Adolescent', 'Middle Age', 'Old']),
    'commute': rate_table(
        'Commute Distance',
        order=['0-1 Miles', '1-2 Miles', '2-5 Miles', '5-10 Miles', 'More than 10 Miles'],
    ),
    'region': rate_table('Region'),
    'education': rate_table('Education'),
    'occupation': rate_table('Occupation'),
    'cars': rate_table('Cars', order=[0, 1, 2, 3, 4]),
    'homeOwner': rate_table('Home Owner'),
    'marital': rate_table('Marital Status'),
    'children': rate_table('Children', order=[0, 1, 2, 3, 4, 5]),
    'incomeBands': bands,
}

# stringify the car/children keys so the JSON stays uniform
for key in ('cars', 'children'):
    for row in data[key]:
        row['name'] = str(row['name'])

best = lambda rows: max(rows, key=lambda r: r['rate'])  # noqa: E731
worst = lambda rows: min(rows, key=lambda r: r['rate'])  # noqa: E731

data['answers'] = {
    'share': {'bought': bought, 'total': total, 'rate': pct(bought, total)},
    'income': {
        'boughtAvg': data['totals']['avgIncomeBought'],
        'notAvg': data['totals']['avgIncomeNot'],
        'diff': round(data['totals']['avgIncomeBought'] - data['totals']['avgIncomeNot'], 0),
    },
    'ageBracket': best(data['ageBracket']),
    'commute': best(data['commute']),
    'region': best(data['region']),
    'gender': best(data['gender']),
    'education': best(data['education']),
    'occupation': best(data['occupation']),
    'cars': best(data['cars']),
    'homeOwner': best(data['homeOwner']),
    'marital': best(data['marital']),
    'children': best(data['children']),
    'incomeBand': best(data['incomeBands']),
    'lowest': {
        'commute': worst(data['commute']),
        'ageBracket': worst(data['ageBracket']),
    },
}

with open(OUT, 'w', encoding='utf-8') as fh:
    json.dump(data, fh, ensure_ascii=False, indent=2)

print('wrote', OUT)
print(json.dumps({k: data['totals'][k] for k in data['totals']}, indent=1))
print('best age:', data['answers']['ageBracket'])
print('best commute:', data['answers']['commute'])
print('gender:', data['gender'])
print('region:', data['region'])
