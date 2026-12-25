import {
  currentViewerState,
  NamedHashURLViewer,
  ViewerURLManager,
} from '../common/routing';
import {
  defaultJuliaStart,
  defaultMandelbrotStart,
  defaultPrecision,
  PrecisionFormatter,
} from '../common/values';

function setHash(hash: string) {
  window.history.replaceState(null, '', hash ? `#${hash}` : ' ');
  if (!hash) window.location.hash = '';
}

afterEach(() => setHash(''));

describe('NamedHashURLViewer', () => {
  it('serialises a viewer location', () => {
    const v = new NamedHashURLViewer('m', { xy: [0.1, -0.2], z: 4, theta: 0.5 });
    expect(v.asHashURL()).toBe('/m@0.1,-0.2,4,0.5');
  });
});

describe('currentViewerState', () => {
  it('parses both viewers from the hash', () => {
    setHash('/m@0.1,-0.2,4,0.5/j@0.3,0.4,2,1.5');
    expect(currentViewerState()).toEqual({
      m: { xy: [0.1, -0.2], z: 4, theta: 0.5 },
      j: { xy: [0.3, 0.4], z: 2, theta: 1.5 },
    });
  });

  it('returns empty object for empty hash', () => {
    setHash('');
    expect(currentViewerState()).toEqual({});
  });

  it('falls back to defaults for non-numeric params', () => {
    setHash('/m@abc,def,ghi,jkl');
    expect(currentViewerState()['m']).toEqual(defaultMandelbrotStart);
  });

  it('parses deep-zoom precision coordinates', () => {
    setHash('/m@-0.743643887030521,0.131825904205330,100000000,0');
    const m = currentViewerState()['m'];
    expect(m.xy[0]).toBeCloseTo(-0.743643887030521, 15);
    expect(m.z).toBe(100000000);
  });
});

describe('ViewerURLManager', () => {
  it('defaults both viewers when hash is empty', () => {
    setHash('');
    const mgr = new ViewerURLManager();
    expect(mgr.vs['m'].v).toEqual(defaultMandelbrotStart);
    expect(mgr.vs['j'].v).toEqual(defaultJuliaStart);
  });

  it('round-trips through the full hash URL', () => {
    setHash('/m@0.1,-0.2,4,0.5/j@0.3,0.4,2,1.5');
    const mgr = new ViewerURLManager();
    expect(mgr.asFullHashURL()).toBe('#/m@0.1,-0.2,4,0.5/j@0.3,0.4,2,1.5');
  });

  it('updateViewer applies precision formatting', () => {
    setHash('');
    const mgr = new ViewerURLManager();
    const fmt = PrecisionFormatter(defaultPrecision);
    mgr.updateViewer('m', { xy: [0.123456789, -0.987654321], z: 4.567, theta: 0.123 }, fmt);
    expect(mgr.vs['m'].v.xy).toEqual([0.1234568, -0.9876543]);
    expect(mgr.vs['m'].v.z).toBe(4.57);
    expect(mgr.vs['m'].v.theta).toBe(0.12);
  });

  it('updateViewer leaves unspecified fields untouched', () => {
    setHash('/m@0.1,-0.2,4,0.5/j@0.3,0.4,2,1.5');
    const mgr = new ViewerURLManager();
    const fmt = PrecisionFormatter(defaultPrecision);
    mgr.updateViewer('m', { z: 8 }, fmt);
    expect(mgr.vs['m'].v).toEqual({ xy: [0.1, -0.2], z: 8, theta: 0.5 });
  });
});
