import { DAYS_OF_WEEK } from '../data/mealIngredients.js'

const DIFFICULTY_RANK = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
}

/**
 * Checks whether user's age restricts fitness outputs under NutriCare youth safeguards.
 */
export function isYouthFitnessSafeguardActive(profileValidation) {
  return Boolean(profileValidation?.isUnderAge)
}

/**
 * Resolves the user's effective fitness objective from explicit choice or Global User Profile goal.
 */
export function resolveFitnessObjective(fitnessPrefs, globalGoal) {
  if (fitnessPrefs?.objective && fitnessPrefs.objective !== 'general_fitness') {
    return fitnessPrefs.objective
  }
  if (globalGoal === 'lose') return 'weight_management'
  if (globalGoal === 'gain') return 'muscle'
  return fitnessPrefs?.objective || 'general_fitness'
}

/**
 * Determines whether user equipment covers the exercise requirement.
 * Supports: 'no_equipment', 'dumbbells', 'resistance_bands', 'barbell', 'full_gym'.
 */
export function hasRequiredEquipment(exercise, userEquipment = ['no_equipment']) {
  const reqs = exercise?.equipmentRequired || ['no_equipment']
  if (reqs.includes('no_equipment')) return true

  const eq = Array.isArray(userEquipment) && userEquipment.length > 0
    ? userEquipment
    : ['no_equipment']

  if (eq.includes('full_gym')) return true

  return reqs.some((r) => eq.includes(r))
}

/**
 * Strictly checks experience level, location compatibility, equipment availability,
 * and under-18 safety safeguards.
 */
export function isExerciseCompatible(
  exercise,
  fitnessPrefs,
  profileValidation = null,
) {
  if (!exercise) return false

  const youthOnly = isYouthFitnessSafeguardActive(profileValidation)
  if (youthOnly && !exercise.isYouthFriendly) {
    return false
  }

  const maxRank = youthOnly
    ? 1
    : DIFFICULTY_RANK[fitnessPrefs?.experience || 'beginner'] || 1
  const exRank = DIFFICULTY_RANK[exercise.difficulty || 'beginner'] || 1
  if (exRank > maxRank) {
    return false
  }

  if (!hasRequiredEquipment(exercise, fitnessPrefs?.equipment)) {
    return false
  }

  const loc = fitnessPrefs?.location || 'home'
  if (
    loc !== 'anywhere' &&
    Array.isArray(exercise.locations) &&
    !exercise.locations.includes(loc) &&
    !exercise.locations.includes('anywhere')
  ) {
    return false
  }

  return true
}

/**
 * Builds a customized routine based on category filter, durationMinutes,
 * experience level, equipment, and safety safeguards.
 */
export function buildCustomWorkoutRoutine(
  exercises,
  { category = 'All', fitnessPrefs, profileValidation = null, globalGoal = '' },
) {
  const objective = resolveFitnessObjective(fitnessPrefs, globalGoal)
  const targetMins = Number(fitnessPrefs?.durationMinutes || 25)

  const targetExerciseCount =
    targetMins <= 15
      ? 3
      : targetMins <= 30
        ? 4
        : targetMins <= 45
          ? 5
          : targetMins <= 60
            ? 6
            : 7

  const compatible = exercises.filter((ex) =>
    isExerciseCompatible(ex, fitnessPrefs, profileValidation),
  )

  const categoryPool =
    category && category !== 'All'
      ? compatible.filter((ex) => ex.category === category)
      : compatible

  const basePool = categoryPool.length > 0 ? categoryPool : compatible

  // Score by objective alignment and slight movement diversity
  const scored = [...basePool].sort((a, b) => {
    const aObj = (a.objectives || []).includes(objective) ? 1 : 0
    const bObj = (b.objectives || []).includes(objective) ? 1 : 0
    return bObj - aObj
  })

  const picked = []
  const usedPatterns = new Set()
  for (const ex of scored) {
    if (picked.length >= targetExerciseCount) break
    if (!usedPatterns.has(ex.movementPattern)) {
      picked.push(ex)
      usedPatterns.add(ex.movementPattern)
    }
  }
  for (const ex of scored) {
    if (picked.length >= targetExerciseCount) break
    if (!picked.some((p) => p.id === ex.id)) {
      picked.push(ex)
    }
  }

  return picked
}

