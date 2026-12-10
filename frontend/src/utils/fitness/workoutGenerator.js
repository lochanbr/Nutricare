/**
 * Deterministic Personalised Workout & Weekly Plan Engine (No Network, No React).
 * Generates structured plans using documented goal×level rules, time budgets (±10%),
 * warm-up/cool-down pairing, equipment gating, alternatives precomputation, and
 * conservative progression suggestions.
 */

import { CURATED_WARMUP_COOLDOWN } from '../../data/fitness/curatedWarmupCooldown.js'
import { PRESCRIPTION_RULES } from '../../data/fitness/rulesConfig.js'
import { buildSafetyProfile, isExerciseSafeForProfile } from './safetyEngine.js'

const DIFF_ORDER = { beginner: 1, intermediate: 2, advanced: 3, unknown: 99 }
const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * Checks whether ALL required equipment for an exercise is owned by the user.
 */
export function hasAllRequiredEquipment(exercise, availableEquipment = ['no_equipment']) {
  const reqs = exercise?.equipment || ['no_equipment']
  if (reqs.length === 1 && reqs[0] === 'no_equipment') return true
  const owned = new Set(
    Array.isArray(availableEquipment) && availableEquipment.length > 0
      ? availableEquipment
      : ['no_equipment'],
  )
  return reqs.every((req) => req === 'no_equipment' || owned.has(req))
}

export function isExerciseEligibleForPlan(exercise, { environment, equipment, safetyProfile, dislikedIds = [] }) {
  if (!exercise) return false
  if (dislikedIds.includes(exercise.id)) return false
  if (!isExerciseSafeForProfile(exercise, safetyProfile)) return false

  // Environment match
  if (environment && !exercise.environment?.[environment]) {
    if (!(environment === 'gym' && exercise.equipment?.includes('no_equipment'))) {
      return false
    }
  }

  // Strictly enforce ALL required equipment is available
  if (!hasAllRequiredEquipment(exercise, equipment)) return false

  // Exclude un-instructed exercises from auto-plans
  if (!exercise.instructions?.length || !exercise.primaryMuscles?.length) return false

  return true
}

/**
 * Documented session time estimator in minutes:
 * sets * (workSeconds + restSeconds) + transitionSeconds
 */
export function estimateWorkoutItemMinutes(item) {
  const sets = Number(item.sets || 2)
  const hold = Number(item.holdSeconds || 0)
  const workSec = hold > 0 ? hold : 32 // ~10–12 reps at ~3s controlled tempo
  const restSec = Number(item.restSeconds || 45)
  const totalSec = sets * (workSec + restSec) + 35
  return Math.max(1.5, Math.round((totalSec / 60) * 10) / 10)
}

export function estimateSessionDurationMinutes(items = []) {
  const total = items.reduce((sum, item) => sum + estimateWorkoutItemMinutes(item), 0)
  return Math.max(5, Math.round(total))
}

function buildWeeklyTemplate(daysCount, level) {
  const safeDays = Math.max(1, Math.min(6, Number(daysCount) || 3))
  if (safeDays <= 2) {
    return Array.from({ length: safeDays }, (_, i) => ({
      focus: 'full_body',
      patterns: i === 0 ? ['squat', 'push', 'pull', 'core'] : ['hinge', 'lunge', 'push', 'pull'],
    }))
  }
  if (safeDays === 3) {
    if (level === 'beginner') {
      return [
        { focus: 'full_body', patterns: ['squat', 'push', 'pull', 'core'] },
        { focus: 'full_body', patterns: ['hinge', 'lunge', 'push', 'core'] },
        { focus: 'full_body', patterns: ['squat', 'pull', 'cardio', 'mobility'] },
      ]
    }
    return [
      { focus: 'push_focus', patterns: ['push', 'squat', 'isolation', 'core'] },
      { focus: 'pull_focus', patterns: ['pull', 'hinge', 'isolation', 'core'] },
      { focus: 'legs_cardio', patterns: ['lunge', 'hinge', 'cardio', 'mobility'] },
    ]
  }
  if (safeDays === 4) {
    return [
      { focus: 'upper_body', patterns: ['push', 'pull', 'push', 'core'] },
      { focus: 'lower_body', patterns: ['squat', 'hinge', 'lunge', 'core'] },
      { focus: 'upper_body', patterns: ['pull', 'push', 'isolation', 'mobility'] },
      { focus: 'lower_cardio', patterns: ['hinge', 'squat', 'cardio', 'core'] },
    ]
  }
  if (safeDays === 5) {
    return [
      { focus: 'upper_body', patterns: ['push', 'pull', 'isolation'] },
      { focus: 'lower_body', patterns: ['squat', 'hinge', 'core'] },
      { focus: 'active_mobility', patterns: ['cardio', 'mobility', 'stretch'] },
      { focus: 'upper_body', patterns: ['pull', 'push', 'core'] },
      { focus: 'lower_body', patterns: ['lunge', 'hinge', 'cardio'] },
    ]
  }
  return [
    { focus: 'push_focus', patterns: ['push', 'push', 'isolation'] },
    { focus: 'pull_focus', patterns: ['pull', 'pull', 'isolation'] },
    { focus: 'lower_body', patterns: ['squat', 'hinge', 'lunge'] },
    { focus: 'active_mobility', patterns: ['cardio', 'mobility', 'stretch'] },
    { focus: 'upper_body', patterns: ['push', 'pull', 'core'] },
    { focus: 'lower_cardio', patterns: ['hinge', 'squat', 'core'] },
  ]
}

