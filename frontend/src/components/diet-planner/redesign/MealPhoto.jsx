import { useState } from 'react'
import {
  Coffee,
  Moon,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react'
import { resolveMealImage } from '../../../services/planner/imageResolver'

const SLOT_VISUAL = {
  breakfast: { Icon: Sun, bgClass: 'from-sage-mist via-paper to-mint' },
  lunch: { Icon: Utensils, bgClass: 'from-mint via-sage-mist to-paper' },
  snack: { Icon: Coffee, bgClass: 'from-paper via-sage-mist to-turmeric/15' },
  dinner: { Icon: Moon, bgClass: 'from-forest-night/10 via-sage-mist to-mint' },
}

/**
 * Renders verified dish photography cleanly with reserved aspect ratio and lazy loading,
 * or renders a crisp illustrative category/slot graphic when a real dish photo is unavailable
 * or audited as mismatched (e.g. legacy fish_curry / omelette duplicates).
 */
export function MealPhoto({
  recipe,
  alt,
  illustrativeLabel = 'Illustrative',
  className = '',
  compact = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null)
  const resolved = resolveMealImage(recipe)
  const slot = recipe?.slots?.[0] || 'lunch'
  const slotStyle = SLOT_VISUAL[slot] || SLOT_VISUAL.lunch
  const SlotIcon = slotStyle.Icon

  const imgFailed = Boolean(resolved.src && failedSrc === resolved.src)
  const showPhoto = Boolean(resolved.src && !resolved.isFallback && !imgFailed)

  if (!showPhoto) {
    return (
      <div
        className={`relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${slotStyle.bgClass} p-3 text-center ${className}`}
        aria-label={alt || recipe?.name || 'Meal illustration'}
      >
        <div
          className={`flex items-center justify-center rounded-2xl border border-leaf/20 bg-clinical-white/85 text-leaf ${
            compact ? 'h-9 w-9' : 'h-12 w-12'
          }`}
        >
          <SlotIcon className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
        </div>
        {!compact && (
          <p className="mt-2 line-clamp-1 font-mono text-[10px] uppercase tracking-wider text-forest-night/65">
            {recipe?.cuisineLabel || 'NutriCare'}
          </p>
        )}
        <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full border border-forest-night/15 bg-clinical-white/85 px-2 py-0.5 font-mono text-[10px] text-forest-night/70">
          <Sparkles className="h-2.5 w-2.5 text-leaf" />
          <span>{illustrativeLabel}</span>
        </span>
      </div>
    )
  }

  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden bg-sage-mist/60 ${className}`}
    >
      <img
        src={resolved.src}
        alt={alt || recipe?.name || ''}
        loading="lazy"
        decoding="async"
        onError={() => setFailedSrc(resolved.src)}
        className="h-full w-full object-cover"
      />
    </div>
  )
}
