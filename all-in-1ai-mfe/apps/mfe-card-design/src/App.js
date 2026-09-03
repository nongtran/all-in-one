import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import CardDesign from './screens/CardDesign';
const App = () => (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(CardDesign, {}) }), _jsx(Route, { path: "/cards/:id", element: _jsx(CardDesign, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }));
export default App;
//# sourceMappingURL=App.js.map