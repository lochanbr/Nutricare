import { getCountryByCode } from '../data/countriesData.js'

/**
 * Formats an amount in the user's selected local currency using Intl.NumberFormat.
 */
export function formatCurrencyAmount(amount, currencyCode = 'USD') {
  if (!Number.isFinite(amount)) return '—'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 0,
    }).format(amount)
  } catch {
    return `${currencyCode} ${Math.round(amount)}`
  }
}

/**
 * Formats a meal's illustrative cost transparently for the user's country.
 * - For India (IN): formats the illustrative INR home-cooking estimate directly.
 * - For other countries: avoids inventing live exchange rates or claiming verified local store prices,
 *   instead presenting the country's currency symbol + budget tier label clearly as illustrative.
 */
export function formatIllustrativeMealCost(meal, countryCode) {
  if (!meal) return '—'
  const country = getCountryByCode(countryCode)

  if (!country || country.code === 'IN') {
    return `${formatCurrencyAmount(meal.estimatedCostInr, 'INR')} est.`
  }

  const tierLabel =
    meal.budgetTier === 'budget'
      ? 'Low-cost staple'
      : meal.budgetTier === 'moderate'
        ? 'Moderate cost'
        : 'Flexible cost'

  const currencySymbol = getCurrencySymbol(country.currencyCode)
  return `${currencySymbol} · ${tierLabel}`
}

export function getCurrencySymbol(currencyCode = 'USD') {
  try {
    const parts = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0)
    return parts.find((p) => p.type === 'currency')?.value || currencyCode
  } catch {
    return currencyCode
  }
}
