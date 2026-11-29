import { describe, expect, it } from 'vitest';
import { MAX_ARROWS, START_ARROWS, TARGET, captionFor, initialArrows, makeArrow } from './arrows';

describe('arrows', () => {
  it('starts with six arrows whose tips land near the entrance', () => {
    const arrows = initialArrows();
    expect(arrows).toHaveLength(START_ARROWS);
    for (const a of arrows) {
      expect(Math.hypot(a.tip.x - TARGET.x, a.tip.y - TARGET.y)).toBeLessThan(40);
      expect(a.shaft).toMatch(/^M[\d.-]+,[\d.-]+ C/);
    }
  });

  it('points each arrow toward the target', () => {
    const a = makeArrow(1, 0, () => 0.5); // tail due east of the target, no bend
    expect(a.dir.x).toBeLessThan(-0.9);
  });

  it('walks the caption ladder', () => {
    expect([6, 9, 10, 20, 30, 39, MAX_ARROWS].map(captionFor)).toEqual([
      'start',
      'start',
      'there',
      'look',
      'running-out',
      'running-out',
      'out',
    ]);
  });
});
