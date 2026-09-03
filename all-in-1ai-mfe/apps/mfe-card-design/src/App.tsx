import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CardDesign from './screens/CardDesign';
const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<CardDesign />} />
    <Route path="/cards/:id" element={<CardDesign />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
export default App;
