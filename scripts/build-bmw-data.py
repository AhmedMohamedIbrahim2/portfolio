"""Build content/bmw-aggregates.json from the BMW car sales sheet.

Aggregate-only: every published number is a group total, average or share.
No individual row leaves this script.

The sheet arrives with Engine_Size_L holding dates instead of litres, so that
column is never published. Everything else is recomputed from the rows.
"""
import json
import pandas as pd

SRC = 'data-private/bmw.xlsx'
OUT = 'content/bmw-aggregates.json'

DASH_MODELS = ['M3', 'i8', 'X3', 'X6']
DASH_YEARS = [2022, 2023, 2024]

df = pd.read_excel(SRC, sheet_name=0)
df.columns = [c.strip() for c in df.columns]

for col in ['Model', 'Region', 'Color', 'Fuel_Type', 'Transmission', 'Sales_Classification']:
    df[col] = df[col].astype(str).str.strip()

for col in ['Year', 'Price_USD', 'Sales_Volume', 'Mileage_KM']:
    df[col] = pd.to_numeric(df[col], errors='coerce')

# Engine_Size_L in this export is a date column; keep it out of every figure.
df = df.drop(columns=['Engine_Size_L'])
df = df.dropna(subset=['Year', 'Price_USD', 'Sales_Volume', 'Mileage_KM'])


def pct(a, b):
    return round(100.0 * a / b, 1) if b else 0.0


def group(col, order=None):
    rows = []
    for name, g in df.groupby(col):
        rows.append(
            {
                'name': str(name),
                'rows': int(len(g)),
                'price': int(round(g['Price_USD'].sum())),
                'volume': int(round(g['Sales_Volume'].sum())),
                'avgPrice': int(round(g['Price_USD'].mean())),
                'avgMileage': int(round(g['Mileage_KM'].mean())),
            }
        )
    rows.sort(key=lambda r: (order.index(r['name']) if order and r['name'] in order else 99, -r['price']))
    return rows


def model_rows():
    out = []
    for name, g in df.groupby('Model'):
        colors = g.groupby('Color')['Price_USD'].sum().sort_values(ascending=False)
        auto = int((g['Transmission'] == 'Automatic').sum())
        out.append(
            {
                'name': str(name),
                'rows': int(len(g)),
                'price': int(round(g['Price_USD'].sum())),
                'volume': int(round(g['Sales_Volume'].sum())),
                'avgPrice': int(round(g['Price_USD'].mean())),
                'avgMileage': int(round(g['Mileage_KM'].mean())),
                'topColor': str(colors.index[0]),
                'topColorPrice': int(round(colors.iloc[0])),
                'autoShare': pct(auto, len(g)),
                'highShare': pct(int((g['Sales_Classification'] == 'High').sum()), len(g)),
            }
        )
    out.sort(key=lambda r: -r['price'])
    return out


def by_year():
    out = []
    for year, g in df.groupby('Year'):
        out.append(
            {
                'year': int(year),
                'rows': int(len(g)),
                'price': int(round(g['Price_USD'].sum())),
                'volume': int(round(g['Sales_Volume'].sum())),
                'avgPrice': int(round(g['Price_USD'].mean())),
                'avgMileage': int(round(g['Mileage_KM'].mean())),
            }
        )
    out.sort(key=lambda r: r['year'])
    return out


BANDS = [(0, 25000, 'Under 25K'), (25000, 50000, '25-50K'), (50000, 100000, '50-100K'),
         (100000, 150000, '100-150K'), (150000, 10 ** 9, '150K+')]


def by_mileage():
    out = []
    for lo, hi, name in BANDS:
        g = df[(df['Mileage_KM'] >= lo) & (df['Mileage_KM'] < hi)]
        if not len(g):
            continue
        out.append(
            {
                'name': name,
                'rows': int(len(g)),
                'price': int(round(g['Price_USD'].sum())),
                'avgPrice': int(round(g['Price_USD'].mean())),
                'avgMileage': int(round(g['Mileage_KM'].mean())),
            }
        )
    return out


def dashboard():
    """Reproduce the four Power BI model pages: one model, 2022-2024, all years."""
    d = df[df['Year'].isin(DASH_YEARS)]
    models = []
    for name in DASH_MODELS:
        g = d[d['Model'] == name]
        colors = g.groupby('Color')['Price_USD'].sum().sort_values(ascending=False)
        models.append(
            {
                'name': name,
                'rows': int(len(g)),
                'price': int(round(g['Price_USD'].sum())),
                'volume': int(round(g['Sales_Volume'].sum())),
                'manual': int((g['Transmission'] == 'Manual').sum()),
                'automatic': int((g['Transmission'] == 'Automatic').sum()),
                'colors': [{'name': str(c), 'price': int(round(v))} for c, v in colors.items()],
            }
        )
    return {'years': DASH_YEARS, 'models': models}


