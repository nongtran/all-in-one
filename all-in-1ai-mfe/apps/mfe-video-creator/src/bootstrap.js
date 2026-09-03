import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { I18nextProvider } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { darkTheme } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import App from './App';
import { store } from './ducks';
const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(_jsx(Provider, { store: store, children: _jsxs(ThemeProvider, { theme: darkTheme, children: [_jsx(CssBaseline, {}), _jsxs(I18nextProvider, { i18n: i18n, children: [_jsx(HashRouter, { children: _jsx(App, {}) }), _jsx(ToastContainer, { position: "bottom-right", theme: "dark" })] })] }) }));
}
//# sourceMappingURL=bootstrap.js.map