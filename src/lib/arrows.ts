export const VIEW_W = 1000;
export const VIEW_H = 609;
export const TARGET = { x: 462, y: 240 }; // Suite 10 entrance on the traced map
export const START_ARROWS = 6;
export const MAX_ARROWS = 40;

export type Point = { x: number; y: number };

export type Arrow = {
  id: number;
  shaft: string; // SVG path for the curved shaft
  head: string; // SVG path for the arrowhead triangle
  tip: Point;
  dir: Point; // unit vector of travel, pointing at the target
};

type Rand = () => number;

const HEAD_LEN = 30;
const HEAD_HALF_WIDTH = 15;

export function makeArrow(id: number, angle: number, rand: Rand = Math.random): Arrow {
  const dist = 160 + rand() * 230;
  const out = { x: Math.cos(angle), y: Math.sin(angle) }; // from target toward the tail
  const perp = { x: -out.y, y: out.x };
  const start = { x: TARGET.x + out.x * dist, y: TARGET.y + out.y * dist };

  // Stop short of the exact point so the heads crowd around the door instead of stacking.
  const gap = 12 + rand() * 14;
  const sideways = (rand() - 0.5) * 18;
  const tip = {
    x: TARGET.x + out.x * gap + perp.x * sideways,
    y: TARGET.y + out.y * gap + perp.y * sideways,
  };

  // Two independently bent control points give a slightly hand-drawn S or C curve.
  const along = (t: number, bend: number) => ({
    x: start.x + (tip.x - start.x) * t + perp.x * bend,
    y: start.y + (tip.y - start.y) * t + perp.y * bend,
  });
  const c1 = along(0.33, (rand() - 0.5) * dist * 0.45);
  const c2 = along(0.7, (rand() - 0.5) * dist * 0.25);

  const tangent = unit({ x: tip.x - c2.x, y: tip.y - c2.y });
  const base = { x: tip.x - tangent.x * HEAD_LEN, y: tip.y - tangent.y * HEAD_LEN };
  const wing = { x: -tangent.y * HEAD_HALF_WIDTH, y: tangent.x * HEAD_HALF_WIDTH };
  // End the shaft inside the head so the round cap never pokes past the point.
  const shaftEnd = { x: tip.x - tangent.x * HEAD_LEN * 0.6, y: tip.y - tangent.y * HEAD_LEN * 0.6 };

  return {
    id,
    shaft: `M${f(start)} C${f(c1)} ${f(c2)} ${f(shaftEnd)}`,
    head: `M${f(tip)} L${f({ x: base.x + wing.x, y: base.y + wing.y })} L${f({ x: base.x - wing.x, y: base.y - wing.y })} Z`,
    tip,
    dir: tangent,
  };
}

// Spread the opening arrows around the target like the original screenshot.
export function initialArrows(rand: Rand = Math.random): Arrow[] {
  const offset = rand() * Math.PI * 2;
  return Array.from({ length: START_ARROWS }, (_, i) =>
    makeArrow(i, offset + (i * Math.PI * 2) / START_ARROWS + (rand() - 0.5) * 0.6, rand),
  );
}

export function captionFor(count: number): 'start' | 'there' | 'look' | 'running-out' | 'out' {
  if (count >= MAX_ARROWS) return 'out';
  if (count >= 30) return 'running-out';
  if (count >= 20) return 'look';
  if (count >= 10) return 'there';
  return 'start';
}

function unit(v: Point): Point {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
}

const f = (p: Point) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
