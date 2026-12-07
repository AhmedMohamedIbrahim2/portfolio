'use client';

import {useRef, useState, useCallback} from 'react';

import {ShotPicture} from './shot-picture';

/**
 * Profile photo with a subtle 3D tilt that follows the pointer,
 * and swaps between dark / light background variants with the theme.
 */
export function ParallaxPhoto({darkSrc, lightSrc, src, alt}: {darkSrc?: string; lightSrc?: string; src?: string; alt: string}) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg)');

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTransform(`perspective(900px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`);
  }, []);

  const onLeave = useCallback(() => {
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg)');
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative mx-auto max-w-sm"
      style={{transform, transition: 'transform 0.25s ease-out', transformStyle: 'preserve-3d'}}
    >
      <div
        className="overflow-hidden rounded-2xl border border-[var(--color-hair-light)] dark:border-[var(--color-hair-dark)] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)]"
        style={{transform: 'translateZ(30px)'}}
      >
        {/* single photo or theme-swapped variants */}
        {src ? (
          <ShotPicture src={src} alt={alt} eager className="block w-full" />
        ) : (
          <>
            <ShotPicture src={lightSrc} alt={alt} eager className="block w-full dark:hidden" />
            <ShotPicture src={darkSrc} alt={alt} eager className="hidden w-full dark:block" />
          </>
        )}
      </div>
      {/* accent ring that floats at a different depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-4 -right-4 h-full w-full rounded-2xl border-2 border-[var(--color-accent)]"
        style={{transform: 'translateZ(-20px)'}}
      />
    </div>
  );
}
