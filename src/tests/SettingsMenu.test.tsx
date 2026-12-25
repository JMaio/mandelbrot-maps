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

    // minimum, then step up from it
    press('Home');
    expect(slider.value).toBe('16');
    press('ArrowRight');
    expect(slider.value).toBe('32');
    press('ArrowLeft');
    expect(slider.value).toBe('16');

    // maximum, then step down from it
    press('End');
    expect(slider.value).toBe('1024');
    press('ArrowLeft');
    expect(slider.value).toBe('1008');
    press('ArrowRight');
    expect(slider.value).toBe('1024');

    // page keys jump by 10 units (MUI default, off the 16-step grid)
    press('PageDown');
    expect(slider.value).toBe('1014');
    press('PageUp');
    expect(slider.value).toBe('1024');

    // back to the default region, never zero
    press('Home');
    for (let i = 0; i < 15; i++) press('ArrowRight');
    expect(slider.value).toBe('256');
    expect(slider.value).not.toBe('0');
  });
});
