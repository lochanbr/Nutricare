/**
 * Worldwide country catalog using ISO 3166-1 alpha-2 codes.
 * Provides flag emojis, default measurement systems, local currencies,
 * regional food-label conventions, and culturally familiar food examples.
 */

import { resolveCountryCuisineAffinity } from './planner/cuisineRegions.js'

export function countryCodeToFlag(code) {
  if (!code || code.length !== 2) return '🌍'
  return String.fromCodePoint(
    ...code
      .toUpperCase()
      .split('')
      .map((char) => 127397 + char.charCodeAt(0)),
  )
}

const COUNTRY_CUSTOM_META = {
  IN: {
    currencyCode: 'INR',
    measurementSystem: 'metric',
    labelConvention: 'FSSAI (Per 100 g/ml & Per Serve)',
    defaultCuisine: 'mixed',
    foodExamples: ['Idli & dosa', 'Dal & roti', 'Rice & sambar', 'Curd & seasonal fruits'],
  },
  US: {
    currencyCode: 'USD',
    measurementSystem: 'imperial',
    labelConvention: 'FDA Nutrition Facts (Serving-first)',
    defaultCuisine: 'custom',
    foodExamples: ['Oatmeal & berries', 'Whole-grain bread', 'Beans & roasted vegetables', 'Greek yogurt'],
  },
  JP: {
    currencyCode: 'JPY',
    measurementSystem: 'metric',
    labelConvention: 'Japan CAA (Per 100 g or Per Serving)',
    defaultCuisine: 'custom',
    foodExamples: ['Steamed rice', 'Tofu & edamame', 'Grilled fish', 'Miso soup & sea vegetables'],
  },
  IT: {
    currencyCode: 'EUR',
    measurementSystem: 'metric',
    labelConvention: 'EU 1169/2011 (Per 100 g/ml)',
    defaultCuisine: 'custom',
    foodExamples: ['Whole-grain pasta', 'Cannellini & chickpeas', 'Seasonal vegetables', 'Extra-virgin olive oil'],
  },
  GB: {
    currencyCode: 'GBP',
    measurementSystem: 'metric',
    labelConvention: 'UK / FSA Traffic-Light & Per 100 g',
    defaultCuisine: 'custom',
    foodExamples: ['Porridge oats', 'Wholemeal toast & eggs', 'Lentil soups', 'Seasonal greens'],
  },
  CA: {
    currencyCode: 'CAD',
    measurementSystem: 'metric',
    labelConvention: 'Health Canada (Serving-based % DV)',
    defaultCuisine: 'custom',
    foodExamples: ['Steel-cut oats', 'Whole grains & lentils', 'Local berries', 'Fish & yogurt'],
  },
  AU: {
    currencyCode: 'AUD',
    measurementSystem: 'metric',
    labelConvention: 'FSANZ (Per Serving & Per 100 g)',
    defaultCuisine: 'custom',
    foodExamples: ['Whole-grain cereals', 'Legumes & salads', 'Grilled fish', 'Fresh orchard fruit'],
  },
  DE: {
    currencyCode: 'EUR',
    measurementSystem: 'metric',
    labelConvention: 'EU 1169/2011 (Per 100 g/ml)',
    defaultCuisine: 'custom',
    foodExamples: ['Whole-grain rye bread', 'Legumes & root vegetables', 'Quark & yogurt', 'Seasonal fruit'],
  },
  FR: {
    currencyCode: 'EUR',
    measurementSystem: 'metric',
    labelConvention: 'EU 1169/2011 & Nutri-Score Context',
    defaultCuisine: 'custom',
    foodExamples: ['Whole-grain bread', 'Lentils & green beans', 'Plain yogurt', 'Olive oil & herbs'],
  },
  KR: {
    currencyCode: 'KRW',
    measurementSystem: 'metric',
    labelConvention: 'MFDS Korea (Per Serving & Per 100 g)',
    defaultCuisine: 'custom',
    foodExamples: ['Steamed rice & barley', 'Tofu & fermented kimchi', 'Seaweed soup', 'Fish & greens'],
  },
  BR: {
    currencyCode: 'BRL',
    measurementSystem: 'metric',
    labelConvention: 'ANVISA (Per 100 g & Per Portion)',
    defaultCuisine: 'custom',
    foodExamples: ['Rice & black beans', 'Cassava & root vegetables', 'Tropical fruits', 'Eggs & fish'],
  },
  MX: {
    currencyCode: 'MXN',
    measurementSystem: 'metric',
    labelConvention: 'NOM-051 (Per 100 g & Front Warnings)',
    defaultCuisine: 'custom',
    foodExamples: ['Corn tortillas', 'Black & pinto beans', 'Avocado & tomatoes', 'Fresh citrus'],
  },
  NG: {
    currencyCode: 'NGN',
    measurementSystem: 'metric',
    labelConvention: 'NAFDAC Nutrition Labelling',
    defaultCuisine: 'custom',
    foodExamples: ['Millet & sorghum grains', 'Black-eyed peas & beans', 'Leafy greens', 'Fish & groundnuts'],
  },
  KE: {
    currencyCode: 'KES',
    measurementSystem: 'metric',
    labelConvention: 'KEBS Nutrition Labelling',
    defaultCuisine: 'custom',
    foodExamples: ['Maize & millet porridge', 'Beans & sukuma wiki', 'Avocado & fruit', 'Milk & eggs'],
  },
  AE: {
    currencyCode: 'AED',
    measurementSystem: 'metric',
    labelConvention: 'GCC GSO Nutrition Facts',
    defaultCuisine: 'custom',
    foodExamples: ['Whole flatbreads', 'Chickpeas & lentils', 'Dates & yogurt', 'Grilled fish & salads'],
  },
  SG: {
    currencyCode: 'SGD',
    measurementSystem: 'metric',
    labelConvention: 'SFA Nutrition Information Panel',
    defaultCuisine: 'mixed',
    foodExamples: ['Brown rice & tofu', 'Fish & leafy greens', 'Dosa & lentil soups', 'Fresh tropical fruit'],
  },
  ZA: {
    currencyCode: 'ZAR',
    measurementSystem: 'metric',
    labelConvention: 'SA R146 Nutrition Labelling',
    defaultCuisine: 'custom',
    foodExamples: ['Sorghum & maize', 'Sugar beans & lentils', 'Spinach & vegetables', 'Eggs & yogurt'],
  },
}

