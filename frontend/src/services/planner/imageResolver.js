import { MEAL_IMAGES } from '../../data/mealImages.js'
import { getImageAuditRecord } from '../../data/planner/imageManifest.js'

/**
 * Resolve verified accurate dish photography or return clean fallback signal
 * so mismatched/generic images never display for the wrong dish.
 */
export function resolveMealImage(recipe) {
  const audit = getImageAuditRecord(recipe)
  if (!audit) {
    return { src: null, isFallback: true, credit: '' }
  }

  const asset = MEAL_IMAGES[recipe.imageKey]
  if (!asset?.src) {
    return { src: null, isFallback: true, credit: '' }
  }

  return {
    src: asset.src,
    isFallback: false,
    credit: asset.credit || `${audit.source} (${audit.licence})`,
    source: audit.source,
    auditDate: audit.auditDate,
    licence: audit.licence,
  }
}
