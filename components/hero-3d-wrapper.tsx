'use client';

import {Component, type ReactNode} from 'react';
import {Hero3D} from './hero-3d';

function FallbackBars() {
  const bars = [110, 190, 140, 240, 80, 160, 120];
  return (
    <div className="flex h-[320px] w-full items-end justify-center gap-5 pb-6 md:h-[420px]" aria-hidden>
      {bars.map((h, i) => (
        <div
          key={i}
          className="w-10 rounded-lg md:w-14"
          style={{height: h, backgroundColor: i % 2 === 0 ? '#e8632b' : '#2f6f6a'}}
        />
      ))}
    </div>
  );
}

export class Hero3DWrapper extends Component<{children?: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() {
    return {failed: true};
  }
  componentDidCatch() {}
  render() {
    if (this.state.failed) return <FallbackBars />;
    return <Hero3D />;
  }
}
