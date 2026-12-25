import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';
import App from '../App';
import { defaultSettings } from '../common/settings';

// mock renderers since webgl methods are not implemented in test framework
vi.mock('../components/render/MandelbrotRenderer', () => ({ default: () => <div /> }));
vi.mock('../components/render/MandelbrotRendererDeep', () => ({ default: () => <div /> }));
vi.mock('../components/render/JuliaRenderer', () => ({ default: () => <div /> }));

it('App: renders without crashing', () => {
  const div = document.createElement('div');
  const root = createRoot(div);
  act(() => root.render(<App settings={defaultSettings} />));
  act(() => root.unmount());
});
