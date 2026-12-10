/**
 * Safety Gating Engine (Evaluated BEFORE plan generation; highest priority).
 * Never relaxes constraints—only tightens them conservatively when age, injury,
 * pregnancy/postpartum, medical conditions, or inactivity flags are present.
 */

import { INJURY_EXCLUSION_RULES, LEVEL_CAPS } from '../../data/fitness/rulesConfig.js'

export function buildSafetyProfile({
  age = null,
  experienceLevel = 'beginner',
  healthFlags = {},
  inactiveReturning = false,
} = {}) {
  const numAge = Number(age)
  const validAge = Number.isFinite(numAge) && numAge > 0 ? numAge : null
  const isUnder18 = validAge !== null && numAge < 18
  const isOlderAdult = validAge !== null && numAge >= 65

  const injuries = Array.isArray(healthFlags?.injuries) ? healthFlags.injuries : []
  const pregnancyPostpartum = Boolean(healthFlags?.pregnancyPostpartum)
  const medicalConditions = Boolean(healthFlags?.medicalConditions)
  const returning = Boolean(inactiveReturning || healthFlags?.recentlyInactive)

  const conservativeMode =
    injuries.length > 0 || pregnancyPostpartum || medicalConditions || isOlderAdult

  // Resolve maximum permitted difficulty level
  let effectiveLevel = experienceLevel || 'beginner'
  if (isUnder18 || returning || pregnancyPostpartum) {
    effectiveLevel = 'beginner'
  } else if (isOlderAdult && effectiveLevel === 'advanced') {
    effectiveLevel = 'intermediate'
  }

  const levelCap = LEVEL_CAPS[effectiveLevel] || LEVEL_CAPS.beginner

  // Disallow intense/aggressive options for under-18 or conservative mode
  const maxIntensity =
    isUnder18 || pregnancyPostpartum || medicalConditions
      ? 'moderate'
      : returning
        ? 'moderate'
        : 'challenging'

  const maxDaysPerWeek = isUnder18
    ? 4
    : pregnancyPostpartum
      ? 3
      : levelCap.hardMaxDays

  const excludePatterns = new Set()
  const excludeKeywords = new Set()
  let preferLowImpact = isUnder18 || isOlderAdult || pregnancyPostpartum || medicalConditions

  for (const area of injuries) {
    const rule = INJURY_EXCLUSION_RULES[area]
    if (!rule) continue
    for (const p of rule.excludePatterns || []) excludePatterns.add(p)
    for (const kw of rule.excludeKeywords || []) excludeKeywords.add(kw.toLowerCase())
    if (rule.preferLowImpact) preferLowImpact = true
  }

  if (pregnancyPostpartum) {
    excludeKeywords.add('crunch')
    excludeKeywords.add('sit-up')
    excludeKeywords.add('jump')
    excludeKeywords.add('burpee')
    excludeKeywords.add('deadlift')
    excludeKeywords.add('barbell')
  }

  const cautions = []
  if (isUnder18) cautions.push('youth_safeguard')
  if (pregnancyPostpartum) cautions.push('pregnancy_caution')
  if (medicalConditions || injuries.length > 0) cautions.push('conservative_medical_caution')
  if (isOlderAdult) cautions.push('older_adult_balance_focus')
  if (returning) cautions.push('ramp_up_return')

  return {
    isUnder18,
    isOlderAdult,
    pregnancyPostpartum,
    medicalConditions,
    returning,
    injuries,
    conservativeMode,
    effectiveLevel,
    maxIntensity,
    maxDaysPerWeek,
    suggestedMaxDays: Math.min(levelCap.suggestedMaxDays, maxDaysPerWeek),
    maxSessionMinutes: isUnder18 ? 45 : levelCap.maxSessionMinutes,
    preferLowImpact,
    disallowWeightLossFraming: isUnder18,
    excludePatterns: Array.from(excludePatterns),
    excludeKeywords: Array.from(excludeKeywords),
    cautions,
  }
}

export function isExerciseSafeForProfile(exercise, safetyProfile) {
  if (!exercise || !safetyProfile) return true
  const nameLower = String(exercise.name || '').toLowerCase()

  if (safetyProfile.isUnder18) {
    if (exercise.difficulty === 'advanced' || exercise.difficulty === 'unknown') return false
    if (exercise.equipment?.includes('barbell') || exercise.equipment?.includes('gym_machine')) {
      return false
    }
    if (nameLower.includes('barbell') || nameLower.includes('max')) return false
  }

  if (
    safetyProfile.effectiveLevel === 'beginner' &&
    (exercise.difficulty === 'advanced' || exercise.difficulty === 'unknown')
  ) {
    return false
  }

  if (safetyProfile.excludePatterns.includes(exercise.movementPattern)) {
    return false
  }

  for (const kw of safetyProfile.excludeKeywords) {
    if (nameLower.includes(kw)) return false
  }

  return true
}