export function generateWeeklyPlan({
  exercises = [],
  globalProfile = {},
  fitnessPreferences = {},
  seed = 'nutricare-default',
  visualResolver = null,
} = {}) {
  const age = globalProfile?.age ?? fitnessPreferences?.age ?? null
  const rawGoal = fitnessPreferences?.goal || mapGlobalGoal(globalProfile?.goal)
  const safetyProfile = buildSafetyProfile({
    age,
    experienceLevel: fitnessPreferences?.experienceLevel || 'beginner',
    healthFlags: fitnessPreferences?.healthFlags || {},
    inactiveReturning: fitnessPreferences?.recentlyInactive,
  })

  // Under-18 weight-loss reframing safeguard
  const effectiveGoal =
    safetyProfile.disallowWeightLossFraming && rawGoal === 'weight_management'
      ? 'general_fitness'
      : rawGoal || 'general_fitness'

  const effectiveLevel = safetyProfile.effectiveLevel
  const requestedDays = Number(fitnessPreferences?.daysPerWeek || 3)
  const effectiveDays = Math.min(requestedDays, safetyProfile.maxDaysPerWeek)
  const capApplied = requestedDays > safetyProfile.maxDaysPerWeek

  const requestedMinutes = Number(fitnessPreferences?.sessionDurationMinutes || 30)
  const effectiveMinutes = Math.min(requestedMinutes, safetyProfile.maxSessionMinutes)

  const environment = fitnessPreferences?.environment || 'home'
  const equipment =
    Array.isArray(fitnessPreferences?.equipment) && fitnessPreferences.equipment.length > 0
      ? fitnessPreferences.equipment
      : ['no_equipment']
  const targetMuscles = fitnessPreferences?.targetMuscleGroups || []

  const eligiblePool = exercises.filter((ex) =>
    isExerciseEligibleForPlan(ex, {
      environment,
      equipment,
      safetyProfile,
      dislikedIds: fitnessPreferences?.dislikedIds || [],
    }),
  )

  const rule =
    PRESCRIPTION_RULES[effectiveGoal]?.[effectiveLevel] ||
    PRESCRIPTION_RULES.general_fitness.beginner

  const intensityPref = fitnessPreferences?.intensityPreference || 'moderate'
  const setMultiplier =
    safetyProfile.returning || intensityPref === 'gentle'
      ? Math.max(1, rule.sets - 1)
      : rule.sets

  const templates = buildWeeklyTemplate(effectiveDays, effectiveLevel)

  // Space training days evenly across the 7-day week (preserving at least 1 rest day)
  const preferredWeekdays = Array.isArray(fitnessPreferences?.preferredWeekdays) &&
    fitnessPreferences.preferredWeekdays.length === effectiveDays
      ? fitnessPreferences.preferredWeekdays
      : selectSpacedWeekdays(effectiveDays)

  const usedAcrossWeek = new Map()
  const seedInt = hashSeed(`${seed}:${effectiveGoal}:${effectiveLevel}:${environment}:${equipment.join(',')}`)

  const weekSchedule = WEEKDAY_KEYS.map((dayKey) => {
    const templateIdx = preferredWeekdays.indexOf(dayKey)
    if (templateIdx === -1) {
      return {
        id: `day-${dayKey}`,
        weekdayKey: dayKey,
        isRestDay: true,
        status: 'rest',
        focus: 'rest_recovery',
        estimatedMinutes: 0,
        items: [],
      }
    }

    const template = templates[templateIdx]
    const sessionItems = buildSessionForTemplate({
      template,
      eligiblePool,
      rule: { ...rule, sets: setMultiplier },
      targetMinutes: effectiveMinutes,
      targetMuscles,
      safetyProfile,
      usedAcrossWeek,
      seedInt: seedInt + templateIdx * 31,
      visualResolver,
    })

    return {
      id: `day-${dayKey}`,
      weekdayKey: dayKey,
      isRestDay: false,
      status: 'planned',
      focus: template.focus,
      estimatedMinutes: estimateSessionDurationMinutes(sessionItems),
      items: sessionItems,
    }
  })

  const explainability = {
    goal: effectiveGoal,
    level: effectiveLevel,
    environment,
    equipment,
    requestedDays,
    effectiveDays,
    capApplied,
    requestedMinutes,
    effectiveMinutes,
    safetyAdjustments: safetyProfile.cautions,
    limitations:
      eligiblePool.length < 8
        ? ['limited_matching_exercises_for_constraints']
        : [],
  }

  return {
    id: `plan-${seedInt}`,
    createdAt: new Date().toISOString(),
    seed,
    safetyProfile,
    explainability,
    days: weekSchedule,
  }
}

