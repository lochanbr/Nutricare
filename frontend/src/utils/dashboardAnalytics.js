/**
 * Pure Dashboard Analytics & Tracking Logic for NutriCare (/dashboard).
 * Strictly distinguishes unrecorded days from zero consumption, never confuses
 * planned meals with consumed meals, and computes milestones/insights only from actual logs.
 */

export function getLocalDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getLastNDaysKeys(count = 7, referenceDate = new Date()) {
  const result = []
  const base = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(base)
    d.setDate(base.getDate() - i)
    result.push({
      dateKey: getLocalDateKey(d),
      dateObj: d,
    })
  }
  return result
}

/**
 * Computes sleep duration in hours from 'HH:MM' bedtime and wakeTime,
 * cleanly handling overnight transitions across midnight.
 */
export function calculateSleepDurationHours(bedtime, wakeTime) {
  if (!bedtime || !wakeTime) return null
  const [bH, bM] = String(bedtime).split(':').map(Number)
  const [wH, wM] = String(wakeTime).split(':').map(Number)
  if (
    !Number.isFinite(bH) ||
    !Number.isFinite(bM) ||
    !Number.isFinite(wH) ||
    !Number.isFinite(wM)
  ) {
    return null
  }
  const bedTotal = bH * 60 + bM
  let wakeTotal = wH * 60 + wM
  if (wakeTotal <= bedTotal) {
    wakeTotal += 24 * 60
  }
  const diffHours = (wakeTotal - bedTotal) / 60
  return Math.round(diffHours * 10) / 10
}

/**
 * Summarizes all tracked records for a single calendar dateKey ('YYYY-MM-DD').
 */
export function summarizeDayMetrics({
  dateKey,
  mealEntries = [],
  waterEntries = [],
  sleepEntries = [],
  workoutHistory = [],
}) {
  const mealsForDay = (mealEntries || []).filter((m) => m.dateKey === dateKey)
  const waterForDay = (waterEntries || []).filter((w) => w.dateKey === dateKey)
  const sleepForDay = (sleepEntries || []).find((s) => s.dateKey === dateKey) || null
  const workoutsForDay = (workoutHistory || []).filter(
    (w) => getLocalDateKey(w.completedAt) === dateKey,
  )

  const calories = Math.round(
    mealsForDay.reduce((sum, m) => sum + Number(m.calories || 0), 0),
  )
  const protein =
    Math.round(mealsForDay.reduce((sum, m) => sum + Number(m.protein || 0), 0) * 10) / 10
  const carbs =
    Math.round(mealsForDay.reduce((sum, m) => sum + Number(m.carbs || 0), 0) * 10) / 10
  const fat =
    Math.round(mealsForDay.reduce((sum, m) => sum + Number(m.fat || 0), 0) * 10) / 10
  const fibre =
    Math.round(mealsForDay.reduce((sum, m) => sum + Number(m.fibre || 0), 0) * 10) / 10

  const waterMl = Math.round(
    waterForDay.reduce((sum, w) => sum + Number(w.amountMl || 0), 0),
  )

  const workoutMinutes = workoutsForDay.reduce(
    (sum, w) => sum + Number(w.durationMinutes || 0),
    0,
  )
  const exercisesCompleted = workoutsForDay.reduce(
    (sum, w) => sum + Number(w.completedExercisesCount || 0),
    0,
  )

  return {
    dateKey,
    hasMealRecord: mealsForDay.length > 0,
    meals: mealsForDay,
    calories,
    protein,
    carbs,
    fat,
    fibre,
    hasWaterRecord: waterForDay.length > 0,
    waterEntries: waterForDay,
    waterMl,
    hasSleepRecord: Boolean(sleepForDay),
    sleepEntry: sleepForDay,
    sleepHours: sleepForDay ? Number(sleepForDay.durationHours || 0) : null,
    sleepQuality: sleepForDay?.quality || null,
    hasWorkoutRecord: workoutsForDay.length > 0,
    workouts: workoutsForDay,
    workoutCount: workoutsForDay.length,
    workoutMinutes,
    exercisesCompleted,
  }
}

