import React, { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { OverlayLoading, ErrorBoundary } from '@ai/shared-ui';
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

const VideoCreatorScreen = mfeLazy(() => import('mfe_video_creator/VideoCreator'), 'AI Video Creator');
const ImagesAIScreen = mfeLazy(() => import('mfe_images_ai/ImagesAI'), 'Images AI');
const ImageEditorScreen = mfeLazy(() => import('mfe_image_editor/ImageEditor'), 'Image Editor');
const CardDesignScreen = mfeLazy(() => import('mfe_card_design/CardDesign'), 'Card Design');
const WebBuilderScreen = mfeLazy(() => import('mfe_web_builder/WebBuilder'), 'Web Builder');
const DiagramDesignerScreen = mfeLazy(() => import('mfe_diagram_designer/DiagramDesigner'), 'Diagram Designer');

const Shell = ({ children }: { children: React.ReactNode }) => (
  <ShellLayout>
    <ErrorBoundary>{children}</ErrorBoundary>
  </ShellLayout>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => (
  <HashRouter>
    <Suspense fallback={<OverlayLoading message="Loading Module..." />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Shell>
                <Dashboard />
              </Shell>
            </ProtectedRoute>
          }
        />

        {/* Protected MFE Apps */}
        <Route
          path="/studio/diagrams/*"
          element={
            <ProtectedRoute>
              <Shell>
                <DiagramDesignerScreen />
              </Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/video/*"
          element={
            <ProtectedRoute>
              <Shell>
                <VideoCreatorScreen />
              </Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/images/*"
          element={
            <ProtectedRoute>
              <Shell>
                <ImagesAIScreen />
              </Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/editor/*"
          element={
            <ProtectedRoute>
              <Shell>
                <ImageEditorScreen />
              </Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/cards/*"
          element={
            <ProtectedRoute>
              <Shell>
                <CardDesignScreen />
              </Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/studio/web-builder/*"
          element={
            <ProtectedRoute>
              <Shell>
                <WebBuilderScreen />
              </Shell>
            </ProtectedRoute>
          }
        />

        {/* Root redirect */}
        <Route path="/" element={<Navigate to={isAuthenticated() ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </HashRouter>
);

export default App;
