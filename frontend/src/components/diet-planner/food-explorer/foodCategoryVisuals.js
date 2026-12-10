import {
  Apple,
  Beef,
  Carrot,
  Droplets,
  Egg,
  Fish,
  Nut,
  Sparkles,
  Sprout,
  Wheat,
} from 'lucide-react'
import { formatHealthNumber } from '../../../i18n/localeFormatting'
import {
  FOOD_CATEGORIES,
  NUTRIENT_UNITS,
} from '../../../services/nutrition/nutritionConstants'

export const FOOD_CATEGORY_VISUALS = Object.freeze({
  [FOOD_CATEGORIES.GRAINS_CEREALS]: {
    Icon: Wheat,
    badgeClass: 'bg-turmeric/15 text-forest-night border-turmeric/35',
    darkIconClass: 'bg-turmeric/20 text-turmeric',
  },
  [FOOD_CATEGORIES.RICE_MILLETS]: {
    Icon: Sprout,
    badgeClass: 'bg-leaf/12 text-leaf border-leaf/25',
    darkIconClass: 'bg-lime/20 text-lime',
  },
  [FOOD_CATEGORIES.PULSES_LEGUMES]: {
    Icon: Sprout,
    badgeClass: 'bg-sage-mist text-forest-night border-leaf/25',
    darkIconClass: 'bg-lime/20 text-lime',
  },
  [FOOD_CATEGORIES.VEGETABLES]: {
    Icon: Carrot,
    badgeClass: 'bg-mint text-leaf border-leaf/25',
    darkIconClass: 'bg-lime/20 text-lime',
  },
  [FOOD_CATEGORIES.FRUITS]: {
    Icon: Apple,
    badgeClass: 'bg-chilli/12 text-chilli border-chilli/25',
    darkIconClass: 'bg-chilli/20 text-turmeric',
  },
  [FOOD_CATEGORIES.NUTS_SEEDS]: {
    Icon: Nut,
    badgeClass: 'bg-turmeric/15 text-forest-night border-turmeric/35',
    darkIconClass: 'bg-turmeric/20 text-turmeric',
  },
  [FOOD_CATEGORIES.DAIRY_EGGS]: {
    Icon: Egg,
    badgeClass: 'bg-paper text-forest-night border-forest-night/18',
    darkIconClass: 'bg-clinical-white/15 text-clinical-white',
  },
  [FOOD_CATEGORIES.FISH_SEAFOOD]: {
    Icon: Fish,
    badgeClass: 'bg-sage-mist text-forest-night border-forest-night/18',
    darkIconClass: 'bg-mint/20 text-lime',
  },
  [FOOD_CATEGORIES.POULTRY_MEAT]: {
    Icon: Beef,
    badgeClass: 'bg-chilli/10 text-forest-night border-chilli/25',
    darkIconClass: 'bg-chilli/20 text-clinical-white',
  },
  [FOOD_CATEGORIES.OILS_FATS]: {
    Icon: Droplets,
    badgeClass: 'bg-turmeric/15 text-forest-night border-turmeric/30',
    darkIconClass: 'bg-turmeric/20 text-turmeric',
  },
  [FOOD_CATEGORIES.HERBS_SPICES_OTHER]: {
    Icon: Sparkles,
    badgeClass: 'bg-sage-mist text-leaf border-leaf/25',
    darkIconClass: 'bg-lime/20 text-lime',
  },
})

export function getFoodCategoryVisual(category) {
  return (
    FOOD_CATEGORY_VISUALS[category] || {
      Icon: Sprout,
      badgeClass: 'bg-sage-mist text-forest-night border-forest-night/18',
      darkIconClass: 'bg-lime/20 text-lime',
    }
  )
}

export function getDisplayUnit(unit) {
  if (unit === 'ug') return 'µg'
  return unit || ''
}

/**
 * Format a canonical nutrient value strictly preserving `null` (unavailable) vs measured `0`.
 */
export function formatCanonicalNutrient(value, canonicalKey, t, lang = 'en') {
  const unit = getDisplayUnit(NUTRIENT_UNITS[canonicalKey])
  if (value === null || value === undefined) {
    return {
      status: 'unavailable',
      display: t('diet:foodExplorer.detail.unavailable'),
      unit,
    }
  }
  if (value === 0) {
    return {
      status: 'zero',
      display: `0 ${unit}`,
      zeroTag: t('diet:foodExplorer.detail.measuredZero'),
      unit,
    }
  }
  const decimals = canonicalKey === 'energyKcal' ? 0 : 1
  return {
    status: 'value',
    display: `${formatHealthNumber(value, { lang, maximumFractionDigits: decimals })} ${unit}`,
    unit,
  }
}
