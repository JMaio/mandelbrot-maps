import {
  deepZoomPrecision,
  defaultPrecision,
  PrecisionFormatter,
  springsConfigs,
  toFloatDisplay,
} from '../common/values';

describe('toFloatDisplay', () => {
  it('rounds to the given decimals', () => {
    expect(toFloatDisplay(1.23456789, 4)).toBe(1.2346);
    expect(toFloatDisplay(-0.987654321, 7)).toBe(-0.9876543);
  });
});

describe('PrecisionFormatter', () => {
  it('default precision: xy 7dp, short 2dp', () => {
    const fmt = PrecisionFormatter(defaultPrecision);
    expect(fmt.toFloatDisplayFixed(0.123456789)).toBe('0.1234568');
    expect(fmt.toFloatDisplayShort(4.567)).toBe('4.57');
  });

  it('deep zoom precision: xy 18dp', () => {
    const fmt = PrecisionFormatter(deepZoomPrecision);
    // 18dp exposes binary float representation; pin shape, not exact tail
    expect(fmt.toFloatDisplayFixed(-0.743643887030521)).toMatch(/^-0\.74364388703052\d{4}$/); 
    expect(fmt.toFloatDisplayShort(100000000.123)).toBe('100000000.12');
  });
});

describe('springsConfigs', () => {
  it('carries precision into xy spring config', () => {
    const cfg = springsConfigs(deepZoomPrecision);
    expect(cfg.default.xyCtrl.precision).toBe(1e-15);
    expect(cfg.user.xyCtrl.precision).toBe(1e-15);
  });

  it('user config is stiffer than default', () => {
    const cfg = springsConfigs(defaultPrecision);
    expect(cfg.user.xyCtrl.tension).toBeGreaterThan(cfg.default.xyCtrl.tension ?? 0);
    expect(cfg.user.zoomCtrl.tension).toBeGreaterThan(cfg.default.zoomCtrl.tension ?? 0);
  });
});
