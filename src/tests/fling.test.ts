import { describe, it, expect } from 'vitest';
import {
  flingOffset,
  projectRate,
  projectedPinchZoom,
  projectedRotationDelta,
} from '../common/fling';
import { pinchTransform, screenToFractal } from '../common/pinch';
describe('fling', () => {
  it('slow release does not fling', () => {
    expect(flingOffset([0.01, 0.01], [1, 1])).toEqual([0, 0]);
  });
  it('direction preserved at any angle', () => {
    const [x, y] = flingOffset([0.3, 0.1], [1, -1]);
    expect(y / x).toBeCloseTo(-1 / 3, 10);
  });
  it('hard fling capped', () => {
    const [x] = flingOffset([10, 0], [1, 0]);
    const [y] = flingOffset([5, 0], [1, 0]);
    expect(x).toBeCloseTo(y, 10);
  });
  it('spin projection capped and proportional', () => {
    expect(projectRate(1)).toBeCloseTo(0.3);
    expect(projectRate(100)).toBeCloseTo(1.2);
    expect(projectRate(-100)).toBeCloseTo(-1.2);
  });
});

describe('pinch inertia worked examples', () => {
  it('pinch out: 200px apart, separating 0.2px/ms, z=4 -> 4.825', () => {
    // Relative rate = 200px/s / 200px = 1/s.
    // Log travel = 1 * 0.5 carry-over * 0.375 tau = 0.1875.
    expect(projectedPinchZoom(4, 200, 0.2)).toBeCloseTo(4.8249209977, 10);
  });

  it('pinch in is the exact reverse', () => {
    expect(projectedPinchZoom(4, 200, -0.2)).toBeCloseTo(3.3161164727, 10);
  });

  it('same relative gesture at z=400 multiplies by the same factor', () => {
    expect(projectedPinchZoom(400, 200, 0.2)).toBeCloseTo(482.4920997684, 10);
  });

  it('no release velocity, no coast', () => {
    expect(projectedPinchZoom(4, 200, 0)).toBe(4);
    expect(projectedRotationDelta(0)).toBe(0);
  });

  it('extreme pinch-out is capped at exp(1.5) zoom factor', () => {
    expect(projectedPinchZoom(4, 200, 100)).toBeCloseTo(17.9267562814, 10);
  });

  it('twist: 0.18deg/ms (180deg/s) coasts a further 13.5 degrees', () => {
    // 180 * 0.05 carry-over * 1.5 tau = 13.5 degrees.
    expect(projectedRotationDelta(0.18)).toBeCloseTo(0.235619449, 10);
    expect(projectedRotationDelta(-0.18)).toBeCloseTo(-0.235619449, 10);
  });

  it('coast target keeps the fractal point under the midpoint fixed', () => {
    const centre: [number, number] = [400, 300];
    const mid: [number, number] = [700, 550];
    const xy0: [number, number] = [0.2, 0.5];
    const before = screenToFractal(mid, centre, 600, xy0, 4, 0.2);

    const out = pinchTransform({
      xy0,
      z0: 4,
      t0: 0.2,
      mid0: mid,
      mid1: mid,
      centre,
      height: 600,
      scaleRatio: 1,
      z1: projectedPinchZoom(4, 200, 0.2),
      dTheta: projectedRotationDelta(0.18),
    });
    const after = screenToFractal(mid, centre, 600, out.xy, out.z, out.theta);

    expect(after[0]).toBeCloseTo(before[0], 10);
    expect(after[1]).toBeCloseTo(before[1], 10);
  });
});
