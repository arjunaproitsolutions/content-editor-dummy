import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en/translation.json';
import fr from './locales/fr/translation.json';
import { contentEditorMarker } from './content-editor/i18next-marker.mjs';

// Staging only (content-edits branch on Netlify, or `npm run dev:editor` locally):
// add the i18n key markers and load the Content Editor widget.
// In production VITE_CONTENT_EDITOR is not set, so this code is removed at build time.
const EDITOR = import.meta.env.VITE_CONTENT_EDITOR === 'true';

if (EDITOR) {
  i18n.use(contentEditorMarker);

  const server = import.meta.env.VITE_CONTENT_EDITOR_SERVER;
  window.ContentEditorConfig = { server, project: import.meta.env.VITE_CONTENT_EDITOR_PROJECT };
  const s = document.createElement('script');
  s.src = `${server}/widget/content-editor.js`;
  s.defer = true;
  document.head.appendChild(s);
}

const saved = localStorage.getItem('lang');

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fr: { translation: fr } },
  lng: saved === 'fr' ? 'fr' : 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  postProcess: EDITOR ? ['contentEditor'] : [],
});

// Keep <html lang> in sync: the editor uses it to pick the right translation file.
document.documentElement.lang = i18n.language;
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  localStorage.setItem('lang', lng);
});

export default i18n;
