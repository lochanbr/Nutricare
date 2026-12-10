export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export const NUTRIENT_FIELDS = [
  { key: 'energy', label: 'Energy', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbohydrates', label: 'Total carbohydrates', unit: 'g' },
  { key: 'totalSugars', label: 'Total sugars', unit: 'g' },
  { key: 'addedSugars', label: 'Added sugars', unit: 'g' },
  { key: 'dietaryFibre', label: 'Dietary fibre', unit: 'g' },
  { key: 'totalFat', label: 'Total fat', unit: 'g' },
  { key: 'saturatedFat', label: 'Saturated fat', unit: 'g' },
  { key: 'transFat', label: 'Trans fat', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
]

/**
 * Validates an uploaded food-label image file.
 */
export function validateLabelImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' }
  }

  const lowerName = (file.name || '').toLowerCase()
  const hasAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  )
  const hasAllowedMime = ALLOWED_IMAGE_TYPES.includes(file.type)

  if (!hasAllowedMime && !hasAllowedExtension) {
    return {
      valid: false,
      error: 'Please choose a JPG, JPEG, PNG, or WEBP image file.',
    }
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 10 MB or smaller.',
    }
  }

  return { valid: true, error: null }
}

/**
 * Splits a comma/semicolon-separated ingredient list while preserving commas inside parentheses.
 */
export function parseIngredientsList(ingredientsText) {
  const raw = String(ingredientsText || '').trim()
  if (!raw) return []

  const items = []
  let current = ''
  let depth = 0

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]
    if (ch === '(') depth += 1
    else if (ch === ')' && depth > 0) depth -= 1

    if ((ch === ',' || ch === ';' || ch === '\n') && depth === 0) {
      const trimmed = current.trim().replace(/\.$/, '')
      if (trimmed) items.push(trimmed)
      current = ''
    } else {
      current += ch
    }
  }

  const last = current.trim().replace(/\.$/, '')
  if (last) items.push(last)

  return items
}

/**
 * Validates manual nutrition label inputs.
 * Never converts blank/missing nutrient fields into 0; blank remains null.
 */
export function validateLabelForm(form) {
  const errors = {}
  const nutrientErrors = {}
  const warnings = []

  const productName = String(form.productName || '').trim()
  if (!productName) {
    errors.productName = 'Please enter a product name.'
  }

  const rawServingSize = String(form.servingSize ?? '').trim()
  const servingSize = rawServingSize === '' ? NaN : Number(rawServingSize)
  if (rawServingSize === '' || !Number.isFinite(servingSize) || servingSize <= 0) {
    errors.servingSize = 'Enter a serving size greater than 0.'
  } else if (servingSize > 5000) {
    errors.servingSize = 'Serving size looks unusually large (max 5,000).'
  }

  const rawServingsPkg = String(form.servingsPerPackage ?? '').trim()
  let servingsPerPackage = null
  if (rawServingsPkg !== '') {
    const parsedPkg = Number(rawServingsPkg)
    if (!Number.isFinite(parsedPkg) || parsedPkg <= 0) {
      errors.servingsPerPackage = 'Servings per package must be greater than 0.'
    } else {
      servingsPerPackage = parsedPkg
    }
  }

  const parsedNutrients = {}
  let hasAtLeastOneNutrient = false

  for (const field of NUTRIENT_FIELDS) {
    const rawVal = String(form.nutrients?.[field.key] ?? '').trim()
    if (rawVal === '') {
      parsedNutrients[field.key] = null
      continue
    }
    const num = Number(rawVal)
    if (!Number.isFinite(num) || num < 0) {
      nutrientErrors[field.key] = 'Must be 0 or greater.'
      parsedNutrients[field.key] = null
    } else {
      parsedNutrients[field.key] = num
      hasAtLeastOneNutrient = true
    }
  }

  if (!hasAtLeastOneNutrient && Object.keys(nutrientErrors).length === 0) {
    errors.nutrientsGeneral =
      'Enter at least one nutrition value (such as Energy or Protein) to analyze.'
  }

  // Consistency checks when both values are supplied
  if (
    parsedNutrients.addedSugars !== null &&
    parsedNutrients.totalSugars !== null &&
    parsedNutrients.addedSugars > parsedNutrients.totalSugars
  ) {
    warnings.push(
      'Added sugars exceed total sugars — double-check the package numbers.',
    )
  }

  if (
    parsedNutrients.saturatedFat !== null &&
    parsedNutrients.totalFat !== null &&
    parsedNutrients.saturatedFat > parsedNutrients.totalFat
  ) {
    warnings.push(
      'Saturated fat exceeds total fat — double-check the package numbers.',
    )
  }

  if (
    parsedNutrients.totalSugars !== null &&
    parsedNutrients.carbohydrates !== null &&
    parsedNutrients.totalSugars > parsedNutrients.carbohydrates
  ) {
    warnings.push(
      'Total sugars exceed total carbohydrates — double-check the package numbers.',
    )
  }

  const isValid =
    Object.keys(errors).length === 0 && Object.keys(nutrientErrors).length === 0

  return {
    isValid,
    errors,
    nutrientErrors,
    warnings,
    normalizedLabel: isValid
      ? {
          id: 'manual-entry',
          isSample: false,
          productName,
          brandName: String(form.brandName || '').trim(),
          servingSize,
          servingUnit: form.servingUnit === 'ml' ? 'ml' : 'g',
          servingsPerPackage,
          basis: form.basis === 'per_100' ? 'per_100' : 'per_serving',
          nutrients: parsedNutrients,
          ingredientsText: String(form.ingredientsText || '').trim(),
          allergens: String(form.allergens || '').trim(),
        }
      : null,
  }
}