by_model = model_rows()
by_yr = by_year()
colors = group('Color')
regions = group('Region')
fuels = group('Fuel_Type')
trans = group('Transmission')
classes = group('Sales_Classification')
mileage = by_mileage()
dash = dashboard()

total_rows = int(len(df))
total_price = int(round(df['Price_USD'].sum()))
total_volume = int(round(df['Sales_Volume'].sum()))

# where does the file's engine-size column actually sit
raw = pd.read_excel(SRC, sheet_name=0)
eng = raw['Engine_Size_L']
eng_numeric = pd.to_numeric(eng, errors='coerce')

data = {
    'meta': {
        'rows': total_rows,
        'models': int(df['Model'].nunique()),
        'firstYear': int(df['Year'].min()),
        'lastYear': int(df['Year'].max()),
        'source': 'BMW car sales records, 2010-2024, supplied as a single Excel sheet',
        'note': 'Group totals, averages and shares only. Engine_Size_L is excluded: in the supplied export that column holds dates, not litres, so no engine-size figure is published.',
        'engineColumn': {
            'published': False,
            'reason': 'holds dates in the supplied export',
            'numericValues': int(eng_numeric.notna().sum()),
        },
    },
    'totals': {
        'rows': total_rows,
        'models': int(df['Model'].nunique()),
        'years': int(df['Year'].nunique()),
        'price': total_price,
        'volume': total_volume,
        'avgPrice': int(round(df['Price_USD'].mean())),
        'avgMileage': int(round(df['Mileage_KM'].mean())),
        'high': int((df['Sales_Classification'] == 'High').sum()),
        'low': int((df['Sales_Classification'] == 'Low').sum()),
        'highShare': pct(int((df['Sales_Classification'] == 'High').sum()), total_rows),
        'manual': int((df['Transmission'] == 'Manual').sum()),
        'automatic': int((df['Transmission'] == 'Automatic').sum()),
        'manualShare': pct(int((df['Transmission'] == 'Manual').sum()), total_rows),
        'regions': int(df['Region'].nunique()),
        'colors': int(df['Color'].nunique()),
        'fuels': int(df['Fuel_Type'].nunique()),
        'pricePerRow': int(round(df['Price_USD'].mean())),
    },
    'byModel': by_model,
    'byYear': by_yr,
    'byColor': colors,
    'byRegion': regions,
    'byFuel': fuels,
    'byTransmission': trans,
    'byClass': classes,
    'byMileage': mileage,
    'dashboard': dash,
}

with open(OUT, 'w', encoding='utf-8') as fh:
    json.dump(data, fh, ensure_ascii=False, indent=2)

print('wrote', OUT)
print('totals', json.dumps(data['totals']))
print('\nbyModel (all years):')
for m in by_model:
    print(f"  {m['name']:9s} rows={m['rows']:5d} price={m['price']/1e6:7.2f}M vol={m['volume']/1e6:6.2f}M avg={m['avgPrice']:6d} top={m['topColor']:6s} auto={m['autoShare']:5.1f}% high={m['highShare']:4.1f}%")
print('\nbyYear:')
for y in by_yr:
    print(f"  {y['year']} rows={y['rows']:5d} price={y['price']/1e6:7.2f}M avg={y['avgPrice']:6d} vol={y['volume']/1e6:6.2f}M")
print('\ncolors:', [(c['name'], round(c['price'] / 1e6, 2), c['rows']) for c in colors])
print('regions:', [(c['name'], round(c['price'] / 1e6, 2), c['avgPrice']) for c in regions])
print('fuels:', [(c['name'], round(c['price'] / 1e6, 2), c['rows'], c['avgPrice']) for c in fuels])
print('trans:', [(c['name'], c['rows'], round(c['price'] / 1e6, 2)) for c in trans])
print('classes:', [(c['name'], c['rows'], c['avgPrice']) for c in classes])
print('mileage:', [(c['name'], c['rows'], c['avgPrice']) for c in mileage])
print('\ndashboard (2022-2024):')
for m in dash['models']:
    print(f"  {m['name']:3s} rows={m['rows']:4d} price={m['price']/1e6:7.2f}M vol={m['volume']/1e6:5.2f}M man={m['manual']} auto={m['automatic']} colors={[(c['name'], round(c['price']/1e6,1)) for c in m['colors']]}")
print('\nengine column non-numeric:', int(eng_numeric.isna().sum()), 'of', len(eng))
