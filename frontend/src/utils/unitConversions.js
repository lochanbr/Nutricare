/**
 * Pure unit conversion utilities for height, weight, and fluid volume inputs.
 * Keeps all internal metabolic and nutrition calculations standardized in metric units (cm, kg, ml/L).
 */

export const CM_PER_INCH = 2.54
export const INCHES_PER_FOOT = 12
export const KG_PER_LB = 0.45359237
export const ML_PER_FL_OZ = 29.5735296
export const FL_OZ_PER_LITRE = 33.8140226

/**
 * Rounds a number to a given decimal precision.
 */
export function roundTo(value, decimals = 1) {
  if (!Number.isFinite(value)) return NaN
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/**
 * Converts feet and inches into centimetres.
 */
export function feetInchesToCm(feet, inches = 0) {
  const ft = Number(feet)
  const inch = Number(inches || 0)
  if (!Number.isFinite(ft) || !Number.isFinite(inch)) return NaN
  return (ft * INCHES_PER_FOOT + inch) * CM_PER_INCH
}

/**
 * Converts centimetres into whole feet and remaining inches.
 */
export function cmToFeetInches(cm) {
  const numericCm = Number(cm)
  if (!Number.isFinite(numericCm) || numericCm <= 0) {
    return { feet: '', inches: '' }
  }
  const totalInches = numericCm / CM_PER_INCH
  let feet = Math.floor(totalInches / INCHES_PER_FOOT)
  let inches = roundTo(totalInches % INCHES_PER_FOOT, 1)

  if (inches >= INCHES_PER_FOOT) {
    feet += 1
    inches = 0
  }

  return { feet, inches }
}

/**
 * Converts pounds to kilograms.
 */
export function lbsToKg(lbs) {
  const numericLbs = Number(lbs)
  if (!Number.isFinite(numericLbs)) return NaN
  return numericLbs * KG_PER_LB
}

/**
 * Converts kilograms to pounds.
 */
export function kgToLbs(kg) {
  const numericKg = Number(kg)
  if (!Number.isFinite(numericKg)) return NaN
  return numericKg / KG_PER_LB
}

/**
 * Converts litres to US fluid ounces.
 */
export function litresToFlOz(litres) {
  const numericL = Number(litres)
  if (!Number.isFinite(numericL)) return NaN
  return numericL * FL_OZ_PER_LITRE
}

/**
 * Converts US fluid ounces to litres.
 */
export function flOzToLitres(flOz) {
  const numericOz = Number(flOz)
  if (!Number.isFinite(numericOz)) return NaN
  return numericOz / FL_OZ_PER_LITRE
}

/**
 * Converts millilitres to US fluid ounces.
 */
export function mlToFlOz(ml) {
  const numericMl = Number(ml)
  if (!Number.isFinite(numericMl)) return NaN
  return numericMl / ML_PER_FL_OZ
}

/**
 * Converts US fluid ounces to millilitres.
 */
export function flOzToMl(flOz) {
  const numericOz = Number(flOz)
  if (!Number.isFinite(numericOz)) return NaN
  return numericOz * ML_PER_FL_OZ
}

const GRAMS_PER_OZ = 28.349523125

/**
 * Converts grams to ounces.
 */
export function gramsToOz(grams) {
  const numericG = Number(grams)
  if (!Number.isFinite(numericG)) return NaN
  return numericG / GRAMS_PER_OZ
}

/**
 * Formats recipe or grocery quantities in Metric (g / ml) or Imperial (oz / fl oz).
 * Count-based units (pc, pcs, slice, slices) stay unchanged across systems.
 */
export function formatRecipeMeasurement(quantity, unit, unitSystem = 'metric') {
  const num = Number(quantity)
  const cleanUnit = String(unit || '').trim().toLowerCase()
  if (!Number.isFinite(num)) {
    return { quantity: 0, unit: unit || '' }
  }
  if (unitSystem !== 'imperial') {
    return { quantity: Math.round(num * 10) / 10, unit: unit || '' }
  }
  if (cleanUnit === 'g') {
    return { quantity: Math.round(gramsToOz(num) * 10) / 10, unit: 'oz' }
  }
  if (cleanUnit === 'ml') {
    return { quantity: Math.round(mlToFlOz(num) * 10) / 10, unit: 'fl oz' }
  }
  return { quantity: Math.round(num * 10) / 10, unit: unit || '' }
}
