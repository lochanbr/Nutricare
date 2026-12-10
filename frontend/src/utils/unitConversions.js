/**
 * Pure unit conversion utilities for height and weight inputs.
 * Keeps all internal metabolic calculations in metric units (cm, kg).
 */

export const CM_PER_INCH = 2.54
export const INCHES_PER_FOOT = 12
export const KG_PER_LB = 0.45359237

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
