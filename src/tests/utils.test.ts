import { vi } from 'vitest';
import { ViewerControlSprings } from '../common/types';
import { degToRad, radToDeg, Rgb255ColourToFloat, warpToPoint } from '../common/utils';

describe('angle conversion', () => {
  it('degToRad / radToDeg round-trip', () => {
    expect(degToRad(180)).toBeCloseTo(Math.PI);
    expect(radToDeg(Math.PI)).toBeCloseTo(180);
    expect(radToDeg(degToRad(37))).toBeCloseTo(37);
  });
});

describe('Rgb255ColourToFloat', () => {
  it('normalises 0-255 to 0-1', () => {
    expect(Rgb255ColourToFloat({ r: 255, g: 0, b: 128 })).toEqual([1, 0, 128 / 255]);
  });
});

describe('warpToPoint', () => {
  function mockControls() {
    const setXY = vi.fn();
    const setZ = vi.fn();
    const setR = vi.fn();
    const controls = {
      xyCtrl: [{}, setXY],
      zoomCtrl: [{}, setZ],
      rotCtrl: [{}, setR],
    } as unknown as ViewerControlSprings;
    return { controls, setXY, setZ, setR };
  }

  it('sets all three springs for a full location', () => {
    const { controls, setXY, setZ, setR } = mockControls();
    warpToPoint(controls, { xy: [0.1, -0.2], z: 4, theta: 0.5 });
    expect(setXY).toHaveBeenCalledWith(
      expect.objectContaining({ xy: [0.1, -0.2], immediate: false })
    );
    expect(setZ).toHaveBeenCalledWith(expect.objectContaining({ z: 4 }));
    expect(setR).toHaveBeenCalledWith(expect.objectContaining({ theta: 0.5 }));
  });

  it('only sets provided fields, including zero values', () => {
    const { controls, setXY, setZ, setR } = mockControls();
    warpToPoint(controls, { theta: 0 });
    expect(setXY).not.toHaveBeenCalled();
    expect(setZ).not.toHaveBeenCalled();
    expect(setR).toHaveBeenCalledWith(expect.objectContaining({ theta: 0 }));
  });

  it('passes immediate through', () => {
    const { controls, setZ } = mockControls();
    warpToPoint(controls, { z: 2 }, undefined, true);
    expect(setZ).toHaveBeenCalledWith(expect.objectContaining({ immediate: true }));
  });
});
