'use client';

import {useState} from 'react';
import {AnswerChart, type AnswerChartModel} from './answer-chart';

export type ExplorerKpi = {value: string; label: string};
export type ExplorerBar = {name: string; value: number; label: string};
export type ExplorerChart = {title: string; items: ExplorerBar[]};
export type ExplorerQuestion = {
  id: string;
  question: string;
  answer: string;
  sql: string;
  /** chart of this answer's own result: bars for a ranking, line for a series, kpi when a chart says nothing */
  chart?: AnswerChartModel;
};
export type ExplorerModel = {
  kicker: string;
  title: string;
  intro: string;
  meta: string;
  sqlLabel?: string;
  kpis: ExplorerKpi[];
  trend?: {title: string; caption: string; points: {label: string; value: number}[]};
  charts: ExplorerChart[];
  questions: ExplorerQuestion[];
  /** data-quality line shown under the explorer, for a column that had to be left out */
  note?: string;
  credit: string;
};

const ACCENT = 'var(--color-accent)';
const TEAL = 'var(--color-teal)';
const HAIR = 'var(--color-hair-light)';

function Trend({points, caption}: {points: {label: string; value: number}[]; caption: string}) {
  const [hover, setHover] = useState<number | null>(null);
  const w = 560;
  const h = 200;
  const pad = {t: 16, r: 14, b: 26, l: 24};
  const max = Math.max(...points.map((p) => p.value));
  const x = (i: number) => pad.l + (i / Math.max(1, points.length - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${h - pad.b} L${x(0).toFixed(1)},${h - pad.b} Z`;
  const active = hover === null ? points.length - 1 : hover;
  const step = points.length > 16 ? 4 : points.length > 8 ? 2 : 1;

  return (
    <div>
      <p className="index-label opacity-70">
        <bdi dir="auto">{points[active].label}</bdi> · <bdi dir="auto">{caption}</bdi>
      </p>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 w-full" role="img" aria-label="trend">
        <defs>
          <linearGradient id="px-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.28" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line x1={pad.l} y1={h - pad.b} x2={w - pad.r} y2={h - pad.b} stroke={HAIR} strokeWidth="1" />
        <path d={area} fill="url(#px-area)" />
        <path d={line} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) =>
          i % step === 0 ? (
            <text
              key={p.label}
              x={x(i)}
              y={h - 8}
              textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
              fontSize="10"
              fill="currentColor"
              opacity="0.5"
              fontFamily="var(--font-jbmono), monospace"
            >
              {p.label}
            </text>
          ) : null
        )}
        <circle cx={x(active)} cy={y(points[active].value)} r="4" fill={ACCENT} />
        {points.map((p, i) => (
          <rect
            key={`hit-${p.label}`}
            x={x(i) - w / points.length / 2}
            y={pad.t}
            width={w / points.length}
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

function Bars({items}: {items: ExplorerBar[]}) {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <ul className="mt-4 space-y-3">
      {items.map((it, i) => (
        <li key={it.name}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 flex-1 break-words text-sm" dir="auto" style={{unicodeBidi: 'isolate'}}>
              {it.name}
            </span>
            <span className="index-label shrink-0 tabular-nums opacity-70" dir="auto" style={{unicodeBidi: 'isolate'}}>
              {it.label}
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-sand)]/40 dark:bg-[var(--color-hair-dark)]">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${Math.max(2, (it.value / max) * 100)}%`,
                background: i === 0 ? ACCENT : i < 3 ? TEAL : 'var(--color-sand)',
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProjectExplorer({model}: {model: ExplorerModel}) {
  const [q, setQ] = useState(model.questions[0]?.id ?? '');
  const active = model.questions.find((x) => x.id === q) ?? model.questions[0];

  return (
    <div>
      <p className="index-label text-[var(--color-accent)]">{model.kicker}</p>
      <h2 className="font-[family-name:var(--font-display)] mt-3 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
        {model.title}
      </h2>
      <p className="text-muted-c mt-3 max-w-xl leading-relaxed">{model.intro}</p>
      <p className="index-label mt-2 opacity-60">{model.meta}</p>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-hair-light)] bg-[var(--color-hair-light)] dark:border-[var(--color-hair-dark)] dark:bg-[var(--color-hair-dark)] md:grid-cols-4">
        {model.kpis.map((k) => (
          <div key={k.label} className="bg-[var(--color-paper)] px-5 py-4 dark:bg-[var(--color-canvas)]">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--color-accent)]">
              <bdi dir="auto">{k.value}</bdi>
            </p>
            <p className="index-label mt-1 opacity-70">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {model.trend && (
          <div>
            <p className="index-label">{model.trend.title}</p>
            <Trend points={model.trend.points} caption={model.trend.caption} />
          </div>
        )}
        {model.charts.map((c) => (
          <div key={c.title}>
            <p className="index-label">{c.title}</p>
            <Bars items={c.items} />
          </div>
        ))}
      </div>

      {model.questions.length > 0 && active && (
        <div className="mt-6 rounded-xl border border-[var(--color-accent)]/40 p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="index-label text-[var(--color-accent)]">{model.kicker}</p>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-[300px_1fr]">
            <ul className="space-y-1">
              {model.questions.map((item) => {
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
                      {item.question}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="min-w-0">
              <p data-explorer-answer className="font-[family-name:var(--font-display)] text-xl leading-snug md:text-2xl">
                {active.answer}
              </p>
              <AnswerChart chart={active.chart} />
              <p className="index-label mt-5 opacity-60">{model.sqlLabel}</p>
              <pre
                dir="ltr"
                className="mt-2 max-w-full overflow-x-auto rounded-lg bg-[var(--color-sand)]/40 p-4 text-start text-xs leading-relaxed text-[var(--color-ink)] dark:bg-[var(--color-hair-dark)]/40 dark:text-[var(--color-paper)]"
              >
                <code>{active.sql}</code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {model.note && (
        <p className="mt-8 rounded-lg border border-[var(--color-hair-light)] px-4 py-3 text-sm leading-relaxed text-[var(--color-teal)] dark:border-[var(--color-hair-dark)]">
          {model.note}
        </p>
      )}

      <p className="index-label mt-6 opacity-50">{model.credit}</p>
    </div>
  );
}
