'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {AnswerChart, type AnswerChartModel} from './answer-chart';

type Bucket = {name: string; cars: number; sales: number; avgPrice?: number; share?: number};
type Month = {m: string; sales: number; cars: number};

export type CarSalesData = {
  meta: {rows: number; firstSale: string; lastSale: string; source: string; license: string; note: string};
  totals: {
    sales: number;
    cars: number;
    avgPrice: number;
    medianPrice: number;
    dealers: number;
    companies: number;
    models: number;
    regions: number;
  };
  yoy: {
    y2022: {sales: number; cars: number; avgPrice: number};
    y2023: {sales: number; cars: number; avgPrice: number};
    growthPct: number;
    unitsPct: number;
  };
  monthly: Month[];
  bodyStyle: Bucket[];
  transmission: Bucket[];
  color: Bucket[];
  companies: Bucket[];
  dealers: Bucket[];
  regions: Bucket[];
  priceBands: {label: string; cars: number}[];
  answers: {
    bodyStyle: {name: string; cars: number; share: number};
    brand2023: {name: string; cars: number; sales: number};
    dealerCars: {name: string; cars: number; secondName: string; secondCars: number};
    dealerRevenue: {name: string; sales: number; cars: number};
    avgPriceByBody: {highName: string; highAvg: number; lowName: string; lowAvg: number};
    region: {name: string; cars: number; sales: number};
    month: {label: string; sales: number; cars: number};
    model: {name: string; cars: number; secondName: string; secondCars: number; thirdName: string; thirdCars: number};
    transmission: {autoCars: number; autoShare: number; manualCars: number; manualShare: number};
    colours: {
      firstName: string;
      firstCars: number;
      firstShare: number;
      secondName: string;
      secondCars: number;
      thirdName: string;
      thirdCars: number;
    };
    price: {avg: number; median: number; min: number; max: number};
    growth: {pct: number; unitsPct: number; s2022: number; s2023: number};
  };
};

const ACCENT = 'var(--color-accent)';
const TEAL = 'var(--color-teal)';
const HAIR = 'var(--color-hair-light)';

/** Bidi-isolated data token: keeps Latin names and money from reordering inside RTL text. */
function Iso({children}: {children: React.ReactNode}) {
  return <bdi dir="auto">{children}</bdi>;
}

function fmtNum(v: number, loc: 'en' | 'ar', digits = 0) {
  return new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(v);
}

function fmtYear(y: number, loc: 'en' | 'ar') {
  return new Intl.NumberFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {useGrouping: false}).format(y);
}

function fmtUsd(v: number, loc: 'en' | 'ar') {
  if (v >= 1e6) {
    const n = fmtNum(v / 1e6, loc, 2);
    return loc === 'ar' ? `${n} مليون دولار` : `$${n}M`;
  }
  if (v >= 1e3) {
    const n = fmtNum(v / 1e3, loc, 1);
    return loc === 'ar' ? `${n} ألف دولار` : `$${n}K`;
  }
  const n = fmtNum(v, loc, 0);
  return loc === 'ar' ? `${n} دولار` : `$${n}`;
}

function monthLabel(m: string, loc: 'en' | 'ar') {
  const [y, mo] = m.split('-');
  const d = new Date(Number(y), Number(mo) - 1, 1);
  return new Intl.DateTimeFormat(loc === 'ar' ? 'ar-EG' : 'en-US', {month: 'short', year: '2-digit'}).format(d);
}