const EURO_COUNTRIES = new Set([
  'AT', 'BE', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES', 'HR',
])

const COUNTRY_CURRENCIES = {
  AE: 'AED', AF: 'AFN', AL: 'ALL', AM: 'AMD', AO: 'AOA', AR: 'ARS', AU: 'AUD',
  AZ: 'AZN', BA: 'BAM', BB: 'BBD', BD: 'BDT', BG: 'BGN', BH: 'BHD', BI: 'BIF',
  BN: 'BND', BO: 'BOB', BR: 'BRL', BS: 'BSD', BT: 'BTN', BW: 'BWP', BY: 'BYN',
  BZ: 'BZD', CA: 'CAD', CD: 'CDF', CH: 'CHF', CL: 'CLP', CN: 'CNY', CO: 'COP',
  CR: 'CRC', CU: 'CUP', CV: 'CVE', CZ: 'CZK', DJ: 'DJF', DK: 'DKK', DO: 'DOP',
  DZ: 'DZD', EG: 'EGP', ET: 'ETB', FJ: 'FJD', GB: 'GBP', GE: 'GEL', GH: 'GHS',
  GM: 'GMD', GN: 'GNF', GT: 'GTQ', GY: 'GYD', HK: 'HKD', HN: 'HNL', HT: 'HTG',
  HU: 'HUF', ID: 'IDR', IL: 'ILS', IN: 'INR', IQ: 'IQD', IR: 'IRR', IS: 'ISK',
  JM: 'JMD', JO: 'JOD', JP: 'JPY', KE: 'KES', KG: 'KGS', KH: 'KHR', KR: 'KRW',
  KW: 'KWD', KZ: 'KZT', LA: 'LAK', LB: 'LBP', LK: 'LKR', LR: 'LRD', LS: 'LSL',
  LY: 'LYD', MA: 'MAD', MD: 'MDL', MG: 'MGA', MK: 'MKD', MM: 'MMK', MN: 'MNT',
  MR: 'MRU', MU: 'MUR', MV: 'MVR', MW: 'MWK', MX: 'MXN', MY: 'MYR', MZ: 'MZN',
  NA: 'NAD', NG: 'NGN', NI: 'NIO', NO: 'NOK', NP: 'NPR', NZ: 'NZD', OM: 'OMR',
  PA: 'PAB', PE: 'PEN', PG: 'PGK', PH: 'PHP', PK: 'PKR', PL: 'PLN', PY: 'PYG',
  QA: 'QAR', RO: 'RON', RS: 'RSD', RU: 'RUB', RW: 'RWF', SA: 'SAR', SB: 'SBD',
  SC: 'SCR', SD: 'SDG', SE: 'SEK', SG: 'SGD', SL: 'SLL', SN: 'XOF', SO: 'SOS',
  SR: 'SRD', SS: 'SSP', SV: 'USD', SY: 'SYP', SZ: 'SZL', TH: 'THB', TJ: 'TJS',
  TM: 'TMT', TN: 'TND', TO: 'TOP', TR: 'TRY', TT: 'TTD', TW: 'TWD', TZ: 'TZS',
  UA: 'UAH', UG: 'UGX', US: 'USD', UY: 'UYU', UZ: 'UZS', VE: 'VES', VN: 'VND',
  VU: 'VUV', WS: 'WST', YE: 'YER', ZA: 'ZAR', ZM: 'ZMW', ZW: 'ZWL',
}

