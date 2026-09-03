import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import ImageEditor from './screens/ImageEditor';
const App = () => (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(ImageEditor, {}) }), _jsx(Route, { path: "/edit", element: _jsx(ImageEditor, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }));
export default App;
//# sourceMappingURL=App.js.map