/**
 * Computes 7-day trends, averages across RECORDED days only, and highs/lows.
 */
export function calculateWeeklyAnalytics({
  mealEntries = [],
  waterEntries = [],
  sleepEntries = [],
  workoutHistory = [],
  targetCalories = null,
  waterGoalMl = 2000,
  referenceDate = new Date(),
}) {
  const days = getLastNDaysKeys(7, referenceDate)
  const dailySeries = days.map(({ dateKey, dateObj }) => ({
    dateObj,
    ...summarizeDayMetrics({
      dateKey,
      mealEntries,
      waterEntries,
      sleepEntries,
      workoutHistory,
    }),
  }))

  const recordedMealDays = dailySeries.filter((d) => d.hasMealRecord)
  const recordedWaterDays = dailySeries.filter((d) => d.hasWaterRecord)
  const recordedSleepDays = dailySeries.filter((d) => d.hasSleepRecord)
  const workoutDays = dailySeries.filter((d) => d.hasWorkoutRecord)

  const avgOf = (list, key, digits = 0) => {
    if (list.length === 0) return null
    const avg = list.reduce((s, item) => s + Number(item[key] || 0), 0) / list.length
    const factor = 10 ** digits
    return Math.round(avg * factor) / factor
  }

  let highestCalorieDay = null
  let lowestCalorieDay = null
  if (recordedMealDays.length > 0) {
    highestCalorieDay = [...recordedMealDays].sort((a, b) => b.calories - a.calories)[0]
    lowestCalorieDay = [...recordedMealDays].sort((a, b) => a.calories - b.calories)[0]
  }

  const waterGoalDaysHit = recordedWaterDays.filter(
    (d) => d.waterMl >= waterGoalMl,
  ).length

  const totalWorkouts = dailySeries.reduce((s, d) => s + d.workoutCount, 0)
  const totalWorkoutMinutes = dailySeries.reduce((s, d) => s + d.workoutMinutes, 0)

  return {
    days: dailySeries,
    targetCalories,
    waterGoalMl,
    recordedMealDaysCount: recordedMealDays.length,
    averageCalories: avgOf(recordedMealDays, 'calories', 0),
    highestCalorieDay,
    lowestCalorieDay,
    avgProtein: avgOf(recordedMealDays, 'protein', 1),
    avgCarbs: avgOf(recordedMealDays, 'carbs', 1),
    avgFat: avgOf(recordedMealDays, 'fat', 1),
    avgFibre: avgOf(recordedMealDays, 'fibre', 1),
    recordedWaterDaysCount: recordedWaterDays.length,
    averageWaterMl: avgOf(recordedWaterDays, 'waterMl', 0),
    waterGoalDaysHit,
    recordedSleepDaysCount: recordedSleepDays.length,
    averageSleepHours: avgOf(recordedSleepDays, 'sleepHours', 1),
    totalWorkouts,
    totalWorkoutMinutes,
    activeWorkoutDaysCount: workoutDays.length,
  }
}

/**
 * Summarizes optional manual weight entries chronologically without judging changes.
 */
export function calculateWeightTrend(weightEntries = []) {
  const sorted = [...(weightEntries || [])]
    .filter((w) => Number.isFinite(Number(w.weightKg)))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))

  if (sorted.length === 0) {
    return {
      hasEntries: false,
      currentWeightKg: null,
      previousWeightKg: null,
      changeKg: null,
      series: [],
    }
  }

  const current = sorted[sorted.length - 1]
  const previous = sorted.length >= 2 ? sorted[sorted.length - 2] : null
  const changeKg = previous
    ? Math.round((Number(current.weightKg) - Number(previous.weightKg)) * 10) / 10
    : null

  return {
    hasEntries: true,
    currentWeightKg: Number(current.weightKg),
    previousWeightKg: previous ? Number(previous.weightKg) : null,
    changeKg,
    series: sorted,
  }
}

/**
 * Evaluates personal consistency milestones strictly from actual recorded user activity.
 */
