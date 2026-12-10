import { feetInchesToCm, lbsToKg } from './unitConversions.js'

export const AGE_LIMITS = { minAdult: 18, max: 120 }
export const HEIGHT_LIMITS_CM = { min: 100, max: 250 }
export const WEIGHT_LIMITS_KG = { min: 25, max: 300 }
export const UNDERWEIGHT_BMI_THRESHOLD = 18.5

/**
 * Normalizes and validates raw Energy Ring inputs.
 * Enforces adult-only (18+), physiological bounds, and underweight BMI safeguards.
 */
export function validateEnergyInputs(inputs) {
  const errors = {}
  const ageStr = String(inputs.age ?? '').trim()
  const age = ageStr === '' ? NaN : Number(ageStr)

  let isUnderAge = false
  if (ageStr === '' || !Number.isFinite(age)) {
    errors.age = 'Please enter your age in years.'
  } else if (age <= 0 || age > AGE_LIMITS.max) {
    errors.age = `Please enter a valid age between 1 and ${AGE_LIMITS.max} years.`
  } else if (age < AGE_LIMITS.minAdult) {
    isUnderAge = true
  }

  // Height normalization & validation
  let heightCm = NaN
  if (inputs.heightUnit === 'cm') {
    const rawCm = String(inputs.heightCm ?? '').trim()
    heightCm = rawCm === '' ? NaN : Number(rawCm)
    if (rawCm === '' || !Number.isFinite(heightCm)) {
      errors.height = 'Please enter your height in centimetres.'
    } else if (
      heightCm < HEIGHT_LIMITS_CM.min ||
      heightCm > HEIGHT_LIMITS_CM.max
    ) {
      errors.height = `Enter a height between ${HEIGHT_LIMITS_CM.min} and ${HEIGHT_LIMITS_CM.max} cm.`
    }
  } else {
    const rawFt = String(inputs.heightFeet ?? '').trim()
    const rawIn = String(inputs.heightInches ?? '').trim()
    const ft = rawFt === '' ? NaN : Number(rawFt)
    const inch = rawIn === '' ? 0 : Number(rawIn)

    if (rawFt === '' || !Number.isFinite(ft) || !Number.isFinite(inch)) {
      errors.height = 'Please enter your height in feet and inches.'
    } else if (inch < 0 || inch >= 12) {
      errors.height = 'Inches should be between 0 and 11.9.'
    } else {
      heightCm = feetInchesToCm(ft, inch)
      if (
        !Number.isFinite(heightCm) ||
        heightCm < HEIGHT_LIMITS_CM.min ||
        heightCm > HEIGHT_LIMITS_CM.max
      ) {
        errors.height = 'Enter a height equivalent to 3 ft 4 in – 8 ft 2 in.'
      }
    }
  }

  // Weight normalization & validation
  let weightKg = NaN
  if (inputs.weightUnit === 'kg') {
    const rawKg = String(inputs.weightKg ?? '').trim()
    weightKg = rawKg === '' ? NaN : Number(rawKg)
    if (rawKg === '' || !Number.isFinite(weightKg)) {
      errors.weight = 'Please enter your weight in kilograms.'
    } else if (
      weightKg < WEIGHT_LIMITS_KG.min ||
      weightKg > WEIGHT_LIMITS_KG.max
    ) {
      errors.weight = `Enter a weight between ${WEIGHT_LIMITS_KG.min} and ${WEIGHT_LIMITS_KG.max} kg.`
    }
  } else {
    const rawLbs = String(inputs.weightLbs ?? '').trim()
    const lbs = rawLbs === '' ? NaN : Number(rawLbs)
    if (rawLbs === '' || !Number.isFinite(lbs)) {
      errors.weight = 'Please enter your weight in pounds.'
    } else {
      weightKg = lbsToKg(lbs)
      if (
        !Number.isFinite(weightKg) ||
        weightKg < WEIGHT_LIMITS_KG.min ||
        weightKg > WEIGHT_LIMITS_KG.max
      ) {
        errors.weight = 'Enter a weight between 55 and 661 lbs.'
      }
    }
  }

  const hasFieldErrors = Object.keys(errors).length > 0

  // Compute screening BMI only when height & weight are valid (never presented as diagnosis)
  let bmi = null
  let isUnderweight = false
  if (!errors.height && !errors.weight && heightCm > 0 && weightKg > 0) {
    const heightM = heightCm / 100
    bmi = weightKg / (heightM * heightM)
    isUnderweight = bmi < UNDERWEIGHT_BMI_THRESHOLD
  }

  const blocksWeightLoss = isUnderweight && inputs.goal === 'lose'
  const canCalculate = !hasFieldErrors && !isUnderAge && !blocksWeightLoss

  return {
    isValid: !hasFieldErrors,
    canCalculate,
    isUnderAge,
    isUnderweight,
    blocksWeightLoss,
    errors,
    normalized: {
      age: Number.isFinite(age) ? age : null,
      heightCm: Number.isFinite(heightCm) ? heightCm : null,
      weightKg: Number.isFinite(weightKg) ? weightKg : null,
      bmi,
    },
  }
}
