import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ImagesAI from './screens/ImagesAI';

const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<ImagesAI />} />
    <Route path="/inspiration" element={<ImagesAI initialTab="inspiration" />} />
    <Route path="/my-gallery" element={<ImagesAI initialTab="gallery" />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
