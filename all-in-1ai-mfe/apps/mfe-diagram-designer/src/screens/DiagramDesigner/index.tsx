import React from 'react';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '@xyflow/react/dist/style.css';
import { OverlayLoading } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import { store } from '../../ducks';
import DiagramDesignerApp from './DiagramDesignerApp';

const DiagramDesigner: React.FC = () => (
  <Provider store={store}>
    <I18nextProvider i18n={i18n}>
      <React.Suspense fallback={<OverlayLoading message="Loading Diagram Designer..." />}>
        <DiagramDesignerApp />
      </React.Suspense>
      <ToastContainer position="bottom-right" theme="dark" />
    </I18nextProvider>
  </Provider>
);

export default DiagramDesigner;
