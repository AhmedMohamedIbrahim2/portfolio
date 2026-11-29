/** @jsxImportSource @motion-canvas/2d/lib */
import {makeScene2D, Rect, Txt, Line} from '@motion-canvas/2d';
import {Grid} from '@motion-canvas/2d/lib/components';
import {all, createRef, waitFor, easeOutCubic, easeInOutCubic, tween, Vector2} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const CANVAS = '#100e0b';
  const PAPER = '#f5f1e8';
  const ACCENT = '#e8632b';
  const TEAL = '#2f6f6a';
  const HAIR = '#3a342c';

  view.fill(CANVAS);

  const grid = createRef<Grid>();
  view.add(<Grid ref={grid} size={960} spacing={80} stroke={HAIR} lineWidth={1} opacity={0} />);

  const bars: Rect[] = [];
  const heights = [90, 150, 110, 200, 160, 230];
  heights.forEach((h, i) => {
    const r = createRef<Rect>();
    view.add(
      <Rect
        ref={r}
        x={-250 + i * 100}
        y={230}
        width={56}
        height={0}
        radius={8}
        fill={i % 2 === 0 ? ACCENT : TEAL}
      />,
    );
    bars.push(r());
  });

  const mark = createRef<Txt>();
  view.add(
    <Txt ref={mark} y={-160} fontFamily="Georgia, serif" fontSize={110} fill={PAPER} opacity={0} scale={0.8}>
      A<Txt fill={ACCENT}>.</Txt>M
    </Txt>,
  );

  const line = createRef<Line>();
  view.add(
    <Line
      ref={line}
      y={230}
      points={[Vector2.left.scale(0), Vector2.right.scale(0)]}
      stroke={PAPER}
      lineWidth={2}
    />,
  );

  console.log('grid:', typeof grid(), 'mark:', typeof mark(), 'bars:', bars.length, typeof bars[0], 'line:', typeof line());
  yield* grid().opacity(0.6, 0.8);
  yield* mark().opacity(1, 0.5);
  yield* mark().scale(1, 0.7, easeOutCubic);
  yield* all(...bars.map((b, i) => tween(0.6, (v) => b.height(v * heights[i]) && b.y(230 - (v * heights[i]) / 2), easeOutCubic)));
  yield* line().points([Vector2.left.scale(220), Vector2.right.scale(220)], 0.6, easeInOutCubic);
  yield* waitFor(0.4);
});
