import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DiagramDesigner from './screens/DiagramDesigner';

const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<DiagramDesigner />} />
    <Route path="/design" element={<DiagramDesigner />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