/**
 * Estimates total duration of a routine including a gentle 4-minute warm-up & cool-down.
 */
export function estimateRoutineDurationMinutes(routineExercises) {
  if (!Array.isArray(routineExercises) || routineExercises.length === 0) return 0
  const exSum = routineExercises.reduce(
    (sum, ex) => sum + Number(ex?.estimatedMinutes || 5),
    0,
  )
  return exSum + 4
}

/**
 * Picks exercises for a focus category safely falling back within user's safe pool.
 */
function pickExercisesForFocus(allExercises, categories, fitnessPrefs, profileValidation, count = 4) {
  const compatible = allExercises.filter((ex) =>
    isExerciseCompatible(ex, fitnessPrefs, profileValidation),
  )
  const catMatches = compatible.filter((ex) => categories.includes(ex.category))
  const combined = [
    ...catMatches,
    ...compatible.filter((ex) => !catMatches.some((m) => m.id === ex.id)),
  ]
  return combined.slice(0, count)
}

/**
 * Dynamically generates a personalized 7-day Personal Gym Trainer weekly schedule
 * adapting structure to trainingDaysPerWeek (3, 4, 5, or 6), fitness experience,
 * objective, location, equipment, and recovery needs.
 */
export function generateGymWeeklySchedule(
  allExercises,
  fitnessPrefs,
  profileValidation = null,
  globalGoal = '',
) {
  const daysPerWeek = Number(fitnessPrefs?.trainingDaysPerWeek || 4)
  const objective = resolveFitnessObjective(fitnessPrefs, globalGoal)
  const experience = isYouthFitnessSafeguardActive(profileValidation)
    ? 'beginner'
    : fitnessPrefs?.experience || 'beginner'
  const perSessionCount =
    Number(fitnessPrefs?.durationMinutes || 25) >= 45
      ? 5
      : Number(fitnessPrefs?.durationMinutes || 25) <= 15
        ? 3
        : 4

  let blueprints
  if (objective === 'flexibility') {
    blueprints = [
      { title: 'Mobility & Core Control', muscles: 'Hips, Spine & Core', categories: ['Mobility', 'Core'], rest: false },
      { title: 'Full Body Functional Strength', muscles: 'Full Body Balanced', categories: ['Full Body', 'Lower Body'], rest: false },
      { title: 'Active Recovery & Stroll', muscles: 'Joints & Circulation', categories: ['Recovery', 'Flexibility'], rest: true },
      { title: 'Upper Body Posture & Pull', muscles: 'Upper Back & Chest', categories: ['Upper Body', 'Mobility'], rest: false },
      { title: 'Deep Flexibility Flow', muscles: 'Hamstrings, Calves & Chest', categories: ['Flexibility', 'Recovery'], rest: false },
      { title: 'Light Cardio & Core', muscles: 'Cardio & Midsection', categories: ['Cardio', 'Core'], rest: daysPerWeek < 5 },
      { title: 'Full Rest & Recovery', muscles: 'Restoration', categories: ['Recovery'], rest: true },
    ]
  } else if (daysPerWeek === 3 || experience === 'beginner') {
    blueprints = [
      { title: 'Full Body Foundation A', muscles: 'Legs, Push, Pull & Core', categories: ['Lower Body', 'Upper Body', 'Core'], rest: false },
      { title: 'Recovery Walk & Mobility', muscles: 'Joints & Spine', categories: ['Recovery', 'Mobility'], rest: true },
      { title: 'Full Body Conditioning B', muscles: 'Full Body & Cardio', categories: ['Full Body', 'Cardio', 'Core'], rest: false },
      { title: 'Gentle Stretching & Rest', muscles: 'Recovery', categories: ['Flexibility', 'Recovery'], rest: true },
      { title: 'Full Body Strength C', muscles: 'Glutes, Back & Shoulders', categories: ['Upper Body', 'Lower Body', 'Full Body'], rest: false },
      { title: 'Optional Light Cardio or Rest', muscles: 'Endurance / Mobility', categories: daysPerWeek >= 4 ? ['Cardio', 'Mobility'] : ['Recovery'], rest: daysPerWeek < 4 },
      { title: 'Sunday Full Recovery', muscles: 'Rest & Breathing', categories: ['Recovery', 'Flexibility'], rest: true },
    ]
  } else if (daysPerWeek >= 5 && (objective === 'muscle' || objective === 'strength')) {
    blueprints = [
      { title: 'Upper Body Push Focus', muscles: 'Chest, Shoulders & Triceps', categories: ['Upper Body', 'Core'], rest: false },
      { title: 'Lower Body Squat & Hinge', muscles: 'Quads, Hamstrings & Glutes', categories: ['Lower Body', 'Core'], rest: false },
      { title: 'Upper Body Pull & Posture', muscles: 'Upper Back, Lats & Biceps', categories: ['Upper Body', 'Mobility'], rest: false },
      { title: 'Mobility, Core & Easy Cardio', muscles: 'Midsection & Endurance', categories: ['Cardio', 'Mobility', 'Core'], rest: false },
      { title: 'Full Body Compound Balance', muscles: 'Total Body Strength', categories: ['Full Body', 'Lower Body', 'Upper Body'], rest: false },
      { title: daysPerWeek === 6 ? 'Cardio & Flexibility' : 'Active Recovery', muscles: 'Circulation & Flexibility', categories: daysPerWeek === 6 ? ['Cardio', 'Flexibility'] : ['Recovery', 'Flexibility'], rest: daysPerWeek < 6 },
      { title: 'Sunday Rest & Recovery', muscles: 'Restoration', categories: ['Recovery'], rest: true },
    ]
  } else {
    // Balanced 4-day Upper / Lower + Conditioning structure
    blueprints = [
      { title: 'Upper Body Strength', muscles: 'Chest, Back & Shoulders', categories: ['Upper Body'], rest: false },
      { title: 'Lower Body & Glutes', muscles: 'Quads, Hamstrings & Glutes', categories: ['Lower Body'], rest: false },
      { title: 'Wednesday Active Recovery', muscles: 'Mobility & Breathing', categories: ['Mobility', 'Recovery'], rest: true },
      { title: 'Full Body & Core Stability', muscles: 'Total Body & Core', categories: ['Full Body', 'Core'], rest: false },
      { title: 'Cardio Endurance & Stretch', muscles: 'Heart, Lungs & Mobility', categories: ['Cardio', 'Flexibility'], rest: false },
      { title: 'Weekend Walk / Flexibility', muscles: 'Light Recovery', categories: ['Recovery', 'Flexibility'], rest: daysPerWeek < 5 },
      { title: 'Sunday Full Recovery', muscles: 'Rest & Restoration', categories: ['Recovery'], rest: true },
    ]
  }

  return DAYS_OF_WEEK.map((day, index) => {
    const bp = blueprints[index]
    const list = pickExercisesForFocus(
      allExercises,
      bp.categories,
      fitnessPrefs,
      profileValidation,
      bp.rest ? 2 : perSessionCount,
    )
    return {
      day,
      title: bp.title,
      focusMuscles: bp.muscles,
      isRestOrRecovery: bp.rest,
      exercises: list,
      estimatedMinutes: bp.rest ? 15 : estimateRoutineDurationMinutes(list),
      warmupNote: bp.rest
        ? 'Start gently—stop anytime if stiffness feels sharp.'
        : '4 min light march + arm/hip circles before working sets.',
      cooldownNote: '3–5 min calm hamstring & chest stretch + slow nasal breathing.',
    }
  })
}

