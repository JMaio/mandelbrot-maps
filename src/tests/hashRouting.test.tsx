import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { useHashLocation, useHashNavigator, ViewerURLManager } from '../common/routing';
import { defaultPrecision, PrecisionFormatter } from '../common/values';

// Harness mirroring App.tsx wiring: spring onRest -> hash write,
// hashchange -> location state (warp source).
let api: {
  loc: string;
  onSpringRest: (result: { value: object }) => void;
};

const Harness = () => {
  const [loc] = useHashLocation();
  const updateBrowserHash = useHashNavigator();
  const urlManager = React.useMemo(() => new ViewerURLManager(), []);
  const fmt = PrecisionFormatter(defaultPrecision);
  api = {
    loc,
    // @react-spring/web onRest shape: AnimationResult with .value
    onSpringRest: (result) => {
      urlManager.updateViewer('m', result.value, fmt);
      updateBrowserHash(urlManager.asFullHashURL());
    },
  };
  return null;
};

describe('hash routing sync', () => {
  let container: HTMLDivElement;
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    container = document.createElement('div');
    document.body.appendChild(container);
    act(() => createRoot(container).render(<Harness />));
  });

  it('spring rest updates the hash route', () => {
    act(() => api.onSpringRest({ value: { xy: [-0.5, 0.25], z: 10, theta: 0 } }));
    expect(window.location.hash).toContain('/m@-0.5,0.25,10,0');
  });

  it('manual hash change updates location state', () => {
    act(() => {
      window.location.hash = '#/m@-0.75,0.1,20,0.5/j@0,0,4,0';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(api.loc).toContain('/m@-0.75,0.1,20,0.5');
  });
});
