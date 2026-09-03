import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { OverlayLoading } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import { store } from '../../ducks';
import ImageEditorApp from './ImageEditorApp';
const ImageEditor = () => (_jsx(Provider, { store: store, children: _jsxs(I18nextProvider, { i18n: i18n, children: [_jsx(React.Suspense, { fallback: _jsx(OverlayLoading, { message: "Loading Image Editor..." }), children: _jsx(ImageEditorApp, {}) }), _jsx(ToastContainer, { position: "bottom-right", theme: "dark" })] }) }));
export default ImageEditor;
//# sourceMappingURL=index.js.map