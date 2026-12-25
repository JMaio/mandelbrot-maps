import { describe, it, expect } from 'vitest';
import { pinchTransform, screenToFractal } from '../common/pinch';
describe('pinch anchor', () => {
  const base = {
    xy0: [0.2, 0.5] as [number, number],
    z0: 4,
    t0: 0.2,
    centre: [400, 300] as [number, number],
    height: 600,
    scaleRatio: 1,
    z1: 4,
    dTheta: 0,
  };
  it.each([
    [400, 300],
    [700, 300],
    [400, 100],
    [700, 550],
  ])('midpoint %s stays fixed under rotate+zoom', (x, y) => {
    const mid: [number, number] = [x, y];
    const before = screenToFractal(
      mid,
      base.centre,
      base.height,
      base.xy0,
      base.z0,
      base.t0,
    );
    const out = pinchTransform({
      ...base,
      mid0: mid,
      mid1: mid,
      z1: 8,
      dTheta: Math.PI / 2,
    });
    const after = screenToFractal(
      mid,
      base.centre,
      base.height,
      out.xy,
      out.z,
      out.theta,
    );
    expect(after[0]).toBeCloseTo(before[0], 10);
    expect(after[1]).toBeCloseTo(before[1], 10);
  });
});
