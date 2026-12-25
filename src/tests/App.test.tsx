import React from 'react';
import ReactDOM from 'react-dom';
import { vi } from 'vitest';
import App from '../App';
import { defaultSettings } from '../common/settings';

// mock renderers since webgl methods are not implemented in test framework
vi.mock('../components/render/MandelbrotRenderer', () => ({ default: () => <div /> }));
vi.mock('../components/render/MandelbrotRendererDeep', () => ({ default: () => <div /> }));
vi.mock('../components/render/JuliaRenderer', () => ({ default: () => <div /> }));

it('App: renders without crashing', () => {
  const div = document.createElement('div');
  ReactDOM.render(<App settings={defaultSettings} />, div);
  ReactDOM.unmountComponentAtNode(div);
});
