import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import VideoCreator from './screens/VideoCreator';
const App = () => (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(VideoCreator, {}) }), _jsx(Route, { path: "/create", element: _jsx(VideoCreator, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }));
export default App;
//# sourceMappingURL=App.js.map