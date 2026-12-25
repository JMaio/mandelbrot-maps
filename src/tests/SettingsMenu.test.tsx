import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import SettingsMenu from '../components/settings/SettingsMenu';
import { SettingsProvider } from '../components/settings/SettingsContext';

describe('SettingsMenu iteration slider', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('moves from the default and back, never to zero', () => {
    act(() => {
      root.render(
        <SettingsProvider>
          <SettingsMenu
            reset={() => {}}
            toggleInfo={() => {}}
            toggleTan={() => {}}
            helpState={[false, () => {}]}
          />
        </SettingsProvider>,
      );
    });

    const openButton = container.querySelector(
      'button[aria-label="settings"]',
    ) as HTMLButtonElement;
    act(() => openButton.click());

    const slider = document.querySelector(
      'input[type="range"]',
    ) as HTMLInputElement;
    expect(slider).not.toBeNull();
    expect(slider.value).toBe('256');

    const press = (key: string) =>
      act(() => {
        slider.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
      });

    press('ArrowRight');
    expect(slider.value).toBe('272');

    press('ArrowLeft');
    expect(slider.value).toBe('256');
  });
});
