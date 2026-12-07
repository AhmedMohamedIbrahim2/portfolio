'use client';

import {useEffect, useRef, useState} from 'react';

export type Stat = {value: number; suffix?: string; label: string};

function CountUp({value, suffix, started}: {value: number; suffix?: string; started: boolean}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!started) return;
    let raf = 0;
    const t0 = performance.now();
    const dur = 1400;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value]);
  // Arabic units (e.g. "149 ألف+") are longer than "K+", so they get a smaller
  // unit size and step up to the largest display size only where the column is
  // wide enough to keep them on one line.
  const arabicUnit = !!suffix && /[\u0600-\u06FF]/.test(suffix);
  return (
    <span
      className={`whitespace-nowrap font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight text-[var(--color-accent)] ${
        arabicUnit ? 'lg:text-6xl' : 'md:text-6xl'
      }`}
    >
      {n}
      {suffix ? arabicUnit ? <span className="text-[0.6em]">{suffix}</span> : suffix : null}
    </span>
  );
}

export function StatBand({stats, toolsTicker}: {stats: Stat[]; toolsTicker: string[]}) {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      {threshold: 0.35}
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ticker = [...toolsTicker, ...toolsTicker];

  return (
    <div ref={ref}>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 py-14 md:grid-cols-4 md:py-16">
        {stats.map((s) => (
          <div key={s.label}>
            <CountUp value={s.value} suffix={s.suffix} started={started} />
            <p className="index-label mt-2 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="overflow-hidden border-t border-[var(--color-hair-light)] py-4 dark:border-[var(--color-hair-dark)]" dir="ltr">
        <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
          {ticker.map((tool, i) => (
            <span key={i} className="index-label flex items-center gap-10 opacity-70">
              {tool}
              <span className="text-[var(--color-accent)]">*</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
