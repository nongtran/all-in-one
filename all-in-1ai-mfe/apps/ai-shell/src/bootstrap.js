import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { I18nextProvider } from 'react-i18next';
import { darkTheme } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import App from './App';
const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(_jsxs(ThemeProvider, { theme: darkTheme, children: [_jsx(CssBaseline, {}), _jsx(I18nextProvider, { i18n: i18n, children: _jsx(App, {}) })] }));
}
//# sourceMappingURL=bootstrap.js.map