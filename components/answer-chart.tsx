/**
 * Small chart that sits under an "ask the data" answer, built from the same
 * computed result as the written answer: bars for rankings, a line for a time
 * series, a single tile where a chart would say nothing.
 */

export type AnswerChartPoint = {label: string; value: number; display?: string};

export type AnswerChartModel =
  | {kind: 'bars'; points: AnswerChartPoint[]; caption?: string}
  | {kind: 'line'; points: AnswerChartPoint[]; caption?: string}
  | {kind: 'kpi'; value: string; label: string; caption?: string};

const ACCENT = 'var(--color-accent)';
const TEAL = 'var(--color-teal)';

function Bars({points}: {points: AnswerChartPoint[]}) {
  const max = Math.max(...points.map((p) => p.value), 1);
  return (
    <ul className="space-y-2">
      {points.map((p, i) => (
        <li key={`${p.label}-${i}`}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 flex-1 break-words text-[13px] leading-snug" dir="auto" style={{unicodeBidi: 'isolate'}}>
              {p.label}
            </span>
            {p.display ? (
              <span className="index-label shrink-0 tabular-nums opacity-70" dir="auto" style={{unicodeBidi: 'isolate'}}>
                {p.display}
              </span>
            ) : null}
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-sand)]/40 dark:bg-[var(--color-hair-dark)]">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${Math.max(2, (p.value / max) * 100)}%`,
                background: i === 0 ? ACCENT : i < 3 ? TEAL : 'var(--color-sand)',
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Line({points}: {points: AnswerChartPoint[]}) {
  const w = 520;
  const h = 104;
  const pad = {t: 12, r: 10, b: 20, l: 10};
  const max = Math.max(...points.map((p) => p.value), 1);
  const min = Math.min(...points.map((p) => p.value), 0);
  const span = max - min || 1;
  const x = (i: number) => pad.l + (i / Math.max(1, points.length - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / span) * (h - pad.t - pad.b);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${h - pad.b} L${x(0).toFixed(1)},${h - pad.b} Z`;
  const last = points[points.length - 1];
  const ticks = [0, Math.floor((points.length - 1) / 2), points.length - 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={last?.display ?? 'trend'}>
      <defs>
        <linearGradient id="ac-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.26" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <line x1={pad.l} y1={h - pad.b} x2={w - pad.r} y2={h - pad.b} stroke="var(--color-hair-light)" strokeWidth="1" />
      <path d={area} fill="url(#ac-area)" />
      <path d={line} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(points.length - 1)} cy={y(last.value)} r="3.5" fill={ACCENT} />
      {ticks.map((i, k) => (
        <text
          key={`t-${i}`}
          x={x(i)}
          y={h - 5}
          textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}
          fontSize="9"
          fill="currentColor"
          opacity="0.5"
          fontFamily="var(--font-jbmono), monospace"
        >
          {points[i]?.label}
        </text>
      ))}
    </svg>
  );
}

function Kpi({value, label}: {value: string; label: string}) {
  return (
    <div className="py-2">
      <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--color-accent)]">
        <bdi dir="auto">{value}</bdi>
      </p>
      <p className="index-label mt-2 opacity-70">{label}</p>
    </div>
  );
}

export function AnswerChart({chart}: {chart?: AnswerChartModel}) {
  if (!chart) return null;
  return (
    <div
      data-answer-chart
      className="mt-5 rounded-lg border border-[var(--color-hair-light)] px-4 py-4 dark:border-[var(--color-hair-dark)]"
    >
      {chart.kind === 'bars' && <Bars points={chart.points} />}
      {chart.kind === 'line' && <Line points={chart.points} />}
      {chart.kind === 'kpi' && <Kpi value={chart.value} label={chart.label} />}
      {chart.caption ? <p className="index-label mt-3 opacity-50">{chart.caption}</p> : null}
    </div>
  );
}
