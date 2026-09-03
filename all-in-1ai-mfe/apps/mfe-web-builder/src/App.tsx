import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import WebBuilder from './screens/WebBuilder';
const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<WebBuilder />} />
    <Route path="/builder" element={<WebBuilder />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
export default App;