export function computePersonalMilestones({
  mealEntries = [],
  waterEntries = [],
  sleepEntries = [],
  workoutHistory = [],
}) {
  const distinctTrackedDays = new Set([
    ...mealEntries.map((m) => m.dateKey),
    ...waterEntries.map((w) => w.dateKey),
    ...sleepEntries.map((s) => s.dateKey),
    ...workoutHistory.map((wo) => getLocalDateKey(wo.completedAt)),
  ].filter(Boolean))

  const distinctWaterDays = new Set(waterEntries.map((w) => w.dateKey).filter(Boolean))
  const distinctSleepDays = new Set(sleepEntries.map((s) => s.dateKey).filter(Boolean))
  const distinctMealDays = new Set(mealEntries.map((m) => m.dateKey).filter(Boolean))

  return [
    {
      id: 'first_workout',
      earned: workoutHistory.length >= 1,
      progress: Math.min(1, workoutHistory.length),
      target: 1,
    },
    {
      id: 'seven_workouts',
      earned: workoutHistory.length >= 7,
      progress: Math.min(7, workoutHistory.length),
      target: 7,
    },
    {
      id: 'first_week_tracking',
      earned: distinctTrackedDays.size >= 7,
      progress: Math.min(7, distinctTrackedDays.size),
      target: 7,
    },
    {
      id: 'full_week_water',
      earned: distinctWaterDays.size >= 7,
      progress: Math.min(7, distinctWaterDays.size),
      target: 7,
    },
    {
      id: 'consistent_sleep',
      earned: distinctSleepDays.size >= 5,
      progress: Math.min(5, distinctSleepDays.size),
      target: 5,
    },
    {
      id: 'meal_consistency',
      earned: distinctMealDays.size >= 5,
      progress: Math.min(5, distinctMealDays.size),
      target: 5,
    },
  ]
}

/**
 * Generates conservative, factual weekly insights strictly when sufficient real data exists.
 * Never fabricates health improvements or medical claims.
 */
export function generateWeeklyInsights({
  weeklyAnalytics,
  waterEntries = [],
  referenceDate = new Date(),
}) {
  if (!weeklyAnalytics) return []
  const insights = []

  if (weeklyAnalytics.totalWorkouts > 0) {
    insights.push({
      id: 'workouts_week',
      type: 'workouts',
      value: weeklyAnalytics.totalWorkouts,
      minutes: weeklyAnalytics.totalWorkoutMinutes,
    })
  }

  if (weeklyAnalytics.recordedMealDaysCount > 0) {
    insights.push({
      id: 'meals_week',
      type: 'meals',
      value: weeklyAnalytics.recordedMealDaysCount,
      avgCalories: weeklyAnalytics.averageCalories,
    })
  }

  // Compare current 7 days water avg vs previous 7 days ONLY when both windows have >= 2 days
  const prevEnd = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 7,
  )
  const prevDays = getLastNDaysKeys(7, prevEnd)
  const prevDailyWater = prevDays
    .map(({ dateKey }) =>
      waterEntries
        .filter((w) => w.dateKey === dateKey)
        .reduce((s, w) => s + Number(w.amountMl || 0), 0),
    )
    .filter((v) => v > 0)

  if (
    weeklyAnalytics.recordedWaterDaysCount >= 2 &&
    prevDailyWater.length >= 2
  ) {
    const prevAvg = Math.round(
      prevDailyWater.reduce((a, b) => a + b, 0) / prevDailyWater.length,
    )
    const diff = weeklyAnalytics.averageWaterMl - prevAvg
    if (Math.abs(diff) >= 150) {
      insights.push({
        id: 'water_comparison',
        type: diff > 0 ? 'water_up' : 'water_down',
        currentAvgMl: weeklyAnalytics.averageWaterMl,
        previousAvgMl: prevAvg,
      })
    }
  } else if (weeklyAnalytics.recordedWaterDaysCount >= 2) {
    insights.push({
      id: 'water_logged',
      type: 'water_logged',
      daysCount: weeklyAnalytics.recordedWaterDaysCount,
      avgMl: weeklyAnalytics.averageWaterMl,
    })
  }

  if (weeklyAnalytics.recordedSleepDaysCount >= 3) {
    const sleepVals = weeklyAnalytics.days
      .filter((d) => d.hasSleepRecord)
      .map((d) => d.sleepHours)
    const spread = Math.max(...sleepVals) - Math.min(...sleepVals)
    insights.push({
      id: spread <= 1.2 ? 'sleep_steady' : 'sleep_varied',
      type: spread <= 1.2 ? 'sleep_steady' : 'sleep_varied',
      avgHours: weeklyAnalytics.averageSleepHours,
      daysCount: weeklyAnalytics.recordedSleepDaysCount,
    })
  }

  const totalDaysWithAnyRecord = new Set(
    weeklyAnalytics.days
      .filter(
        (d) =>
          d.hasMealRecord || d.hasWaterRecord || d.hasSleepRecord || d.hasWorkoutRecord,
      )
      .map((d) => d.dateKey),
  ).size

  if (totalDaysWithAnyRecord > 0 && totalDaysWithAnyRecord < 4) {
    insights.push({
      id: 'incomplete_tracking',
      type: 'incomplete',
      daysCount: totalDaysWithAnyRecord,
    })
  }

  return insights
}