function HBars({
  items,
  loc,
  valueOf,
  max,
  renderValue,
}: {
  items: Bucket[];
  loc: 'en' | 'ar';
  valueOf: 'sales' | 'cars';
  max: number;
  renderValue?: (b: Bucket) => string;
}) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((it, i) => (
        <li key={it.name}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 flex-1 break-words text-sm" dir="auto" style={{unicodeBidi: 'isolate'}}>
              {it.name}
            </span>
            <span className="index-label shrink-0 tabular-nums opacity-70" dir="auto" style={{unicodeBidi: 'isolate'}}>
              {renderValue ? renderValue(it) : valueOf === 'sales' ? fmtUsd(it.sales, loc) : fmtNum(it.cars, loc)}
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-sand)]/40 dark:bg-[var(--color-hair-dark)]">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${Math.max(2, (it[valueOf] / max) * 100)}%`,
                background: i === 0 ? ACCENT : i < 3 ? TEAL : 'var(--color-sand)',
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function TrendChart({data, loc}: {data: Month[]; loc: 'en' | 'ar'}) {
  const [hover, setHover] = useState<number | null>(null);
  const w = 560;
  const h = 210;
  const pad = {t: 16, r: 14, b: 26, l: 24};
  const max = Math.max(...data.map((d) => d.sales));
  const x = (i: number) => pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.sales).toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1).toFixed(1)},${h - pad.b} L${x(0).toFixed(1)},${h - pad.b} Z`;
  const active = hover === null ? data.length - 1 : hover;

  return (
    <div>
      <p className="index-label opacity-70">
        <Iso>{monthLabel(data[active].m, loc)}</Iso> · <Iso>{fmtUsd(data[active].sales, loc)}</Iso> ·{' '}
        <Iso>{fmtNum(data[active].cars, loc)}</Iso>
      </p>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 w-full" role="img" aria-label="Monthly sales">
        <defs>
          <linearGradient id="cs-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.28" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line x1={pad.l} y1={h - pad.b} x2={w - pad.r} y2={h - pad.b} stroke={HAIR} strokeWidth="1" />
        <path d={area} fill="url(#cs-area)" />
        <path d={line} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) =>
          i % (loc === 'ar' ? 4 : 3) === 0 ? (
            <text
              key={d.m}
              x={x(i)}
              y={h - 8}
              textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
              fontSize="10"
              fill="currentColor"
              opacity="0.5"
              fontFamily="var(--font-jbmono), monospace"
            >
              {monthLabel(d.m, loc)}
            </text>
          ) : null
        )}
        <circle cx={x(active)} cy={y(data[active].sales)} r="4" fill={ACCENT} />
        {data.map((d, i) => (
          <rect
            key={`hit-${d.m}`}
            x={x(i) - w / data.length / 2}
            y={pad.t}
            width={w / data.length}
            height={h - pad.t - pad.b}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
    </div>
  );
}

const QUESTION_ORDER = [
  'bodyStyle',
  'brand2023',
  'dealerCars',
  'dealerRevenue',
  'avgPriceByBody',
  'region',
  'month',
  'model',
  'transmission',
  'colours',
  'price',
  'growth',
] as const;

type Qid = (typeof QUESTION_ORDER)[number];

const SQL: Record<Qid, string> = {
  bodyStyle: `SELECT "Body Style", COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY cars DESC;`,
  brand2023: `SELECT Company, SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nWHERE EXTRACT(YEAR FROM Date) = 2023\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
  dealerCars: `SELECT Dealer_Name, COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY cars DESC\nLIMIT 2;`,
  dealerRevenue: `SELECT Dealer_Name, SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
  avgPriceByBody: `SELECT "Body Style", ROUND(AVG("Price ($)"), 2) AS avg_price\nFROM car_data\nGROUP BY 1\nORDER BY avg_price DESC;`,
  region: `SELECT Dealer_Region, SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
  month: `SELECT DATE_TRUNC('month', Date) AS m, SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
  model: `SELECT Model, COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY cars DESC\nLIMIT 3;`,
  transmission: `SELECT Transmission, COUNT(*) AS cars,\n       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share\nFROM car_data\nGROUP BY 1\nORDER BY cars DESC;`,
  colours: `SELECT Color, COUNT(*) AS cars,\n       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share\nFROM car_data\nGROUP BY 1\nORDER BY cars DESC\nLIMIT 3;`,
  price: `SELECT ROUND(AVG("Price ($)"), 2) AS avg_price,\n       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY "Price ($)") AS median_price,\n       MIN("Price ($)") AS low, MAX("Price ($)") AS high\nFROM car_data;`,
  growth: `SELECT EXTRACT(YEAR FROM Date) AS yr,\n       SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY 1;`,
};

/** Chart of the same result the written answer describes. */
function carChartFor(q: Qid, data: CarSalesData, locale: 'en' | 'ar'): AnswerChartModel {
  const a = data.answers;
  const money = (v: number) => fmtUsd(v, locale);
  const count = (v: number) => fmtNum(v, locale);

  switch (q) {
    case 'bodyStyle':
      return {
        kind: 'bars',
        points: data.bodyStyle.map((b) => ({label: b.name, value: b.cars, display: count(b.cars)})),
      };
    case 'brand2023':
      return {
        kind: 'bars',
        points: data.companies.slice(0, 6).map((c) => ({label: c.name, value: c.sales, display: money(c.sales)})),
      };
    case 'dealerCars':
      return {
        kind: 'bars',
        points: [...data.dealers]
          .sort((x, y) => y.cars - x.cars)
          .slice(0, 5)
          .map((d) => ({label: d.name, value: d.cars, display: count(d.cars)})),
      };
    case 'dealerRevenue':
      return {
        kind: 'bars',
        points: data.dealers.slice(0, 5).map((d) => ({label: d.name, value: d.sales, display: money(d.sales)})),
      };
    case 'avgPriceByBody':
      return {
        kind: 'bars',
        points: [...data.bodyStyle]
          .sort((x, y) => (y.avgPrice ?? 0) - (x.avgPrice ?? 0))
          .map((b) => ({label: b.name, value: b.avgPrice ?? 0, display: money(b.avgPrice ?? 0)})),
      };
    case 'region':
      return {
        kind: 'bars',
        points: data.regions.map((r) => ({label: r.name, value: r.sales, display: money(r.sales)})),
      };
    case 'month':
      return {
        kind: 'line',
        points: data.monthly.map((m) => ({label: monthLabel(m.m, locale), value: m.sales, display: money(m.sales)})),
      };
    case 'model':
      return {
        kind: 'bars',
        points: [
          {label: a.model.name, value: a.model.cars, display: count(a.model.cars)},
          {label: a.model.secondName, value: a.model.secondCars, display: count(a.model.secondCars)},
          {label: a.model.thirdName, value: a.model.thirdCars, display: count(a.model.thirdCars)},
        ],
      };
    case 'transmission':
      return {
        kind: 'bars',
        points: [
          {
            label: data.transmission[0]?.name ?? 'Auto',
            value: a.transmission.autoCars,
            display: count(a.transmission.autoCars),
          },
          {
            label: data.transmission[1]?.name ?? 'Manual',
            value: a.transmission.manualCars,
            display: count(a.transmission.manualCars),
          },
        ],
      };
    case 'colours':
      return {
        kind: 'bars',
        points: data.color.map((c) => ({label: c.name, value: c.cars, display: count(c.cars)})),
      };
    case 'price':
      return {
        kind: 'kpi',
        value: money(a.price.avg),
        label: locale === 'ar' ? 'متوسط السعر' : 'Average price',
        caption:
          locale === 'ar'
            ? `الوسيط ${money(a.price.median)} · من ${money(a.price.min)} إلى ${money(a.price.max)}`
            : `Median ${money(a.price.median)} · ${money(a.price.min)} to ${money(a.price.max)}`,
      };
    case 'growth':
      return {
        kind: 'bars',
        points: [
          {label: fmtYear(2022, locale), value: a.growth.s2022, display: money(a.growth.s2022)},
          {label: fmtYear(2023, locale), value: a.growth.s2023, display: money(a.growth.s2023)},
        ],
      };
  }
}

export function DatasetExplorer({data, locale}: {data: CarSalesData; locale: 'en' | 'ar'}) {
  const t = useTranslations('explorer');
  const [q, setQ] = useState<Qid>('bodyStyle');
  const a = data.answers;

  const tokens = useMemo(() => {
    const map: Record<string, string> = {};
    const put = (k: string, v: string) => {
      map[k] = `\u2068${v}\u2069`;
    };
    switch (q) {
      case 'bodyStyle':
        put('{name}', a.bodyStyle.name);
        put('{cars}', fmtNum(a.bodyStyle.cars, locale));
        put('{share}', fmtNum(a.bodyStyle.share, locale, 1));
        break;
      case 'brand2023':
        put('{name}', a.brand2023.name);
        put('{sales}', fmtUsd(a.brand2023.sales, locale));
        put('{cars}', fmtNum(a.brand2023.cars, locale));
        break;
      case 'dealerCars':
        put('{name}', a.dealerCars.name);
        put('{cars}', fmtNum(a.dealerCars.cars, locale));
        put('{secondName}', a.dealerCars.secondName);
        put('{secondCars}', fmtNum(a.dealerCars.secondCars, locale));
        break;
      case 'dealerRevenue':
        put('{name}', a.dealerRevenue.name);
        put('{sales}', fmtUsd(a.dealerRevenue.sales, locale));
        put('{cars}', fmtNum(a.dealerRevenue.cars, locale));
        break;
      case 'avgPriceByBody':
        put('{highName}', a.avgPriceByBody.highName);
        put('{highAvg}', fmtUsd(a.avgPriceByBody.highAvg, locale));
        put('{lowName}', a.avgPriceByBody.lowName);
        put('{lowAvg}', fmtUsd(a.avgPriceByBody.lowAvg, locale));
        break;
      case 'region':
        put('{name}', a.region.name);
        put('{sales}', fmtUsd(a.region.sales, locale));
        put('{cars}', fmtNum(a.region.cars, locale));
        break;
      case 'month':
        put('{month}', monthLabel(a.month.label, locale));
        put('{sales}', fmtUsd(a.month.sales, locale));
        put('{cars}', fmtNum(a.month.cars, locale));
        break;
      case 'model':
        put('{name}', a.model.name);
        put('{cars}', fmtNum(a.model.cars, locale));
        put('{secondName}', a.model.secondName);
        put('{secondCars}', fmtNum(a.model.secondCars, locale));
        put('{thirdName}', a.model.thirdName);
        put('{thirdCars}', fmtNum(a.model.thirdCars, locale));
        break;
      case 'transmission':
        put('{autoCars}', fmtNum(a.transmission.autoCars, locale));
        put('{autoShare}', fmtNum(a.transmission.autoShare, locale, 1));
        put('{manualCars}', fmtNum(a.transmission.manualCars, locale));
        put('{manualShare}', fmtNum(a.transmission.manualShare, locale, 1));
        break;
      case 'colours':
        put('{firstName}', a.colours.firstName);
        put('{firstCars}', fmtNum(a.colours.firstCars, locale));
        put('{firstShare}', fmtNum(a.colours.firstShare, locale, 1));
        put('{secondName}', a.colours.secondName);
        put('{secondCars}', fmtNum(a.colours.secondCars, locale));
        put('{thirdName}', a.colours.thirdName);
        put('{thirdCars}', fmtNum(a.colours.thirdCars, locale));
        break;
      case 'price':
        put('{avg}', fmtUsd(a.price.avg, locale));
        put('{median}', fmtUsd(a.price.median, locale));
        put('{min}', fmtUsd(a.price.min, locale));
        put('{max}', fmtUsd(a.price.max, locale));
        break;
      case 'growth':
        put('{pct}', fmtNum(a.growth.pct, locale, 1));
        put('{unitsPct}', fmtNum(a.growth.unitsPct, locale, 1));
        put('{s2022}', fmtUsd(a.growth.s2022, locale));
        put('{s2023}', fmtUsd(a.growth.s2023, locale));
        break;
    }
    return map;
  }, [q, a, locale]);

  const answer = useMemo(() => {
    const template = t(`ask.a.${q}`);
    return Object.entries(tokens).reduce((acc, [k, v]) => acc.split(k).join(v), template);
  }, [q, tokens, t]);

  const chart = useMemo(() => carChartFor(q, data, locale), [q, data, locale]);

  const kpis = [
    {v: fmtNum(data.totals.cars, locale), l: t('kpi.cars')},
    {v: fmtUsd(data.totals.sales, locale), l: t('kpi.sales')},
    {v: fmtUsd(data.totals.avgPrice, locale), l: t('kpi.avgPrice')},
    {v: fmtNum(data.totals.dealers, locale), l: t('kpi.dealers')},
  ];

  return (
    <div>
      <p className="index-label text-[var(--color-accent)]">{t('kicker')}</p>
      <h2 className="font-[family-name:var(--font-display)] mt-3 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
        {t('title')}
      </h2>
      <p className="text-muted-c mt-3 max-w-xl leading-relaxed">{t('intro')}</p>
      <p className="index-label mt-2 opacity-60">
        <Iso>{fmtNum(data.meta.rows, locale)}</Iso> {t('rowsWord')} · {t('range')}
      </p>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-hair-light)] bg-[var(--color-hair-light)] dark:border-[var(--color-hair-dark)] dark:bg-[var(--color-hair-dark)] md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.l} className="bg-[var(--color-paper)] px-5 py-4 dark:bg-[var(--color-canvas)]">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--color-accent)]">
              <Iso>{k.v}</Iso>
            </p>
            <p className="index-label mt-1 opacity-70">{k.l}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <div>
          <p className="index-label">{t('charts.trend')}</p>
          <TrendChart data={data.monthly} loc={locale} />
        </div>
        <div>
          <p className="index-label">{t('charts.body')}</p>
          <HBars items={data.bodyStyle} loc={locale} valueOf="cars" max={Math.max(...data.bodyStyle.map((b) => b.cars))} />
        </div>
        <div>
          <p className="index-label">{t('charts.companies')}</p>
          <HBars items={data.companies} loc={locale} valueOf="sales" max={Math.max(...data.companies.map((b) => b.sales))} />
        </div>
        <div>
          <p className="index-label">{t('charts.dealers')}</p>
          <HBars items={data.dealers} loc={locale} valueOf="sales" max={Math.max(...data.dealers.map((b) => b.sales))} />
        </div>
        <div>
          <p className="index-label">{t('charts.bands')}</p>
          <HBars
            items={data.priceBands.map((b, i) => ({
              name: t(`bands.${['u20', 'b20', 'b30', 'b40', 'b50'][i]}`),
              cars: b.cars,
              sales: 0,
            }))}
            loc={locale}
            valueOf="cars"
            max={Math.max(...data.priceBands.map((b) => b.cars))}
          />
        </div>
        <div>
          <p className="index-label">{t('charts.yoy')}</p>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {[
              {k: 2022, d: data.yoy.y2022},
              {k: 2023, d: data.yoy.y2023},
            ].map((row) => (
              <div key={row.k} className="rounded-xl border border-[var(--color-hair-light)] p-4 dark:border-[var(--color-hair-dark)]">
                <p className="index-label opacity-60">
                  <Iso>{fmtYear(row.k, locale)}</Iso>
                </p>
                <p className="font-[family-name:var(--font-display)] mt-1 text-xl font-semibold">
                  <Iso>{fmtUsd(row.d.sales, locale)}</Iso>
                </p>
                <p className="index-label mt-1 opacity-70">
                  <Iso>{fmtNum(row.d.cars, locale)}</Iso> {t('carsWord')}
                </p>
              </div>
            ))}
            <p className="text-muted-c col-span-2 text-sm">
              {t('yoyLine', {pct: fmtNum(data.yoy.growthPct, locale, 1), units: fmtNum(data.yoy.unitsPct, locale, 1)})}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-[var(--color-accent)]/40 p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="index-label text-[var(--color-accent)]">{t('ask.title')}</p>
          <p className="index-label opacity-60">{t('ask.note')}</p>
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-[300px_1fr]">
          <ul className="space-y-1">
            {QUESTION_ORDER.map((id) => {
              const on = id === q;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setQ(id)}
                    aria-pressed={on}
                    className={`w-full rounded-lg px-3 py-2 text-start text-sm transition-colors ${
                      on
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'text-muted-c hover:bg-[var(--color-sand)]/40 dark:hover:bg-[var(--color-hair-dark)]/50'
                    }`}
                  >
                    {t(`ask.q.${id}`)}
                  </button>
                </li>
              );
            })}
          </ul>
          <div>
            <p data-explorer-answer className="font-[family-name:var(--font-display)] text-xl leading-snug md:text-2xl">
              {answer}
            </p>
            <AnswerChart chart={chart} />
            <p className="index-label mt-5 opacity-60">{t('ask.sql')}</p>
            <pre
              dir="ltr"
              className="mt-2 overflow-x-auto rounded-lg bg-[var(--color-sand)]/40 p-4 text-start text-xs leading-relaxed text-[var(--color-ink)] dark:bg-[var(--color-hair-dark)]/40 dark:text-[var(--color-paper)]"
            >
              <code>{SQL[q]}</code>
            </pre>
          </div>
        </div>
      </div>

      <p className="index-label mt-6 opacity-50">{t('credit')}</p>
    </div>
  );
}