function selectSpacedWeekdays(count) {
  switch (count) {
    case 1: return ['mon']
    case 2: return ['mon', 'thu']
    case 3: return ['mon', 'wed', 'fri']
    case 4: return ['mon', 'tue', 'thu', 'sat']
    case 5: return ['mon', 'tue', 'wed', 'thu', 'sat']
    default: return ['mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  }
}

function buildSessionForTemplate({
  template,
  eligiblePool,
  rule,
  targetMinutes,
  targetMuscles,
  safetyProfile,
  usedAcrossWeek,
  seedInt,
  visualResolver,
}) {
  const items = []

  // Warm-up (always included; shortened dynamic prep for very short <15 min sessions)
  const warmups = CURATED_WARMUP_COOLDOWN.filter((ex) => ex.exerciseType === 'warmup')
  const pickedWarmup =
    template.focus === 'lower_body'
      ? warmups.find((w) => w.regionTag === 'lower') || warmups[0]
      : warmups[0]

  items.push(
    makeWorkoutItem(pickedWarmup, 'warmup', {
      sets: 1,
      reps: targetMinutes <= 15 ? '60s dynamic prep' : '90s warm-up',
      holdSeconds: targetMinutes <= 15 ? 60 : 90,
      restSeconds: 15,
      rpe: 'Gentle prep',
      tempo: 'Smooth',
      reasonTag: 'reason.warmupPrep',
      alternatives: [],
    }),
  )

  // Reserve ~3 min cooldown + ~2.5 min warmup -> remaining main budget
  const mainPool = eligiblePool.filter(
    (ex) => ex.exerciseType !== 'warmup' && ex.exerciseType !== 'cooldown',
  )

  const usedInSession = new Set()
  const rankedCandidatesForPattern = (pattern) =>
    [...mainPool]
      .filter((ex) => ex.movementPattern === pattern || ex.category === template.focus)
      .sort((a, b) => {
        const aPattern = a.movementPattern === pattern ? 0 : 1
        const bPattern = b.movementPattern === pattern ? 0 : 1
        if (aPattern !== bPattern) return aPattern - bPattern

        const aVis = visualResolver ? visualResolver(a).tier : a.rawImages?.length ? 2 : 3
        const bVis = visualResolver ? visualResolver(b).tier : b.rawImages?.length ? 2 : 3
        if (aVis !== bVis) return aVis - bVis

        const aMuscleBonus = targetMuscles.some((m) => a.primaryMuscles.includes(m)) ? -1 : 0
        const bMuscleBonus = targetMuscles.some((m) => b.primaryMuscles.includes(m)) ? -1 : 0
        if (aMuscleBonus !== bMuscleBonus) return aMuscleBonus - bMuscleBonus

        const aUse = usedAcrossWeek.get(a.id) || 0
        const bUse = usedAcrossWeek.get(b.id) || 0
        if (aUse !== bUse) return aUse - bUse

        return (hashSeed(a.id) ^ seedInt) - (hashSeed(b.id) ^ seedInt)
      })

  const fallbackPool = [...mainPool].sort((a, b) => {
    const aUse = usedAcrossWeek.get(a.id) || 0
    const bUse = usedAcrossWeek.get(b.id) || 0
    if (aUse !== bUse) return aUse - bUse
    return (hashSeed(a.id) ^ seedInt) - (hashSeed(b.id) ^ seedInt)
  })

  // Fill main block patterns respecting ±10% time budget
  const cooldownEstimate = 3
  const maxAllowedMinutes = Math.round(targetMinutes * 1.1)

  for (let i = 0; i < template.patterns.length; i += 1) {
    const pat = template.patterns[i]
    const candidates = rankedCandidatesForPattern(pat)
    const picked =
      candidates.find((c) => !usedInSession.has(c.id)) ||
      fallbackPool.find((c) => !usedInSession.has(c.id))

    if (!picked) continue

    const isCoreOrCardio = pat === 'core' || pat === 'cardio' || pat === 'mobility' || pat === 'stretch'
    const role = isCoreOrCardio ? (pat === 'cardio' ? 'cardio' : 'core') : i < 2 ? 'main' : 'accessory'

    const candidateItem = makeWorkoutItem(picked, role, {
      sets: safetyProfile.conservativeMode ? Math.min(2, rule.sets) : rule.sets,
      reps: picked.movementPattern === 'core' && rule.holdSeconds ? `${rule.holdSeconds}s hold` : rule.reps,
      holdSeconds: picked.movementPattern === 'core' ? rule.holdSeconds : null,
      restSeconds: rule.restSeconds,
      rpe: rule.rpe,
      tempo: rule.tempo,
      reasonTag: `reason.${pat}`,
      alternatives: findSwapAlternatives(picked, mainPool),
    })

    const nextDuration = estimateSessionDurationMinutes([...items, candidateItem]) + cooldownEstimate
    if (nextDuration > maxAllowedMinutes && items.length >= 2) {
      break
    }

    items.push(candidateItem)
    usedInSession.add(picked.id)
    usedAcrossWeek.set(picked.id, (usedAcrossWeek.get(picked.id) || 0) + 1)
  }

  // If still noticeably under budget (e.g. 60 min session), add extra accessory/cardio items
  while (estimateSessionDurationMinutes(items) + cooldownEstimate < targetMinutes * 0.85) {
    const extra = fallbackPool.find((c) => !usedInSession.has(c.id))
    if (!extra) break
    const extraItem = makeWorkoutItem(extra, 'accessory', {
      sets: rule.sets,
      reps: rule.reps,
      holdSeconds: extra.movementPattern === 'core' ? rule.holdSeconds : null,
      restSeconds: rule.restSeconds,
      rpe: rule.rpe,
      tempo: rule.tempo,
      reasonTag: 'reason.balancedVolume',
      alternatives: findSwapAlternatives(extra, mainPool),
    })
    if (estimateSessionDurationMinutes([...items, extraItem]) + cooldownEstimate > maxAllowedMinutes) {
      break
    }
    items.push(extraItem)
    usedInSession.add(extra.id)
    usedAcrossWeek.set(extra.id, (usedAcrossWeek.get(extra.id) || 0) + 1)
  }

  // Always end with cool-down
  const cooldowns = CURATED_WARMUP_COOLDOWN.filter((ex) => ex.exerciseType === 'cooldown')
  const pickedCooldown =
    template.focus === 'lower_body'
      ? cooldowns.find((c) => c.regionTag === 'lower') || cooldowns[0]
      : cooldowns[0]

  items.push(
    makeWorkoutItem(pickedCooldown, 'cooldown', {
      sets: 1,
      reps: '60s stretch & breath',
      holdSeconds: 60,
      restSeconds: 0,
      rpe: 'Calm recovery breath',
      tempo: 'Hold gently',
      reasonTag: 'reason.cooldownStretch',
      alternatives: [],
    }),
  )

  return items
}

function findSwapAlternatives(exercise, eligiblePool) {
  const primaries = new Set(exercise.primaryMuscles || [])
  return eligiblePool
    .filter((ex) => {
      if (ex.id === exercise.id) return false
      return (
        ex.movementPattern === exercise.movementPattern ||
        (ex.primaryMuscles || []).some((m) => primaries.has(m))
      )
    })
    .sort((a, b) => (DIFF_ORDER[a.difficulty] || 9) - (DIFF_ORDER[b.difficulty] || 9))
    .slice(0, 4)
    .map((ex) => ex.id)
}

function makeWorkoutItem(exercise, role, config) {
  return {
    id: `${exercise.id}__${role}`,
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    role,
    sets: config.sets,
    reps: config.reps,
    holdSeconds: config.holdSeconds || null,
    restSeconds: config.restSeconds,
    rpe: config.rpe,
    tempo: config.tempo,
    difficulty: exercise.difficulty,
    primaryMuscles: exercise.primaryMuscles,
    reasonTag: config.reasonTag,
    alternativeIds: config.alternatives || [],
  }
}

export function evaluateProgressionSuggestion(logs = []) {
  if (!Array.isArray(logs) || logs.length < 2) return null
  const recentTwo = logs.slice(0, 2)
  const bothComplete = recentTwo.every(
    (log) => Number(log.completionPct || 0) >= 95 && log.effortFeedback !== 'too_hard',
  )
  if (bothComplete) {
    return {
      type: 'gentle_increase',
      messageKey: 'progression.suggestSmallIncrease',
    }
  }
  if (recentTwo.some((l) => l.effortFeedback === 'too_hard')) {
    return {
      type: 'ease_back',
      messageKey: 'progression.suggestEaseIntensity',
    }
  }
  return null
}

function mapGlobalGoal(goal) {
  if (goal === 'lose') return 'weight_management'
  if (goal === 'gain') return 'muscle'
  return 'general_fitness'
}
