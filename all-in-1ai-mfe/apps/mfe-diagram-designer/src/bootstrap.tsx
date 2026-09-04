import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { I18nextProvider } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '@xyflow/react/dist/style.css';
import { darkTheme } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import App from './App';
import { store } from './ducks';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <Provider store={store}>
      <ThemeProvider theme={darkTheme}>
        <CssBaseline />
        <I18nextProvider i18n={i18n}>
          <HashRouter>
            <App />
          </HashRouter>
          <ToastContainer position="bottom-right" theme="dark" />
        </I18nextProvider>
      </ThemeProvider>
    </Provider>
  );
}
