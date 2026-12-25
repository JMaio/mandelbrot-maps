import { ThemeProvider } from '@material-ui/core';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import ServiceWorkerWrapper from './components/ServiceWorkerWrapper';
import SettingsProvider, { SettingsContext } from './components/settings/SettingsContext';
import './index.css';
import theme from './theme/theme';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Missing #root element');

createRoot(rootElement).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <ServiceWorkerWrapper />
      <SettingsProvider>
        <SettingsContext.Consumer>
          {({ settings }) => <App settings={settings} />}
        </SettingsContext.Consumer>
      </SettingsProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
