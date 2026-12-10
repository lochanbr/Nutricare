/**
 * Country & state/region -> cuisine affinity mapping.
 * Used as a soft preference signal in the planning engine (never restricts users
 * from choosing international dishes, and falls back to neutral international mix).
 */

export const COUNTRY_CUISINE_AFFINITY = Object.freeze({
  IN: {
    primaryCuisines: ['indian'],
    secondaryCuisines: ['south_indian', 'north_indian', 'east_west_indian', 'international'],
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
  JP: {
    primaryCuisines: ['asian', 'japanese'],
    secondaryCuisines: ['international', 'mediterranean'],
  },
  KR: {
    primaryCuisines: ['asian'],
    secondaryCuisines: ['japanese', 'international'],
  },
  SG: {
    primaryCuisines: ['asian', 'indian'],
    secondaryCuisines: ['international'],
  },
  US: {
    primaryCuisines: ['american', 'international'],
    secondaryCuisines: ['mediterranean', 'latin_american', 'asian'],
  },
  CA: {
    primaryCuisines: ['american', 'international'],
    secondaryCuisines: ['mediterranean', 'asian'],
  },
  GB: {
    primaryCuisines: ['european', 'international'],
    secondaryCuisines: ['mediterranean', 'indian'],
  },
  IT: {
    primaryCuisines: ['mediterranean', 'european'],
    secondaryCuisines: ['international'],
  },
  GR: {
    primaryCuisines: ['mediterranean'],
    secondaryCuisines: ['middle_eastern', 'european'],
  },
  ES: {
    primaryCuisines: ['mediterranean', 'european'],
    secondaryCuisines: ['latin_american'],
  },
  FR: {
    primaryCuisines: ['european', 'mediterranean'],
    secondaryCuisines: ['international'],
  },
  DE: {
    primaryCuisines: ['european', 'international'],
    secondaryCuisines: ['mediterranean'],
  },
  MX: {
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['american', 'international'],
  },
  BR: {
    primaryCuisines: ['latin_american'],
    secondaryCuisines: ['mediterranean', 'international'],
  },
  AE: {
    primaryCuisines: ['middle_eastern'],
    secondaryCuisines: ['mediterranean', 'indian'],
  },
  LB: {
    primaryCuisines: ['middle_eastern', 'mediterranean'],
    secondaryCuisines: ['international'],
  },
  NG: {
    primaryCuisines: ['african'],
    secondaryCuisines: ['international'],
  },
  KE: {
    primaryCuisines: ['african'],
    secondaryCuisines: ['indian', 'international'],
  },
  AU: {
    primaryCuisines: ['international', 'american'],
    secondaryCuisines: ['mediterranean', 'asian'],
  },
  NZ: {
    primaryCuisines: ['international', 'american'],
    secondaryCuisines: ['mediterranean', 'asian'],
  },
})

export const DEFAULT_NEUTRAL_AFFINITY = Object.freeze({
  primaryCuisines: ['international', 'mediterranean', 'asian'],
  secondaryCuisines: ['american', 'european', 'indian', 'latin_american', 'middle_eastern', 'african'],
  isFallback: true,
})

/**
 * Resolve cultural cuisine affinities from countryCode and optional state/region string.
 */
export function resolveCountryCuisineAffinity(countryCode = '', stateRegion = '') {
  const code = String(countryCode || '').trim().toUpperCase()
  const entry = COUNTRY_CUISINE_AFFINITY[code]

  if (!entry) {
    return {
      countryCode: code,
      ...DEFAULT_NEUTRAL_AFFINITY,
      preferredSubCuisines: [],
      isCountrySupported: false,
    }
  }

  let preferredSubCuisines = []
  if (stateRegion && Array.isArray(entry.regionMap)) {
    const regionStr = String(stateRegion).trim()
    for (const rule of entry.regionMap) {
      if (rule.match.test(regionStr)) {
        preferredSubCuisines = rule.preferredSubCuisines
        break
      }
    }
  }

  return {
    countryCode: code,
    primaryCuisines: entry.primaryCuisines,
    secondaryCuisines: entry.secondaryCuisines,
    preferredSubCuisines,
    isCountrySupported: true,
    isFallback: false,
  }
}
