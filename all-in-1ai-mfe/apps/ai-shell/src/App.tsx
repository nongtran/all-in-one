import React, { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { OverlayLoading } from '@ai/shared-ui';
import { isAuthenticated } from '@ai/shared-auth';
import { ShellLayout } from './components/layout/ShellLayout';
import Dashboard from './screens/Dashboard';
import Login from './screens/Login';

// ─── MFE Lazy Loaders ────────────────────────────────────────────────────────
function mfeLazy(factory: () => Promise<{ default: React.ComponentType<any> }>, label: string) {
  return lazy(() =>
    factory().catch(() => ({
      default: () => (
        <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
          ⚠ {label} is offline — start it with <code>yarn {label.toLowerCase().replace(/ /g, ':')}</code>
        </div>
      ),
    }))
  );
}

// @ts-ignore
const VideoCreatorScreen = mfeLazy(() => import('mfe_video_creator/VideoCreator'), 'AI Video Creator');
// @ts-ignore
const ImagesAIScreen = mfeLazy(() => import('mfe_images_ai/ImagesAI'), 'Images AI');
// @ts-ignore
const ImageEditorScreen = mfeLazy(() => import('mfe_image_editor/ImageEditor'), 'Image Editor');
// @ts-ignore
const CardDesignScreen = mfeLazy(() => import('mfe_card_design/CardDesign'), 'Card Design');
// @ts-ignore
const WebBuilderScreen = mfeLazy(() => import('mfe_web_builder/WebBuilder'), 'Web Builder');
// @ts-ignore
const DiagramDesignerScreen = mfeLazy(() => import('mfe_diagram_designer/DiagramDesigner'), 'Diagram Designer');

const Shell = ({ children }: { children: React.ReactNode }) => (
  <ShellLayout>{children}</ShellLayout>
);

const App: React.FC = () => (
  <HashRouter>
    <Suspense fallback={<OverlayLoading message="Loading Module..." />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<Shell><Dashboard /></Shell>} />

        {/* MFE Apps */}
        <Route path="/studio/diagrams/*"    element={<Shell><DiagramDesignerScreen /></Shell>} />
        <Route path="/studio/video/*"       element={<Shell><VideoCreatorScreen /></Shell>} />
        <Route path="/studio/images/*"      element={<Shell><ImagesAIScreen /></Shell>} />
        <Route path="/studio/editor/*"      element={<Shell><ImageEditorScreen /></Shell>} />
        <Route path="/studio/cards/*"       element={<Shell><CardDesignScreen /></Shell>} />
        <Route path="/studio/web-builder/*" element={<Shell><WebBuilderScreen /></Shell>} />

        {/* Root redirect */}
        <Route path="/" element={<Navigate to={isAuthenticated() ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </HashRouter>
);

export default App;
