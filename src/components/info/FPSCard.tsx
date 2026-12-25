import React, { useEffect, useRef } from 'react';
import Stats from 'stats.js';
import { FPSCardProps } from '../../common/info';

// stats.js FPS/MS graph panel. Click it to switch FPS <-> MS.
// Runs its own rAF loop while shown, so it updates continuously
// (and decays honestly when rendering is idle).
const FPSCard = (props: FPSCardProps): React.JSX.Element => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!props.show || !mountRef.current) return;
    const stats = new Stats();
    // Drop the built-in 1s FPS panel; ours replaces it.
    // Clicking cycles: MS -> MB (Chrome) -> custom FPS.
    stats.dom.children[0]?.remove();
    // Custom FPS panel updated every 100ms (built-in panels
    // only refresh their text once a second).
    const fpsPanel = stats.addPanel(new Stats.Panel('FPS', '#0ff', '#002'));
    // Panels: 0 fps, 1 ms, 2 MB (Chrome only), then our custom panel.
    // Show the custom one (last child), not a fixed index.
    stats.showPanel(stats.dom.children.length - 1);
    stats.dom.style.position = 'relative';
    mountRef.current.appendChild(stats.dom);
    let raf = 0;
    let frames = 0;
    let windowStart = performance.now();
    // Adaptive refresh: fast machines get near-per-frame updates,
    // slow ones back off so the meter itself stays negligible.
    // window ~= 2000/fps ms, clamped to [16, 250].
    let windowMs = 100;
    const loop = () => {
      stats.update();
      frames++;
      const now = performance.now();
      if (now - windowStart >= windowMs) {
        const fps = (frames * 1000) / (now - windowStart);
        fpsPanel.update(fps, 144);
        windowMs = Math.min(250, Math.max(16, 2000 / Math.max(fps, 1)));
        frames = 0;
        windowStart = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stats.dom.remove();
    };
  }, [props.show]);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        top: 6,
        left: 6,
        zIndex: 1300,
        display: props.show ? 'block' : 'none',
      }}
    />
  );
};

export default FPSCard;
