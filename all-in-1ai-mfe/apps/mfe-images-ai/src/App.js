import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import ImagesAI from './screens/ImagesAI';
const App = () => (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(ImagesAI, {}) }), _jsx(Route, { path: "/inspiration", element: _jsx(ImagesAI, { initialTab: "inspiration" }) }), _jsx(Route, { path: "/my-gallery", element: _jsx(ImagesAI, { initialTab: "gallery" }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }));
export default App;
//# sourceMappingURL=App.js.map