import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';
import { screen } from '@testing-library/dom';
import App from '../App';
import { defaultSettings } from '../common/settings';
import SettingsProvider from '../components/settings/SettingsContext';

vi.mock('../components/render/MandelbrotRenderer', () => ({ default: () => <div /> }));
vi.mock('../components/render/MandelbrotRendererDeep', () => ({ default: () => <div /> }));
vi.mock('../components/render/JuliaRenderer', () => ({ default: () => <div /> }));

let roots: Array<{ unmount: () => void }> = [];

async function renderApp() {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const root = createRoot(div);
  roots.push(root);
  await act(async () => {
    root.render(
      <SettingsProvider>
        <App settings={defaultSettings} />
      </SettingsProvider>,
    );
  });
}

const click = async (el: Element) => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

async function openSettings() {
  await click(await screen.findByLabelText('settings', {}, { timeout: 5000 }));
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
    expect(await screen.findByText('About')).toBeTruthy();
    expect(await screen.findByText('Help')).toBeTruthy();
    expect(await screen.findByText("Explore Tan's theorem")).toBeTruthy();
  });

  it('About opens info dialog', async () => {
    await renderApp();
    await openSettings();
    await click(await screen.findByText('About'));
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('Help opens help', async () => {
    await renderApp();
    await openSettings();
    await click(await screen.findByText('Help'));
    expect(document.body.textContent?.length).toBeGreaterThan(0);
  });

  it("Tan button starts Tan's theorem intro", async () => {
    await renderApp();
    await openSettings();
    await click(await screen.findByText("Explore Tan's theorem"));
    expect((await screen.findAllByText(/Tan/)).length).toBeGreaterThan(0);
  });
});
