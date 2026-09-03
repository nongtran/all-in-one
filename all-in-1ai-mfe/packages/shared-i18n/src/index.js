import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enCommon from './locales/en/common.json';
import viCommon from './locales/vi/common.json';
export const defaultNS = 'common';
export const resources = {
    en: { common: enCommon },
    vi: { common: viCommon },
};
if (!i18n.isInitialized) {
    i18n
        .use(LanguageDetector)
        .use(initReactI18next)
        .init({
        resources,
        defaultNS,
        fallbackLng: 'vi',
        supportedLngs: ['vi', 'en'],
        detection: {
            order: ['localStorage', 'navigator'],
            caches: ['localStorage'],
            lookupLocalStorage: 'ai_platform_language',
        },
        interpolation: { escapeValue: false },
    });
}
export default i18n;
export { i18n };
//# sourceMappingURL=index.js.map