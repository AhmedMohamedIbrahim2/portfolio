'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';

type Bucket = {name: string; cars: number; sales: number; avgPrice?: number};
type Month = {m: string; sales: number; cars: number};

export type CarSalesData = {
  meta: {rows: number; firstSale: string; lastSale: string; source: string; license: string; note: string};
  totals: {sales: number; cars: number; avgPrice: number; dealers: number; companies: number; models: number; regions: number};
  yoy: {y2022: {sales: number; cars: number; avgPrice: number}; y2023: {sales: number; cars: number; avgPrice: number}; growthPct: number};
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
    company: {name: string; sales: number; cars: number};
    dealer: {name: string; sales: number; cars: number};
    growth: {pct: number; s2022: number; s2023: number};
    month: {label: string; sales: number; cars: number};
    avgPrice: {overall: number; min: number; max: number};
  };
};

const ACCENT = 'var(--color-accent)';
const TEAL = 'var(--color-teal)';
const HAIR = 'var(--color-hair-light)';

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
    const n = fmtNum(v / 1e3, loc, 0);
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

function HBars({items, loc, valueOf, max}: {items: Bucket[]; loc: 'en' | 'ar'; valueOf: 'sales' | 'cars'; max: number}) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((it, i) => (
        <li key={it.name}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-sm">{it.name}</span>
            <span className="index-label shrink-0 tabular-nums opacity-70">
              {valueOf === 'sales' ? fmtUsd(it.sales, loc) : fmtNum(it.cars, loc)}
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
      <div className="flex items-baseline justify-between gap-3">
        <p className="index-label opacity-70">
          {monthLabel(data[active].m, loc)} · {fmtUsd(data[active].sales, loc)} · {fmtNum(data[active].cars, loc)}
        </p>
      </div>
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
            x={x(i) - (w / data.length) / 2}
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

export function DatasetExplorer({data, locale}: {data: CarSalesData; locale: 'en' | 'ar'}) {
  const t = useTranslations('explorer');
  const [q, setQ] = useState<keyof CarSalesData['answers']>('bodyStyle');

  const questions = useMemo(
    () => [
      {id: 'bodyStyle' as const, sql: `SELECT "Body Style", COUNT(*) AS cars\nFROM car_data\nGROUP BY 1\nORDER BY cars DESC;`},
      {
        id: 'company' as const,
        sql: `SELECT Company, SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nWHERE EXTRACT(YEAR FROM Date) = 2023\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
      },
      {
        id: 'dealer' as const,
        sql: `SELECT Dealer_Name, SUM("Price ($)") AS sales, COUNT(*) AS cars\nFROM car_data\nWHERE EXTRACT(YEAR FROM Date) = 2023\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
      },
      {
        id: 'growth' as const,
        sql: `SELECT EXTRACT(YEAR FROM Date) AS yr, SUM("Price ($)") AS sales\nFROM car_data\nGROUP BY 1\nORDER BY 1;`,
      },
      {
        id: 'month' as const,
        sql: `SELECT DATE_TRUNC('month', Date) AS m, SUM("Price ($)") AS sales\nFROM car_data\nGROUP BY 1\nORDER BY sales DESC\nLIMIT 1;`,
      },
      {
        id: 'avgPrice' as const,
        sql: `SELECT ROUND(AVG("Price ($)"), 2) AS avg_price,\n       MIN("Price ($)") AS low, MAX("Price ($)") AS high\nFROM car_data;`,
      },
    ],
    []
  );

  const a = data.answers;
  const fill = (s: string) => {
    const map: Record<string, string> = {
      '{name}': '',
      '{cars}': '',
      '{share}': '',
      '{sales}': '',
      '{pct}': '',
      '{s2022}': '',
      '{s2023}': '',
      '{overall}': '',
      '{min}': '',
      '{max}': '',
      '{month}': '',
    };
    switch (q) {
      case 'bodyStyle':
        map['{name}'] = a.bodyStyle.name;
        map['{cars}'] = fmtNum(a.bodyStyle.cars, locale);
        map['{share}'] = fmtNum(a.bodyStyle.share, locale, 1);
        break;
      case 'company':
        map['{name}'] = a.company.name;
        map['{sales}'] = fmtUsd(a.company.sales, locale);
        map['{cars}'] = fmtNum(a.company.cars, locale);
        break;
      case 'dealer':
        map['{name}'] = a.dealer.name;
        map['{sales}'] = fmtUsd(a.dealer.sales, locale);
        map['{cars}'] = fmtNum(a.dealer.cars, locale);
        break;
      case 'growth':
        map['{pct}'] = fmtNum(a.growth.pct, locale, 2);
        map['{s2022}'] = fmtUsd(a.growth.s2022, locale);
        map['{s2023}'] = fmtUsd(a.growth.s2023, locale);
        break;
      case 'month':
        map['{month}'] = monthLabel(a.month.label, locale);
        map['{sales}'] = fmtUsd(a.month.sales, locale);
        map['{cars}'] = fmtNum(a.month.cars, locale);
        break;
      case 'avgPrice':
        map['{overall}'] = fmtUsd(a.avgPrice.overall, locale);
        map['{min}'] = fmtUsd(a.avgPrice.min, locale);
        map['{max}'] = fmtUsd(a.avgPrice.max, locale);
        break;
    }
    return Object.entries(map).reduce((acc, [k, v]) => acc.split(k).join(v), s);
  };

  const sql = questions.find((x) => x.id === q)!.sql;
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
        {fmtNum(data.meta.rows, locale)} {t('rowsWord')} · {t('range')}
      </p>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-hair-light)] bg-[var(--color-hair-light)] dark:border-[var(--color-hair-dark)] dark:bg-[var(--color-hair-dark)] md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.l} className="bg-[var(--color-paper)] px-5 py-4 dark:bg-[var(--color-canvas)]">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--color-accent)]">
              {k.v}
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
              {k: '2022', d: data.yoy.y2022},
              {k: '2023', d: data.yoy.y2023},
            ].map((row) => (
              <div key={row.k} className="rounded-xl border border-[var(--color-hair-light)] p-4 dark:border-[var(--color-hair-dark)]">
                <p className="index-label opacity-60">{fmtYear(Number(row.k), locale)}</p>
                <p className="font-[family-name:var(--font-display)] mt-1 text-xl font-semibold">{fmtUsd(row.d.sales, locale)}</p>
                <p className="index-label mt-1 opacity-70">
                  {fmtNum(row.d.cars, locale)} {t('carsWord')}
                </p>
              </div>
            ))}
            <p className="text-muted-c col-span-2 text-sm">
              {t('yoyLine', {pct: fmtNum(data.yoy.growthPct, locale, 2)})}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-[var(--color-accent)]/40 p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="index-label text-[var(--color-accent)]">{t('ask.title')}</p>
          <p className="index-label opacity-60">{t('ask.note')}</p>
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-[260px_1fr]">
          <ul className="space-y-1">
            {questions.map((item) => {
              const on = item.id === q;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setQ(item.id)}
                    aria-pressed={on}
                    className={`w-full rounded-lg px-3 py-2 text-start text-sm transition-colors ${
                      on
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'text-muted-c hover:bg-[var(--color-sand)]/40 dark:hover:bg-[var(--color-hair-dark)]/50'
                    }`}
                  >
                    {t(`ask.q.${item.id}`)}
                  </button>
                </li>
              );
            })}
          </ul>
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl leading-snug md:text-2xl">{fill(t(`ask.a.${q}`))}</p>
            <p className="index-label mt-5 opacity-60">{t('ask.sql')}</p>
            <pre
              dir="ltr"
              className="mt-2 overflow-x-auto rounded-lg bg-[var(--color-sand)]/40 p-4 text-start text-xs leading-relaxed text-[var(--color-ink)] dark:bg-[var(--color-hair-dark)]/40 dark:text-[var(--color-paper)]"
            >
              <code>{sql}</code>
            </pre>
          </div>
        </div>
      </div>

      <p className="index-label mt-6 opacity-50">{t('credit')}</p>
    </div>
  );
}
