// i18n setup: English (Visitor mode) and Korean (Local mode) string files.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { Language } from '../config/modeFeatures'
import en from './en.json'
import ko from './ko.json'

export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'ko']

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ko: { translation: ko },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes output
})

export default i18n
