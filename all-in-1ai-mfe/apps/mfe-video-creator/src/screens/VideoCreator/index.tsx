import React, { Suspense } from 'react';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { OverlayLoading } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import { store } from '../../ducks';
import VideoCreatorApp from './VideoCreatorApp';

/**
 * VideoCreator — main exposed MFE entry point.
 * Wraps everything needed so the shell doesn't need to know about our internals.
 */
const VideoCreator: React.FC = () => (
  <Provider store={store}>
    <I18nextProvider i18n={i18n}>
      <DndProvider backend={HTML5Backend}>
        <Suspense fallback={<OverlayLoading message="Loading AI Video Creator..." />}>
          <VideoCreatorApp />
        </Suspense>
        <ToastContainer position="bottom-right" theme="dark" />
      </DndProvider>
    </I18nextProvider>
  </Provider>
);

export default VideoCreator;
