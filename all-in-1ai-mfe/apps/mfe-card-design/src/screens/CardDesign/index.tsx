import React from 'react';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { OverlayLoading } from '@ai/shared-ui';
import i18n from '@ai/shared-i18n';
import { store } from '../../ducks';
import CardDesignApp from './CardDesignApp';
const CardDesign: React.FC = () => (
  <Provider store={store}><I18nextProvider i18n={i18n}>
    <React.Suspense fallback={<OverlayLoading message="Loading Card Design..." />}>
      <CardDesignApp />
    </React.Suspense>
    <ToastContainer position="bottom-right" theme="dark" />
  </I18nextProvider></Provider>
);
export default CardDesign;
