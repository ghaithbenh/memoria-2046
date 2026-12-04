import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '@/locales/en.json';
import fr from '@/locales/fr.json';

export const LANGUAGE_STORAGE_KEY = 'museum:language';
export const SUPPORTED_LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return value === 'fr' || value === 'en';
}

function readStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'fr';
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // Storage can be unavailable (private mode); French remains the default.
  }
  return 'fr';
}

const initialLanguage = readStoredLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    en: { translation: en },
  },
  lng: initialLanguage,
  fallbackLng: 'fr',
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: { escapeValue: false },
  returnNull: false,
});

function syncLanguage(language: string) {
  const next = isLanguage(language) ? language : 'fr';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
  }
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
  } catch {
    // Non-fatal: the choice simply will not persist.
  }
}

syncLanguage(initialLanguage);
i18n.on('languageChanged', syncLanguage);

export default i18n;
