import { SUPPORTED_LANGUAGES } from './index.js'

/**
 * Resolves Intl locale tag for date/currency formatting while ALWAYS forcing
 * Western Arabic digits (`-u-nu-latn`) so numerical health metrics stay consistent
 * and unmistakable across English, Kannada, Hindi, Tamil, Telugu, and Malayalam.
 */
export function resolveIntlLocale(langCode = 'en', countryCode = '') {
  const safeLang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode)
  const region = countryCode && countryCode.length === 2 ? countryCode.toUpperCase() : ''
  const base = region ? `${langCode}-${region}` : safeLang?.intlLocale || 'en-US'
  return `${base}-u-nu-latn`
}

/**
 * Formats numbers with Western digits (0-9) cleanly using locale grouping separators.
 */
export function formatHealthNumber(value, { lang = 'en', maximumFractionDigits = 1 } = {}) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  try {
    return new Intl.NumberFormat(resolveIntlLocale(lang), {
      maximumFractionDigits,
      numberingSystem: 'latn',
    }).format(num)
  } catch {
    return String(num)
  }
}

/**
 * Formats dates according to user language & selected country while preserving Western digits.
 */
export function formatLocaleDate(dateInput, { lang = 'en', countryCode = '' } = {}) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(d.getTime())) return ''
  try {
    return new Intl.DateTimeFormat(resolveIntlLocale(lang, countryCode), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      numberingSystem: 'latn',
    }).format(d)
  } catch {
    return d.toLocaleDateString('en-US')
  }
}
