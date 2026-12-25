import React, { useEffect, useState } from 'react';

/**
 * Staged load order, by clicks-to-reach (docs/load-order.md).
 * 0 fractals, 1 settings button, 2 minimaps, 3 idle preload.
 */
export const LoadStage = {
  Fractals: 0,
  SettingsButton: 1,
  Minimaps: 2,
  Idle: 3,
} as const;
export type LoadStage = (typeof LoadStage)[keyof typeof LoadStage];

const preloaders: Array<() => Promise<unknown>> = [];
/** Register a lazy chunk to preload on idle, in registration order. */
export const preloadOnIdle = (load: () => Promise<unknown>) => {
  preloaders.push(load);
};

export function useLoadStage(): LoadStage {
  const [stage, setStage] = useState<LoadStage>(LoadStage.Fractals);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setStage(LoadStage.SettingsButton));
    const t = setTimeout(() => setStage(LoadStage.Minimaps), 350);
    const idle = window.requestIdleCallback?.(
      () => {
        setStage(LoadStage.Idle);
        preloaders.forEach((load) => void load());
      },
      { timeout: 2000 },
    );
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      if (idle) window.cancelIdleCallback?.(idle);
    };
  }, []);
  return stage;
}

/** Render children only once their load stage is reached, fading in. */
export function AtStage({
  stage,
  current,
  children,
}: {
  stage: LoadStage;
  current: LoadStage;
  children: React.ReactNode;
}): React.JSX.Element | null {
  if (current < stage) return null;
  return (
    <div className="fade-in">
      <React.Suspense fallback={null}>{children}</React.Suspense>
    </div>
  );
}
