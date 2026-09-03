import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Suspense } from 'react';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { OverlayLoading } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import { store } from '../../ducks';
import VideoCreatorApp from './VideoCreatorApp';
/**
 * VideoCreator — main exposed MFE entry point.
 * Wraps everything needed so the shell doesn't need to know about our internals.
 */
const VideoCreator = () => (_jsx(Provider, { store: store, children: _jsx(I18nextProvider, { i18n: i18n, children: _jsxs(DndProvider, { backend: HTML5Backend, children: [_jsx(Suspense, { fallback: _jsx(OverlayLoading, { message: "Loading AI Video Creator..." }), children: _jsx(VideoCreatorApp, {}) }), _jsx(ToastContainer, { position: "bottom-right", theme: "dark" })] }) }) }));
export default VideoCreator;
//# sourceMappingURL=index.js.map