/**
 * Explicit illustrative Sample Data generator (ONLY rendered when user turns on Sample Preview
 * and strictly labeled "Sample Data" throughout the UI; never included in PDF exports).
 */
export function generateExplicitSampleDemoData(referenceDate = new Date()) {
  const days = getLastNDaysKeys(7, referenceDate)
  const sampleCalories = [1820, 1960, 1790, 2050, 1880, 1940, 1890]
  const sampleWater = [1800, 2100, 2250, 1900, 2300, 2000, 2150]
  const sampleSleep = [7.2, 6.8, 7.5, 7.8, 6.9, 8.1, 7.6]

  const mealEntries = days.map((d, idx) => ({
    id: `sample-meal-${idx}`,
    dateKey: d.dateKey,
    slotId: 'lunch',
    mealId: 'sample',
    name: 'Sample Daily Recorded Total',
    calories: sampleCalories[idx],
    protein: 84,
    carbs: 215,
    fat: 62,
    fibre: 29,
    timestamp: d.dateObj.toISOString(),
  }))

  const waterEntries = days.map((d, idx) => ({
    id: `sample-water-${idx}`,
    dateKey: d.dateKey,
    amountMl: sampleWater[idx],
    timestamp: d.dateObj.toISOString(),
  }))

  const sleepEntries = days.map((d, idx) => ({
    id: `sample-sleep-${idx}`,
    dateKey: d.dateKey,
    bedtime: '23:00',
    wakeTime: '06:30',
    durationHours: sampleSleep[idx],
    quality: 4,
    timestamp: d.dateObj.toISOString(),
  }))

  const workoutHistory = [0, 2, 4, 6].map((dayIdx) => ({
    id: `sample-wo-${dayIdx}`,
    title: 'Sample Balanced Session',
    completedAt: days[dayIdx].dateObj.toISOString(),
    durationMinutes: 30,
    completedExercisesCount: 4,
    completedSetsCount: 12,
    totalSets: 12,
    completionPct: 100,
  }))

  return {
    isSampleData: true,
    mealEntries,
    waterGoalMl: 2000,
    waterEntries,
    sleepEntries,
    workoutHistory,
    weightEntries: [
      { id: 'sw-1', dateKey: days[0].dateKey, weightKg: 68.4, note: 'Sample', timestamp: days[0].dateObj.toISOString() },
      { id: 'sw-2', dateKey: days[3].dateKey, weightKg: 68.2, note: 'Sample', timestamp: days[3].dateObj.toISOString() },
      { id: 'sw-3', dateKey: days[6].dateKey, weightKg: 68.1, note: 'Sample', timestamp: days[6].dateObj.toISOString() },
    ],
  }
}
