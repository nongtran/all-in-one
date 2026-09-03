import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ImageEditor from './screens/ImageEditor';
const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<ImageEditor />} />
    <Route path="/edit" element={<ImageEditor />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
export default App;
