import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import { vi } from 'vitest';
import ServiceWorkerWrapper from '../components/ServiceWorkerWrapper';

// Control the PWA registration state without a real service worker.
const pwaState = vi.hoisted(() => ({
  needRefresh: false,
  updateServiceWorker: vi.fn(),
}));

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [pwaState.needRefresh, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: pwaState.updateServiceWorker,
  }),
}));

function renderWrapper(): HTMLDivElement {
  const div = document.createElement('div');
  document.body.appendChild(div);
  act(() => {
    ReactDOM.render(<ServiceWorkerWrapper />, div);
  });
  return div;
}

it('PWA: no update prompt when no new version is waiting', () => {
  pwaState.needRefresh = false;
  const div = renderWrapper();
  expect(div.textContent).not.toContain('A new version is available!');
  ReactDOM.unmountComponentAtNode(div);
});

it('PWA: update prompt shows and Update triggers the service worker update', () => {
  pwaState.needRefresh = true;
  pwaState.updateServiceWorker.mockClear();
  const div = renderWrapper();
  expect(div.textContent).toContain('A new version is available!');

  const button = Array.from(div.querySelectorAll('button')).find(
    (b) => b.textContent === 'Update'
  );
  expect(button).toBeDefined();
  act(() => {
    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  expect(pwaState.updateServiceWorker).toHaveBeenCalledWith(true);
  ReactDOM.unmountComponentAtNode(div);
});
