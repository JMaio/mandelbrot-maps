import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/dom';
import App from '../App';
import { defaultSettings } from '../common/settings';
import SettingsProvider from '../components/settings/SettingsContext';

vi.mock('../components/render/MandelbrotRenderer', () => ({ default: () => <div /> }));
vi.mock('../components/render/MandelbrotRendererDeep', () => ({ default: () => <div /> }));
vi.mock('../components/render/JuliaRenderer', () => ({ default: () => <div /> }));

const flush = async () => {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 50));
  });
};

let roots: Array<{ unmount: () => void }> = [];
async function renderApp() {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const root = createRoot(div);
  await act(async () => {
    root.render(
      <SettingsProvider>
        <App settings={defaultSettings} />
      </SettingsProvider>,
    );
  });
  await flush();
  roots.push(root);
  return { div, root };
}

const click = async (el: Element) => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await flush();
};

const byText = (text: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(text));

async function openSettings() {
  const btn = document.querySelector('button[aria-label="settings"]');
  expect(btn, 'settings button').toBeTruthy();
  await click(btn!);
}

describe('base interactions', () => {
  afterEach(async () => {
    await act(async () => {
      roots.forEach((r) => r.unmount());
    });
    roots = [];
    document.body.innerHTML = '';
  });

  it('settings button opens popover with About/Help/Tan', async () => {
    await renderApp();
    await openSettings();
    expect(byText('About')).toBeTruthy();
    expect(byText('Help')).toBeTruthy();
    expect(byText("Explore Tan's theorem")).toBeTruthy();
  });

  it('About opens info dialog', async () => {
    await renderApp();
    await openSettings();
    await click(byText('About')!);
    expect(document.body.textContent).toMatch(/Mandelbrot Maps|About/);
    expect(document.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('Help opens help', async () => {
    await renderApp();
    await openSettings();
    await click(byText('Help')!);
    expect(document.body.textContent?.length).toBeGreaterThan(0);
    expect(document.querySelector('[role="dialog"], [role="presentation"]')).toBeTruthy();
  });

  it("Tan button starts Tan's theorem intro", async () => {
    await renderApp();
    await openSettings();
    await click(byText("Explore Tan's theorem")!);
    expect(document.body.textContent).toMatch(/Tan/);
  });
});
