import {useCurrentFrame, interpolate, spring, useVideoConfig, AbsoluteFill} from 'remotion';

const PAPER = '#f5f1e8';
const INK = '#1c1917';
const ACCENT = '#e8632b';
const TEAL = '#2f6f6a';
const HAIR = '#d8cfbb';
const MUTED = '#6b6255';

const BARS = [0.35, 0.62, 0.48, 0.86, 0.7, 0.95, 0.58];

export const Intro = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  const titleY = interpolate(frame, [0, 20], [24, 0], {extrapolateRight: 'clamp'});
  const lineWidth = interpolate(frame, [15, 45], [0, width - 160], {extrapolateRight: 'clamp'});
  const kpi = Math.round(interpolate(frame, [40, 110], [0, 94], {extrapolateRight: 'clamp'}));
  const captionOpacity = interpolate(frame, [120, 145], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: PAPER, fontFamily: 'Georgia, serif'}}>
      {/* hairline grid */}
      {Array.from({length: 7}).map((_, i) => (
        <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: 80 + i * ((width - 160) / 6), width: 1, backgroundColor: HAIR, opacity: 0.5}} />
      ))}
      {/* bars */}
      <div style={{position: 'absolute', bottom: 150, left: 120, right: 120, height: 300, display: 'flex', alignItems: 'flex-end', gap: 28}}>
        {BARS.map((b, i) => {
          const grow = spring({frame: frame - 30 - i * 5, fps, config: {damping: 18, stiffness: 90}});
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${b * 100 * grow}%`,
                backgroundColor: i % 2 === 0 ? ACCENT : TEAL,
                borderRadius: 8,
              }}
            />
          );
        })}
      </div>
      {/* baseline */}
      <div style={{position: 'absolute', bottom: 148, left: 80, width: lineWidth, height: 2, backgroundColor: INK}} />
      {/* label */}
      <div style={{position: 'absolute', top: 80, left: 80, opacity: titleOpacity, transform: `translateY(${titleY}px)`}}>
        <div style={{fontFamily: 'monospace', fontSize: 22, letterSpacing: 4, color: ACCENT, textTransform: 'uppercase'}}>Data / Field notes</div>
        <div style={{fontSize: 84, fontWeight: 600, color: INK, marginTop: 12}}>
          Ahmed<span style={{color: ACCENT}}>.</span>Mohamed
        </div>
      </div>
      {/* KPI */}
      <div style={{position: 'absolute', top: 300, right: 140, textAlign: 'right'}}>
        <div style={{fontSize: 120, fontWeight: 700, color: ACCENT, fontVariantNumeric: 'tabular-nums'}}>{kpi}%</div>
        <div style={{fontFamily: 'monospace', fontSize: 20, color: MUTED, letterSpacing: 2}}>of questions answered with data</div>
      </div>
      {/* caption */}
      <div style={{position: 'absolute', bottom: 60, left: 80, opacity: captionOpacity, fontFamily: 'monospace', fontSize: 18, color: MUTED, letterSpacing: 3}}>
        SQL - PYTHON - POWER BI - TABLEAU
      </div>
    </AbsoluteFill>
  );
};
