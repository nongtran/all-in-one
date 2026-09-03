import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { OverlayLoading } from '@ai/shared-ui';
import { isAuthenticated } from '@ai/shared-auth';
import { ShellLayout } from './components/layout/ShellLayout';
import Dashboard from './screens/Dashboard';
import Login from './screens/Login';
// ─── MFE Lazy Loaders ────────────────────────────────────────────────────────
function mfeLazy(factory, label) {
    return lazy(() => factory().catch(() => ({
        default: () => (_jsxs("div", { style: { padding: 40, textAlign: 'center', color: '#94a3b8' }, children: ["\u26A0 ", label, " is offline \u2014 start it with ", _jsxs("code", { children: ["yarn ", label.toLowerCase().replace(/ /g, ':')] })] })),
    })));
}
// @ts-ignore
const VideoCreatorScreen = mfeLazy(() => import('mfe_video_creator/VideoCreator'), 'AI Video Creator');
// @ts-ignore
const ImagesAIScreen = mfeLazy(() => import('mfe_images_ai/ImagesAI'), 'Images AI');
// @ts-ignore
const ImageEditorScreen = mfeLazy(() => import('mfe_image_editor/ImageEditor'), 'Image Editor');
// @ts-ignore
const CardDesignScreen = mfeLazy(() => import('mfe_card_design/CardDesign'), 'Card Design');
// @ts-ignore
const WebBuilderScreen = mfeLazy(() => import('mfe_web_builder/WebBuilder'), 'Web Builder');
const Shell = ({ children }) => (_jsx(ShellLayout, { children: children }));
const App = () => (_jsx(HashRouter, { children: _jsx(Suspense, { fallback: _jsx(OverlayLoading, { message: "Loading Module..." }), children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/dashboard", element: _jsx(Shell, { children: _jsx(Dashboard, {}) }) }), _jsx(Route, { path: "/studio/video/*", element: _jsx(Shell, { children: _jsx(VideoCreatorScreen, {}) }) }), _jsx(Route, { path: "/studio/images/*", element: _jsx(Shell, { children: _jsx(ImagesAIScreen, {}) }) }), _jsx(Route, { path: "/studio/editor/*", element: _jsx(Shell, { children: _jsx(ImageEditorScreen, {}) }) }), _jsx(Route, { path: "/studio/cards/*", element: _jsx(Shell, { children: _jsx(CardDesignScreen, {}) }) }), _jsx(Route, { path: "/studio/web-builder/*", element: _jsx(Shell, { children: _jsx(WebBuilderScreen, {}) }) }), _jsx(Route, { path: "/", element: _jsx(Navigate, { to: isAuthenticated() ? '/dashboard' : '/login', replace: true }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }) }));
export default App;
//# sourceMappingURL=App.js.map