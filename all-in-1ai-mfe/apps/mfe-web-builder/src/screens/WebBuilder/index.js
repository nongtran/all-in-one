import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { OverlayLoading } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import { store } from '../../ducks';
import WebBuilderApp from './WebBuilderApp';
const WebBuilder = () => (_jsx(Provider, { store: store, children: _jsxs(I18nextProvider, { i18n: i18n, children: [_jsx(React.Suspense, { fallback: _jsx(OverlayLoading, { message: "Loading Web Builder..." }), children: _jsx(WebBuilderApp, {}) }), _jsx(ToastContainer, { position: "bottom-right", theme: "dark" })] }) }));
export default WebBuilder;
//# sourceMappingURL=index.js.map