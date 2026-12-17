import type {Project} from '@/content/projects';

const ACCENT = '#e8632b';
const TEAL = '#2f6f6a';
const SAND = '#a89f91';

export function ProjectChart({project, loc = 'en'}: {project: Project; loc?: 'en' | 'ar'}) {
  const data = project.chartData;
  const max = Math.max(...data.map((d) => d.value));

  if (project.chart === 'bars') {
    return (
      <svg viewBox="0 0 320 180" className="w-full" role="img" aria-label="Chart">
        {data.map((d, i) => {
          const h = (d.value / max) * 130;
          return (
            <g key={d.label}>
              <rect x={30 + i * 72} y={150 - h} width="44" height={h} rx="5" fill={i % 2 === 0 ? ACCENT : TEAL} />
              <text x={52 + i * 72} y="170" textAnchor="middle" fontSize="12" fill={SAND} fontFamily="var(--font-jbmono), monospace">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (project.chart === 'donut') {
    const total = data.reduce((s, d) => s + d.value, 0);
    let acc = 0;
    const colors = [ACCENT, TEAL, '#c7531f', SAND];
    return (
      <svg viewBox="0 0 320 180" className="w-full" role="img" aria-label="Chart">
        {data.map((d, i) => {
          const start = (acc / total) * 360;
          acc += d.value;
          const end = (acc / total) * 360;
          const large = end - start > 180 ? 1 : 0;
          const rad = (a: number) => ((a - 90) * Math.PI) / 180;
          const r = 62;
          const x1 = 110 + r * Math.cos(rad(start));
          const y1 = 90 + r * Math.sin(rad(start));
          const x2 = 110 + r * Math.cos(rad(end));
          const y2 = 90 + r * Math.sin(rad(end));
          return (
            <g key={d.label}>
              <path d={`M110 90 L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`} fill={colors[i % colors.length]} />
              <text
                x="200"
                y={52 + i * 30}
                fontSize="13"
                fill={colors[i % colors.length]}
                fontFamily="var(--font-jbmono), monospace"
                direction="ltr"
                textAnchor="start"
              >
                {d.label} - {d.value}
                {loc === 'ar' ? '٪' : '%'}
              </text>
            </g>
          );
        })}
        <circle cx="110" cy="90" r="34" fill="var(--color-paper)" className="dark:fill-[var(--color-canvas)]" />
      </svg>
    );
  }

  if (project.chart === 'line') {
    const pts = data.map((d, i) => `${30 + (i * 260) / (data.length - 1)},${150 - (d.value / max) * 120}`);
    return (
      <svg viewBox="0 0 320 180" className="w-full" role="img" aria-label="Chart">
        <polyline points={pts.join(' ')} fill="none" stroke={ACCENT} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={d.label}>
            <circle cx={30 + (i * 260) / (data.length - 1)} cy={150 - (d.value / max) * 120} r="4" fill={TEAL} />
            <text x={30 + (i * 260) / (data.length - 1)} y="170" textAnchor="middle" fontSize="11" fill={SAND} fontFamily="var(--font-jbmono), monospace">
              {d.label}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {data.map((d) => (
        <div key={d.label} className="rounded-xl border border-[var(--color-hair-light)] p-4 dark:border-[var(--color-hair-dark)]">
          <p className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-accent)]">{d.value}%</p>
          <p className="text-muted-c mt-1 text-xs">{d.label}</p>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({data}: {data: {label: string; value: number}[]}) {
  const max = Math.max(...data.map((d) => d.value));
  const w = 72;
  const h = 26;
  const bw = w / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-20 opacity-70 transition-opacity group-hover:opacity-100" aria-hidden>
      {data.map((d, i) => {
        const bh = Math.max(2, (d.value / max) * (h - 3));
        return (
          <rect
            key={d.label}
            x={i * bw + bw * 0.18}
            y={h - bh}
            width={bw * 0.64}
            height={bh}
            rx={1.5}
            fill={i % 2 === 0 ? ACCENT : TEAL}
          />
        );
      })}
    </svg>
  );
}
