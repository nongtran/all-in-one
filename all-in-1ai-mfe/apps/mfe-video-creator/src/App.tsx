import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import VideoCreator from './screens/VideoCreator';

const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<VideoCreator />} />
    <Route path="/create" element={<VideoCreator />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