const IMPERIAL_DEFAULT_COUNTRIES = new Set(['US', 'LR', 'MM'])

const ALL_ISO_CODES = [
  'AF', 'AL', 'DZ', 'AD', 'AO', 'AG', 'AR', 'AM', 'AU', 'AT', 'AZ', 'BS', 'BH', 'BD', 'BB',
  'BY', 'BE', 'BZ', 'BJ', 'BT', 'BO', 'BA', 'BW', 'BR', 'BN', 'BG', 'BF', 'BI', 'CV', 'KH',
  'CM', 'CA', 'CF', 'TD', 'CL', 'CN', 'CO', 'KM', 'CG', 'CD', 'CR', 'CI', 'HR', 'CU', 'CY',
  'CZ', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG', 'SV', 'GQ', 'ER', 'EE', 'SZ', 'ET', 'FJ', 'FI',
  'FR', 'GA', 'GM', 'GE', 'DE', 'GH', 'GR', 'GD', 'GT', 'GN', 'GW', 'GY', 'HT', 'HN', 'HK',
  'HU', 'IS', 'IN', 'ID', 'IR', 'IQ', 'IE', 'IL', 'IT', 'JM', 'JP', 'JO', 'KZ', 'KE', 'KI',
  'KW', 'KG', 'LA', 'LV', 'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU', 'MG', 'MW', 'MY', 'MV',
  'ML', 'MT', 'MH', 'MR', 'MU', 'MX', 'FM', 'MD', 'MC', 'MN', 'ME', 'MA', 'MZ', 'MM', 'NA',
  'NR', 'NP', 'NL', 'NZ', 'NI', 'NE', 'NG', 'MK', 'NO', 'OM', 'PK', 'PW', 'PS', 'PA', 'PG',
  'PY', 'PE', 'PH', 'PL', 'PT', 'QA', 'RO', 'RU', 'RW', 'KN', 'LC', 'VC', 'WS', 'SM', 'ST',
  'SA', 'SN', 'RS', 'SC', 'SL', 'SG', 'SK', 'SI', 'SB', 'SO', 'ZA', 'KR', 'SS', 'ES', 'LK',
  'SD', 'SR', 'SE', 'CH', 'SY', 'TW', 'TJ', 'TZ', 'TH', 'TL', 'TG', 'TO', 'TT', 'TN', 'TR',
  'TM', 'TV', 'UG', 'UA', 'AE', 'GB', 'US', 'UY', 'UZ', 'VU', 'VA', 'VE', 'VN', 'YE', 'ZM', 'ZW',
]

function resolveCountryName(code) {
  try {
    const display = new Intl.DisplayNames(['en'], { type: 'region' })
    return display.of(code) || code
  } catch {
    return code
  }
}

export const WORLD_COUNTRIES = ALL_ISO_CODES.map((code) => {
  const custom = COUNTRY_CUSTOM_META[code] || {}
  const currencyCode =
    custom.currencyCode ||
    (EURO_COUNTRIES.has(code) ? 'EUR' : COUNTRY_CURRENCIES[code] || 'USD')
  const affinity = resolveCountryCuisineAffinity(code)
  const derivedCuisine =
    custom.defaultCuisine && custom.defaultCuisine !== 'custom'
      ? custom.defaultCuisine
      : affinity.primaryCuisines[0] || 'mixed'

  return {
    code,
    name: resolveCountryName(code),
    flag: countryCodeToFlag(code),
    currencyCode,
    measurementSystem:
      custom.measurementSystem ||
      (IMPERIAL_DEFAULT_COUNTRIES.has(code) ? 'imperial' : 'metric'),
    labelConvention:
      custom.labelConvention ||
      (EURO_COUNTRIES.has(code)
        ? 'EU 1169/2011 (Per 100 g/ml)'
        : 'Global Standard (Per 100 g/ml & Per Serving)'),
    defaultCuisine: derivedCuisine,
    defaultPrimaryCuisines: affinity.primaryCuisines,
    unM49Region: affinity.unM49Region,
    foodExamples: custom.foodExamples || [
      'Whole grains & local staples',
      'Beans, lentils or local proteins',
      'Seasonal vegetables',
      'Fresh regional fruits',
    ],
  }
}).sort((a, b) => a.name.localeCompare(b.name))

export function getCountryByCode(code) {
  if (!code) return null
  return (
    WORLD_COUNTRIES.find(
      (c) => c.code.toUpperCase() === String(code).toUpperCase(),
    ) || null
  )
}
