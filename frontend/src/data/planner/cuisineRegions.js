/**
 * Layered Global Country & UN M49 Sub-region -> Cuisine Affinity Mapping.
 * Source taxonomy for Layer 2 sub-regions: United Nations Statistics Division M49
 * ("Standard Country or Area Codes for Statistical Use").
 *
 * Layer 1 (`explicit`): Well-founded country profiles (including sub-national rules where verified).
 * Layer 2 (`regional`): UN M49 sub-regional profiles covering every ISO 3166-1 alpha-2 country.
 * Layer 3 (`fallback`): Neutral international fallback ONLY when countryCode is empty or unrecognized.
 *
 * Note: Used strictly as a soft cultural relevance signal. Never overrides allergies, intolerances,
 * religious rules, diet types, safety caps, or user-chosen cuisine preferences.
 */

export const GLOBAL_CUISINE_KEYS = Object.freeze([
  'indian',
  'asian',
  'mediterranean',
  'american',
  'european',
  'latin_american',
  'middle_eastern',
  'african',
])

export const COUNTRY_CUISINE_AFFINITY = Object.freeze({
  // === Southern Asia ===
  IN: {
    label: 'India',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['indian'],
    secondaryCuisines: ['asian', 'mediterranean', 'international'],
    regionMap: [
      {
        match: /\b(karnataka|tamil|kerala|andhra|telangana|chennai|bengaluru|bangalore|kochi|hyderabad|south)\b/i,
        preferredSubCuisines: ['south', 'south_indian', 'coastal_indian'],
        cuisineLabelKey: 'south_indian',
      },
      {
        match: /\b(delhi|punjab|haryana|uttar pradesh|rajasthan|bihar|himachal|chandigarh|jaipur|lucknow|north)\b/i,
        preferredSubCuisines: ['north', 'north_indian'],
        cuisineLabelKey: 'north_indian',
      },
      {
        match: /\b(maharashtra|gujarat|goa|west bengal|odisha|assam|mumbai|pune|kolkata|ahmedabad|east|west)\b/i,
        preferredSubCuisines: ['west', 'east', 'coastal_indian', 'indian'],
        cuisineLabelKey: 'indian',
      },
    ],
  },
  PK: {
    label: 'Pakistan',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['indian', 'middle_eastern'],
    secondaryCuisines: ['asian', 'mediterranean'],
  },
  BD: {
    label: 'Bangladesh',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['indian', 'asian'],
    secondaryCuisines: ['middle_eastern'],
  },
  LK: {
    label: 'Sri Lanka',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['indian', 'asian'],
    secondaryCuisines: ['international'],
  },
  NP: {
    label: 'Nepal',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['indian', 'asian'],
    secondaryCuisines: ['international'],
  },
  IR: {
    label: 'Iran',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['asian'],
  },
  AF: {
    label: 'Afghanistan',
    unM49Region: 'Southern Asia',
    primaryCuisines: ['middle_eastern', 'indian'],
    secondaryCuisines: ['asian'],
  },

  // === Eastern & South-eastern Asia ===
  JP: {
    label: 'Japan',
    unM49Region: 'Eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['mediterranean', 'american'],
    preferredSubCuisines: ['east_asian', 'japanese'],
  },
  KR: {
    label: 'South Korea',
    unM49Region: 'Eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['american', 'mediterranean'],
    preferredSubCuisines: ['east_asian', 'korean'],
  },
  CN: {
    label: 'China',
    unM49Region: 'Eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['mediterranean', 'american'],
    preferredSubCuisines: ['east_asian', 'chinese'],
  },
  TW: {
    label: 'Taiwan',
    unM49Region: 'Eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['american', 'mediterranean'],
    preferredSubCuisines: ['east_asian'],
  },
  SG: {
    label: 'Singapore',
    unM49Region: 'South-eastern Asia',
    primaryCuisines: ['asian', 'indian'],
    secondaryCuisines: ['american', 'mediterranean'],
    preferredSubCuisines: ['southeast_asian', 'south'],
  },
  TH: {
    label: 'Thailand',
    unM49Region: 'South-eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['mediterranean', 'latin_american'],
    preferredSubCuisines: ['southeast_asian', 'thai'],
  },
  ID: {
    label: 'Indonesia',
    unM49Region: 'South-eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['middle_eastern', 'indian'],
    preferredSubCuisines: ['southeast_asian', 'indonesian'],
  },
  VN: {
    label: 'Vietnam',
    unM49Region: 'South-eastern Asia',
    primaryCuisines: ['asian'],
    secondaryCuisines: ['european', 'mediterranean'],
    preferredSubCuisines: ['southeast_asian', 'vietnamese'],
  },
  PH: {
    label: 'Philippines',
    unM49Region: 'South-eastern Asia',
    primaryCuisines: ['asian', 'latin_american'],
    secondaryCuisines: ['american'],
    preferredSubCuisines: ['southeast_asian', 'filipino'],
  },
  MY: {
    label: 'Malaysia',
    unM49Region: 'South-eastern Asia',
    primaryCuisines: ['asian', 'indian'],
    secondaryCuisines: ['middle_eastern'],
    preferredSubCuisines: ['southeast_asian'],
  },

  // === Western Asia / Middle East ===
  AE: {
    label: 'United Arab Emirates',
    unM49Region: 'Western Asia',
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['indian', 'asian'],
  },
  LB: {
    label: 'Lebanon',
    unM49Region: 'Western Asia',
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['european'],
  },
  TR: {
    label: 'Turkey',
    unM49Region: 'Western Asia',
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['european'],
  },
  SA: {
    label: 'Saudi Arabia',
    unM49Region: 'Western Asia',
    primaryCuisines: ['middle_eastern'],
    secondaryCuisines: ['mediterranean', 'indian'],
  },
  JO: {
    label: 'Jordan',
    unM49Region: 'Western Asia',
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['european'],
  },
  IL: {
    label: 'Israel',
    unM49Region: 'Western Asia',
    primaryCuisines: ['mediterranean', 'middle_eastern'],
    secondaryCuisines: ['european'],
  },

  // === Africa ===
  NG: {
    label: 'Nigeria',
    unM49Region: 'Western Africa',
    primaryCuisines: ['african'],
    secondaryCuisines: ['latin_american', 'middle_eastern'],
    preferredSubCuisines: ['west_african', 'african'],
  },
  GH: {
    label: 'Ghana',
    unM49Region: 'Western Africa',
    primaryCuisines: ['african'],
    secondaryCuisines: ['latin_american', 'mediterranean'],
    preferredSubCuisines: ['west_african', 'african'],
  },
  SN: {
    label: 'Senegal',
    unM49Region: 'Western Africa',
    primaryCuisines: ['african'],
    secondaryCuisines: ['mediterranean', 'european'],
    preferredSubCuisines: ['west_african', 'african'],
  },
  KE: {
    label: 'Kenya',
    unM49Region: 'Eastern Africa',
    primaryCuisines: ['african'],
    secondaryCuisines: ['indian', 'middle_eastern'],
    preferredSubCuisines: ['east_african', 'african'],
  },
  ET: {
    label: 'Ethiopia',
    unM49Region: 'Eastern Africa',
    primaryCuisines: ['african', 'middle_eastern'],
    secondaryCuisines: ['mediterranean'],
    preferredSubCuisines: ['east_african', 'african'],
  },
  TZ: {
    label: 'Tanzania',
    unM49Region: 'Eastern Africa',
    primaryCuisines: ['african'],
    secondaryCuisines: ['indian', 'middle_eastern'],
    preferredSubCuisines: ['east_african', 'african'],
  },
  ZA: {
    label: 'South Africa',
    unM49Region: 'Southern Africa',
    primaryCuisines: ['african', 'european'],
    secondaryCuisines: ['mediterranean', 'american'],
    preferredSubCuisines: ['southern_african', 'african'],
  },
  MA: {
    label: 'Morocco',
    unM49Region: 'Northern Africa',
    primaryCuisines: ['african', 'mediterranean'],
    secondaryCuisines: ['middle_eastern'],
    preferredSubCuisines: ['north_african', 'african'],
  },
  EG: {
    label: 'Egypt',
    unM49Region: 'Northern Africa',
    primaryCuisines: ['middle_eastern', 'mediterranean', 'african'],
    secondaryCuisines: ['european'],
    preferredSubCuisines: ['north_african', 'african'],
  },

  // === Americas ===
  US: {
    label: 'United States',
    unM49Region: 'Northern America',
    primaryCuisines: ['american', 'latin_american'],
    secondaryCuisines: ['mediterranean', 'european', 'asian'],
    regionMap: [
      {
        match: /\b(california|texas|arizona|new mexico|florida|southwest)\b/i,
        preferredSubCuisines: ['north_america', 'latin_american', 'mexican'],
      },
      {
        match: /\b(new york|massachusetts|northeast|new england|chicago|illinois)\b/i,
        preferredSubCuisines: ['north_america', 'mediterranean', 'european'],
      },
    ],
  },
  CA: {
    label: 'Canada',
    unM49Region: 'Northern America',
    primaryCuisines: ['american', 'european'],
    secondaryCuisines: ['mediterranean', 'asian'],
  },
  MX: {
    label: 'Mexico',
    unM49Region: 'Central America',
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['american', 'mediterranean'],
    preferredSubCuisines: ['mexican', 'latin_american'],
  },
  BR: {
    label: 'Brazil',
    unM49Region: 'South America',
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['mediterranean', 'african'],
    preferredSubCuisines: ['brazilian', 'south_american'],
  },
  AR: {
    label: 'Argentina',
    unM49Region: 'South America',
    primaryCuisines: ['latin_american', 'mediterranean'],
    secondaryCuisines: ['european'],
  },
  CO: {
    label: 'Colombia',
    unM49Region: 'South America',
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
  PE: {
    label: 'Peru',
    unM49Region: 'South America',
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['asian', 'mediterranean'],
  },
  CL: {
    label: 'Chile',
    unM49Region: 'South America',
    primaryCuisines: ['latin_american', 'mediterranean'],
    secondaryCuisines: ['european'],
  },

  // === Europe ===
  GB: {
    label: 'United Kingdom',
    unM49Region: 'Northern Europe',
    primaryCuisines: ['european', 'american'],
    secondaryCuisines: ['mediterranean', 'indian'],
    preferredSubCuisines: ['british', 'northern_european'],
  },
  IE: {
    label: 'Ireland',
    unM49Region: 'Northern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
  SE: {
    label: 'Sweden',
    unM49Region: 'Northern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'american'],
    preferredSubCuisines: ['nordic'],
  },
  NO: {
    label: 'Norway',
    unM49Region: 'Northern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'american'],
    preferredSubCuisines: ['nordic'],
  },
  DK: {
    label: 'Denmark',
    unM49Region: 'Northern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'american'],
    preferredSubCuisines: ['nordic'],
  },
  FI: {
    label: 'Finland',
    unM49Region: 'Northern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean'],
    preferredSubCuisines: ['nordic'],
  },
  FR: {
    label: 'France',
    unM49Region: 'Western Europe',
    primaryCuisines: ['european', 'mediterranean'],
    secondaryCuisines: ['american', 'african'],
    preferredSubCuisines: ['french', 'western_european'],
  },
  DE: {
    label: 'Germany',
    unM49Region: 'Western Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'middle_eastern'],
    preferredSubCuisines: ['central_european', 'western_european'],
  },
  NL: {
    label: 'Netherlands',
    unM49Region: 'Western Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'asian'],
  },
  CH: {
    label: 'Switzerland',
    unM49Region: 'Western Europe',
    primaryCuisines: ['european', 'mediterranean'],
    secondaryCuisines: ['american'],
  },
  IT: {
    label: 'Italy',
    unM49Region: 'Southern Europe',
    primaryCuisines: ['mediterranean', 'european'],
    secondaryCuisines: ['middle_eastern'],
    preferredSubCuisines: ['italian', 'mediterranean'],
  },
  ES: {
    label: 'Spain',
    unM49Region: 'Southern Europe',
    primaryCuisines: ['mediterranean', 'european'],
    secondaryCuisines: ['latin_american'],
    preferredSubCuisines: ['spanish', 'mediterranean'],
  },
  GR: {
    label: 'Greece',
    unM49Region: 'Southern Europe',
    primaryCuisines: ['mediterranean'],
    secondaryCuisines: ['middle_eastern', 'european'],
    preferredSubCuisines: ['greek', 'mediterranean'],
  },
  PT: {
    label: 'Portugal',
    unM49Region: 'Southern Europe',
    primaryCuisines: ['mediterranean', 'european'],
    secondaryCuisines: ['latin_american'],
  },
  PL: {
    label: 'Poland',
    unM49Region: 'Eastern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'american'],
  },
  UA: {
    label: 'Ukraine',
    unM49Region: 'Eastern Europe',
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean'],
  },

  // === Oceania ===
  AU: {
    label: 'Australia',
    unM49Region: 'Australia and New Zealand',
    primaryCuisines: ['american', 'european', 'mediterranean'],
    secondaryCuisines: ['asian'],
    preferredSubCuisines: ['australian', 'oceanian'],
  },
  NZ: {
    label: 'New Zealand',
    unM49Region: 'Australia and New Zealand',
    primaryCuisines: ['american', 'european', 'asian'],
    secondaryCuisines: ['mediterranean'],
    preferredSubCuisines: ['oceanian'],
  },
  FJ: {
    label: 'Fiji',
    unM49Region: 'Melanesia',
    primaryCuisines: ['asian', 'indian'],
    secondaryCuisines: ['latin_american', 'american'],
  },
})

/**
 * Layer 2 — UN M49 Sub-region profiles (source: UN Statistics Division M49 standard).
 */
export const UN_M49_REGION_PROFILES = Object.freeze({
  'Northern Africa': {
    primaryCuisines: ['african', 'middle_eastern', 'mediterranean'],
    secondaryCuisines: ['european'],
  },
  'Western Africa': {
    primaryCuisines: ['african'],
    secondaryCuisines: ['latin_american', 'middle_eastern'],
  },
  'Eastern Africa': {
    primaryCuisines: ['african'],
    secondaryCuisines: ['middle_eastern', 'indian'],
  },
  'Middle Africa': {
    primaryCuisines: ['african'],
    secondaryCuisines: ['latin_american', 'european'],
  },
  'Southern Africa': {
    primaryCuisines: ['african', 'european'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
  'Northern America': {
    primaryCuisines: ['american', 'european'],
    secondaryCuisines: ['latin_american', 'mediterranean'],
  },
  'Central America': {
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
  Caribbean: {
    primaryCuisines: ['latin_american', 'african'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
  'South America': {
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['mediterranean', 'european'],
  },
  'Central Asia': {
    primaryCuisines: ['middle_eastern', 'asian'],
    secondaryCuisines: ['european'],
  },
  'Eastern Asia': {
    primaryCuisines: ['asian'],
    secondaryCuisines: ['mediterranean', 'american'],
  },
  'South-eastern Asia': {
    primaryCuisines: ['asian'],
    secondaryCuisines: ['mediterranean', 'latin_american'],
  },
  'Southern Asia': {
    primaryCuisines: ['indian'],
    secondaryCuisines: ['asian', 'middle_eastern'],
  },
  'Western Asia': {
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['european'],
  },
  'Eastern Europe': {
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'middle_eastern'],
  },
  'Northern Europe': {
    primaryCuisines: ['european'],
    secondaryCuisines: ['mediterranean', 'american'],
  },
  'Southern Europe': {
    primaryCuisines: ['mediterranean', 'european'],
    secondaryCuisines: ['middle_eastern'],
  },
  'Western Europe': {
    primaryCuisines: ['european', 'mediterranean'],
    secondaryCuisines: ['american'],
  },
  'Australia and New Zealand': {
    primaryCuisines: ['american', 'european', 'mediterranean'],
    secondaryCuisines: ['asian'],
  },
  Melanesia: {
    primaryCuisines: ['asian', 'latin_american'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
  Micronesia: {
    primaryCuisines: ['asian', 'american'],
    secondaryCuisines: ['latin_american'],
  },
  Polynesia: {
    primaryCuisines: ['asian', 'latin_american'],
    secondaryCuisines: ['american', 'mediterranean'],
  },
})

/**
 * Complete ISO 3166-1 alpha-2 -> UN M49 Sub-region index covering all 196 countries in WORLD_COUNTRIES.
 */
export const COUNTRY_UN_M49_REGION = Object.freeze({
  // Northern Africa (6)
  DZ: 'Northern Africa', EG: 'Northern Africa', LY: 'Northern Africa', MA: 'Northern Africa',
  SD: 'Northern Africa', TN: 'Northern Africa',
  // Western Africa (16)
  BJ: 'Western Africa', BF: 'Western Africa', CV: 'Western Africa', CI: 'Western Africa',
  GM: 'Western Africa', GH: 'Western Africa', GN: 'Western Africa', GW: 'Western Africa',
  LR: 'Western Africa', ML: 'Western Africa', MR: 'Western Africa', NE: 'Western Africa',
  NG: 'Western Africa', SN: 'Western Africa', SL: 'Western Africa', TG: 'Western Africa',
  // Eastern Africa (18)
  BI: 'Eastern Africa', KM: 'Eastern Africa', DJ: 'Eastern Africa', ER: 'Eastern Africa',
  ET: 'Eastern Africa', KE: 'Eastern Africa', MG: 'Eastern Africa', MW: 'Eastern Africa',
  MU: 'Eastern Africa', MZ: 'Eastern Africa', RW: 'Eastern Africa', SC: 'Eastern Africa',
  SO: 'Eastern Africa', SS: 'Eastern Africa', TZ: 'Eastern Africa', UG: 'Eastern Africa',
  ZM: 'Eastern Africa', ZW: 'Eastern Africa',
  // Middle Africa (9)
  AO: 'Middle Africa', CM: 'Middle Africa', CF: 'Middle Africa', TD: 'Middle Africa',
  CG: 'Middle Africa', CD: 'Middle Africa', GQ: 'Middle Africa', GA: 'Middle Africa',
  ST: 'Middle Africa',
  // Southern Africa (5)
  BW: 'Southern Africa', SZ: 'Southern Africa', LS: 'Southern Africa', NA: 'Southern Africa',
  ZA: 'Southern Africa',
  // Northern America (2)
  CA: 'Northern America', US: 'Northern America',
  // Central America (8)
  BZ: 'Central America', CR: 'Central America', SV: 'Central America', GT: 'Central America',
  HN: 'Central America', MX: 'Central America', NI: 'Central America', PA: 'Central America',
  // Caribbean (13)
  AG: 'Caribbean', BS: 'Caribbean', BB: 'Caribbean', CU: 'Caribbean', DM: 'Caribbean',
  DO: 'Caribbean', GD: 'Caribbean', HT: 'Caribbean', JM: 'Caribbean', KN: 'Caribbean',
  LC: 'Caribbean', VC: 'Caribbean', TT: 'Caribbean',
  // South America (12)
  AR: 'South America', BO: 'South America', BR: 'South America', CL: 'South America',
  CO: 'South America', EC: 'South America', GY: 'South America', PY: 'South America',
  PE: 'South America', SR: 'South America', UY: 'South America', VE: 'South America',
  // Central Asia (5)
  KZ: 'Central Asia', KG: 'Central Asia', TJ: 'Central Asia', TM: 'Central Asia', UZ: 'Central Asia',
  // Eastern Asia (6)
  CN: 'Eastern Asia', HK: 'Eastern Asia', JP: 'Eastern Asia', KR: 'Eastern Asia',
  MN: 'Eastern Asia', TW: 'Eastern Asia',
  // South-eastern Asia (11)
  BN: 'South-eastern Asia', KH: 'South-eastern Asia', ID: 'South-eastern Asia', LA: 'South-eastern Asia',
  MY: 'South-eastern Asia', MM: 'South-eastern Asia', PH: 'South-eastern Asia', SG: 'South-eastern Asia',
  TH: 'South-eastern Asia', TL: 'South-eastern Asia', VN: 'South-eastern Asia',
  // Southern Asia (9)
  AF: 'Southern Asia', BD: 'Southern Asia', BT: 'Southern Asia', IN: 'Southern Asia',
  IR: 'Southern Asia', MV: 'Southern Asia', NP: 'Southern Asia', PK: 'Southern Asia',
  LK: 'Southern Asia',
  // Western Asia (18)
  AM: 'Western Asia', AZ: 'Western Asia', BH: 'Western Asia', CY: 'Western Asia',
  GE: 'Western Asia', IQ: 'Western Asia', IL: 'Western Asia', JO: 'Western Asia',
  KW: 'Western Asia', LB: 'Western Asia', OM: 'Western Asia', PS: 'Western Asia',
  QA: 'Western Asia', SA: 'Western Asia', SY: 'Western Asia', TR: 'Western Asia',
  AE: 'Western Asia', YE: 'Western Asia',
  // Eastern Europe (10)
  BY: 'Eastern Europe', BG: 'Eastern Europe', CZ: 'Eastern Europe', HU: 'Eastern Europe',
  MD: 'Eastern Europe', PL: 'Eastern Europe', RO: 'Eastern Europe', RU: 'Eastern Europe',
  SK: 'Eastern Europe', UA: 'Eastern Europe',
  // Northern Europe (10)
  DK: 'Northern Europe', EE: 'Northern Europe', FI: 'Northern Europe', IS: 'Northern Europe',
  IE: 'Northern Europe', LV: 'Northern Europe', LT: 'Northern Europe', NO: 'Northern Europe',
  SE: 'Northern Europe', GB: 'Northern Europe',
  // Southern Europe (15)
  AL: 'Southern Europe', AD: 'Southern Europe', BA: 'Southern Europe', HR: 'Southern Europe',
  GR: 'Southern Europe', VA: 'Southern Europe', IT: 'Southern Europe', MT: 'Southern Europe',
  ME: 'Southern Europe', MK: 'Southern Europe', PT: 'Southern Europe', RS: 'Southern Europe',
  SM: 'Southern Europe', SI: 'Southern Europe', ES: 'Southern Europe',
  // Western Europe (9)
  AT: 'Western Europe', BE: 'Western Europe', FR: 'Western Europe', DE: 'Western Europe',
  LI: 'Western Europe', LU: 'Western Europe', MC: 'Western Europe', NL: 'Western Europe',
  CH: 'Western Europe',
  // Australia and New Zealand (2)
  AU: 'Australia and New Zealand', NZ: 'Australia and New Zealand',
  // Melanesia (4)
  FJ: 'Melanesia', PG: 'Melanesia', SB: 'Melanesia', VU: 'Melanesia',
  // Micronesia (5)
  KI: 'Micronesia', MH: 'Micronesia', FM: 'Micronesia', NR: 'Micronesia', PW: 'Micronesia',
  // Polynesia (3)
  WS: 'Polynesia', TO: 'Polynesia', TV: 'Polynesia',
})

export const DEFAULT_NEUTRAL_AFFINITY = Object.freeze({
  primaryCuisines: ['mediterranean', 'american', 'asian'],
  secondaryCuisines: ['latin_american', 'european', 'middle_eastern', 'african', 'indian'],
  isFallback: true,
})

function buildCuisineWeights(primaryCuisines = [], secondaryCuisines = []) {
  const weights = {}
  primaryCuisines.forEach((c, idx) => {
    weights[c] = Math.max(0.75, 1.0 - idx * 0.1)
  })
  secondaryCuisines.forEach((c, idx) => {
    if (weights[c] === undefined) {
      weights[c] = Math.max(0.3, 0.55 - idx * 0.08)
    }
  })
  return weights
}

/**
 * Explainable 3-layer resolver:
 * 1) Explicit country (+ sub-national refinement if available)
 * 2) UN M49 sub-regional profile (covers all 196 countries)
 * 3) Neutral broad fallback only when countryCode is empty or unrecognized
 */
export function getCountryCuisineAffinity(countryCode = '', stateRegion = '') {
  const code = String(countryCode || '').trim().toUpperCase()
  const explicit = COUNTRY_CUISINE_AFFINITY[code]
  const unM49Region = COUNTRY_UN_M49_REGION[code] || explicit?.unM49Region || null

  if (explicit) {
    let preferredSubCuisines = [...(explicit.preferredSubCuisines || [])]
    let matchedRegionLabel = ''
    if (stateRegion && Array.isArray(explicit.regionMap)) {
      const regionStr = String(stateRegion).trim()
      for (const rule of explicit.regionMap) {
        if (rule.match.test(regionStr)) {
          preferredSubCuisines = Array.from(
            new Set([...rule.preferredSubCuisines, ...preferredSubCuisines]),
          )
          matchedRegionLabel = regionStr
          break
        }
      }
    }

    const weights = buildCuisineWeights(explicit.primaryCuisines, explicit.secondaryCuisines)
    const internationalCuisines = GLOBAL_CUISINE_KEYS.filter(
      (c) => !explicit.primaryCuisines.includes(c),
    )

    return {
      countryCode: code,
      layer: 'explicit',
      unM49Region,
      primaryCuisines: explicit.primaryCuisines,
      secondaryCuisines: explicit.secondaryCuisines,
      internationalCuisines,
      weights,
      preferredSubCuisines,
      isCountrySupported: true,
      isFallback: false,
      reason: matchedRegionLabel
        ? `Explicit profile for ${explicit.label || code} (${matchedRegionLabel}): prioritizes ${explicit.primaryCuisines.join(', ')} with regional sub-cuisines ${preferredSubCuisines.join(', ')}.`
        : `Explicit profile for ${explicit.label || code}: prioritizes ${explicit.primaryCuisines.join(', ')} traditions.`,
    }
  }

  const regionalProfile = unM49Region ? UN_M49_REGION_PROFILES[unM49Region] : null
  if (regionalProfile) {
    const weights = buildCuisineWeights(
      regionalProfile.primaryCuisines,
      regionalProfile.secondaryCuisines,
    )
    const internationalCuisines = GLOBAL_CUISINE_KEYS.filter(
      (c) => !regionalProfile.primaryCuisines.includes(c),
    )

    return {
      countryCode: code,
      layer: 'regional',
      unM49Region,
      primaryCuisines: regionalProfile.primaryCuisines,
      secondaryCuisines: regionalProfile.secondaryCuisines,
      internationalCuisines,
      weights,
      preferredSubCuisines: [],
      isCountrySupported: true,
      isFallback: false,
      reason: `UN M49 regional profile for ${code} (${unM49Region}): prioritizes ${regionalProfile.primaryCuisines.join(', ')} traditions.`,
    }
  }

  return {
    countryCode: code,
    layer: 'fallback',
    unM49Region: null,
    primaryCuisines: DEFAULT_NEUTRAL_AFFINITY.primaryCuisines,
    secondaryCuisines: DEFAULT_NEUTRAL_AFFINITY.secondaryCuisines,
    internationalCuisines: [...GLOBAL_CUISINE_KEYS],
    weights: buildCuisineWeights(
      DEFAULT_NEUTRAL_AFFINITY.primaryCuisines,
      DEFAULT_NEUTRAL_AFFINITY.secondaryCuisines,
    ),
    preferredSubCuisines: [],
    isCountrySupported: false,
    isFallback: true,
    reason: code
      ? `No explicit or UN M49 region found for "${code}"; using balanced international fallback.`
      : 'Country not yet selected; using balanced international mix.',
  }
}

/**
 * Backward-compatible alias preserved for existing engine & test imports.
 */
export function resolveCountryCuisineAffinity(countryCode = '', stateRegion = '') {
  return getCountryCuisineAffinity(countryCode, stateRegion)
}
