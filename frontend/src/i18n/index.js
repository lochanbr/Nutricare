import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import enCommon from './locales/en/common.json' with { type: 'json' }
import enDashboard from './locales/en/dashboard.json' with { type: 'json' }
import enDiet from './locales/en/diet.json' with { type: 'json' }
import enFitness from './locales/en/fitness.json' with { type: 'json' }
import enHealth from './locales/en/health.json' with { type: 'json' }
import enHome from './locales/en/home.json' with { type: 'json' }
import enJourney from './locales/en/journey.json' with { type: 'json' }

import hiCommon from './locales/hi/common.json' with { type: 'json' }
import hiDashboard from './locales/hi/dashboard.json' with { type: 'json' }
import hiDiet from './locales/hi/diet.json' with { type: 'json' }
import hiFitness from './locales/hi/fitness.json' with { type: 'json' }
import hiHealth from './locales/hi/health.json' with { type: 'json' }
import hiHome from './locales/hi/home.json' with { type: 'json' }
import hiJourney from './locales/hi/journey.json' with { type: 'json' }

import knCommon from './locales/kn/common.json' with { type: 'json' }
import knDashboard from './locales/kn/dashboard.json' with { type: 'json' }
import knDiet from './locales/kn/diet.json' with { type: 'json' }
import knFitness from './locales/kn/fitness.json' with { type: 'json' }
import knHealth from './locales/kn/health.json' with { type: 'json' }
import knHome from './locales/kn/home.json' with { type: 'json' }
import knJourney from './locales/kn/journey.json' with { type: 'json' }

import mlCommon from './locales/ml/common.json' with { type: 'json' }
import mlDashboard from './locales/ml/dashboard.json' with { type: 'json' }
import mlDiet from './locales/ml/diet.json' with { type: 'json' }
import mlFitness from './locales/ml/fitness.json' with { type: 'json' }
import mlHealth from './locales/ml/health.json' with { type: 'json' }
import mlHome from './locales/ml/home.json' with { type: 'json' }
import mlJourney from './locales/ml/journey.json' with { type: 'json' }

import taCommon from './locales/ta/common.json' with { type: 'json' }
import taDashboard from './locales/ta/dashboard.json' with { type: 'json' }
import taDiet from './locales/ta/diet.json' with { type: 'json' }
import taFitness from './locales/ta/fitness.json' with { type: 'json' }
import taHealth from './locales/ta/health.json' with { type: 'json' }
import taHome from './locales/ta/home.json' with { type: 'json' }
import taJourney from './locales/ta/journey.json' with { type: 'json' }

import teCommon from './locales/te/common.json' with { type: 'json' }
import teDashboard from './locales/te/dashboard.json' with { type: 'json' }
import teDiet from './locales/te/diet.json' with { type: 'json' }
import teFitness from './locales/te/fitness.json' with { type: 'json' }
import teHealth from './locales/te/health.json' with { type: 'json' }
import teHome from './locales/te/home.json' with { type: 'json' }
import teJourney from './locales/te/journey.json' with { type: 'json' }

export const LANGUAGE_STORAGE_KEY = 'nutricare_language_v1'

export const SUPPORTED_LANGUAGES = [
  {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    shortCode: 'EN',
    intlLocale: 'en-US',
    fontHint: 'Manrope',
  },
  {
    code: 'kn',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    shortCode: 'KN',
    intlLocale: 'kn-IN',
    fontHint: 'Noto Sans Kannada',
  },
  {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    shortCode: 'HI',
    intlLocale: 'hi-IN',
    fontHint: 'Noto Sans Devanagari',
  },
  {
    code: 'ta',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    shortCode: 'TA',
    intlLocale: 'ta-IN',
    fontHint: 'Noto Sans Tamil',
  },
  {
    code: 'te',
    label: 'Telugu',
    nativeLabel: 'తెలుగు',
    shortCode: 'TE',
    intlLocale: 'te-IN',
    fontHint: 'Noto Sans Telugu',
  },
  {
    code: 'ml',
    label: 'Malayalam',
    nativeLabel: 'മലയാളം',
    shortCode: 'ML',
    intlLocale: 'ml-IN',
    fontHint: 'Noto Sans Malayalam',
  },
]

const VALID_CODES = new Set(SUPPORTED_LANGUAGES.map((l) => l.code))

export function getSavedLanguage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
      if (saved && VALID_CODES.has(saved)) {
        return saved
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en'
}

export function persistLanguage(code) {
  const safeCode = VALID_CODES.has(code) ? code : 'en'
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, safeCode)
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = safeCode
    }
  } catch {
    // Ignore DOM/storage access errors
  }
  return safeCode
}

const resources = {
  en: {
    common: enCommon,
    home: enHome,
    journey: enJourney,
    diet: enDiet,
    fitness: enFitness,
    health: enHealth,
    dashboard: enDashboard,
  },
  kn: {
    common: knCommon,
    home: knHome,
    journey: knJourney,
    diet: knDiet,
    fitness: knFitness,
    health: knHealth,
    dashboard: knDashboard,
  },
  hi: {
    common: hiCommon,
    home: hiHome,
    journey: hiJourney,
    diet: hiDiet,
    fitness: hiFitness,
    health: hiHealth,
    dashboard: hiDashboard,
  },
  ta: {
    common: taCommon,
    home: taHome,
    journey: taJourney,
    diet: taDiet,
    fitness: taFitness,
    health: taHealth,
    dashboard: taDashboard,
  },
  te: {
    common: teCommon,
    home: teHome,
    journey: teJourney,
    diet: teDiet,
    fitness: teFitness,
    health: teHealth,
    dashboard: teDashboard,
  },
  ml: {
    common: mlCommon,
    home: mlHome,
    journey: mlJourney,
    diet: mlDiet,
    fitness: mlFitness,
    health: mlHealth,
    dashboard: mlDashboard,
  },
}

const initialLanguage = getSavedLanguage()

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common', 'home', 'journey', 'diet', 'fitness', 'health', 'dashboard'],
  interpolation: {
    escapeValue: false,
  },
  returnEmptyString: false,
})

if (typeof document !== 'undefined' && document.documentElement) {
  document.documentElement.lang = initialLanguage
}

export default i18n