/**
 * Finds Exercise Substitution candidates matching muscle group or movement pattern,
 * filtered strictly to user's equipment, experience level, and youth safety rules.
 */
export function getExerciseSubstitutions(
  targetExercise,
  allExercises,
  fitnessPrefs,
  profileValidation = null,
) {
  if (!targetExercise) return []

  const candidates = allExercises.filter(
    (ex) =>
      ex.id !== targetExercise.id &&
      isExerciseCompatible(ex, fitnessPrefs, profileValidation),
  )

  return candidates
    .map((candidate) => {
      const sameChain =
        targetExercise.substitutionChainId &&
        candidate.substitutionChainId === targetExercise.substitutionChainId
      const targetMuscles = new Set(targetExercise.primaryMuscles || [])
      const overlapCount = (candidate.primaryMuscles || []).filter((m) =>
        targetMuscles.has(m),
      ).length
      const samePattern = candidate.movementPattern === targetExercise.movementPattern
      const sameCategory = candidate.category === targetExercise.category

      const score =
        (sameChain ? 100 : 0) +
        overlapCount * 25 +
        (samePattern ? 15 : 0) +
        (sameCategory ? 8 : 0)

      return {
        exercise: candidate,
        score,
        reason: sameChain
          ? 'Direct equipment/level progression match'
          : overlapCount > 0
            ? `Targets ${candidate.primaryMuscles.join(', ')}`
            : `Alternative ${candidate.category} movement`,
      }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
}

/**
 * Calculates workout completion summary and optional clearly labeled illustrative energy estimate.
 */
export function calculateWorkoutSessionSummary({
  routineExercises,
  completedSetsMap,
  skippedExerciseIds,
  elapsedSeconds,
  weightKg = null,
  isUnderAge = false,
}) {
  const totalExercises = routineExercises.length
  const skippedSet = new Set(skippedExerciseIds || [])

  let completedExercisesCount = 0
  let totalSets = 0
  let completedSetsCount = 0
  let weightedMetSum = 0

  for (const ex of routineExercises) {
    const sets = Number(ex.sets || 3)
    totalSets += sets
    const doneForEx = Number(completedSetsMap?.[ex.id] || 0)
    completedSetsCount += Math.min(sets, doneForEx)

    if (!skippedSet.has(ex.id) && doneForEx > 0) {
      completedExercisesCount += 1
    }
    weightedMetSum += Number(ex.metValue || 3.5)
  }

  const completionPct =
    totalSets > 0 ? Math.round((completedSetsCount / totalSets) * 100) : 0

  const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60))
  const avgMet = totalExercises > 0 ? weightedMetSum / totalExercises : 3.5

  // Illustrative MET formula ONLY when adult weight is valid and at least 1 set was completed
  let illustrativeKcalEstimate = null
  if (!isUnderAge && weightKg && Number.isFinite(Number(weightKg)) && completedSetsCount > 0) {
    const activeHours = (elapsedSeconds / 3600) * Math.max(0.25, completionPct / 100)
    illustrativeKcalEstimate = Math.round(avgMet * Number(weightKg) * activeHours)
  }

  return {
    totalExercises,
    completedExercisesCount,
    skippedExercisesCount: skippedSet.size,
    completedSetsCount,
    totalSets,
    completionPct,
    elapsedSeconds,
    durationMinutes,
    illustrativeKcalEstimate,
  }
}

/**
 * Summarizes opted-in local workout history for FitnessProgress.
 */
export function calculateFitnessProgressStats(history = []) {
  const safeList = Array.isArray(history) ? history : []
  const now = Date.now()
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000

  const weeklySessions = safeList.filter((item) => {
    const ts = new Date(item.completedAt).getTime()
    return Number.isFinite(ts) && now - ts <= sevenDaysMs
  })

  const totalMinutes = safeList.reduce(
    (sum, item) => sum + Number(item.durationMinutes || 0),
    0,
  )

  const uniqueWeekDays = new Set(
    weeklySessions.map((item) => new Date(item.completedAt).toDateString()),
  ).size

  return {
    totalCompletedSessions: safeList.length,
    weeklyWorkoutCount: weeklySessions.length,
    totalWorkoutMinutes: totalMinutes,
    activeDaysThisWeek: uniqueWeekDays,
    recentHistory: safeList.slice(0, 8),
  }
}
