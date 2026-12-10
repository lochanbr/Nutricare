import {
  PLANNER_SAFETY_CONFIG,
  SLOT_BUDGET_SHARES,
} from '../../data/planner/nutritionTargetConfig.js'
import {
  calculateGoalCalories,
  calculateMacroPlate,
  roundCalories,
} from '../../utils/calorieCalculations.js'
import { validateEnergyInputs } from '../../utils/healthValidation.js'

function findUnder18Baseline(age) {
  const numericAge = Number(age)
  if (Number.isFinite(numericAge)) {
    const band = PLANNER_SAFETY_CONFIG.under18BaselineByAgeBand.find(
      (b) => numericAge >= b.minAge && numericAge <= b.maxAge,
    )
    if (band) return band
  }
  return { minAge: 14, maxAge: 17, targetKcal: 2000, fibreTargetG: 26 }
}

function deriveMacroRanges({ dailyKcal, weightKg, goal, age, isUnderAge }) {
  const safeWeightKg = Number.isFinite(Number(weightKg)) && Number(weightKg) > 0 ? Number(weightKg) : 65

  // Protein bounds: 0.8 - 2.0 g/kg (muscle/gain pushes higher within cap, maintenance moderate)
  let protMinRatio = 0.8
  let protTargetRatio = 1.15
  let protMaxRatio = 1.6
  if (goal === 'gain' || goal === 'muscle') {
    protMinRatio = 1.1
    protTargetRatio = 1.55
    protMaxRatio = PLANNER_SAFETY_CONFIG.proteinPerKgBounds.max
  } else if (goal === 'lose') {
    protMinRatio = 1.0
    protTargetRatio = 1.35
    protMaxRatio = 1.8
  }
  if (isUnderAge) {
    protMinRatio = 0.85
    protTargetRatio = 1.05
    protMaxRatio = 1.4
  }

  const proteinMinG = Math.round(safeWeightKg * protMinRatio)
  const proteinMaxG = Math.round(safeWeightKg * protMaxRatio)
  const proteinTargetG = Math.min(
    proteinMaxG,
    Math.max(proteinMinG, Math.round(safeWeightKg * protTargetRatio)),
  )

  const carbMinG = Math.round((dailyKcal * PLANNER_SAFETY_CONFIG.macroEnergyShareBounds.carbsPct.min) / 4)
  const carbMaxG = Math.round((dailyKcal * PLANNER_SAFETY_CONFIG.macroEnergyShareBounds.carbsPct.max) / 4)
  const carbTargetG = Math.round((dailyKcal * 0.5) / 4)

  const fatMinG = Math.round((dailyKcal * PLANNER_SAFETY_CONFIG.macroEnergyShareBounds.fatPct.min) / 9)
  const fatMaxG = Math.round((dailyKcal * PLANNER_SAFETY_CONFIG.macroEnergyShareBounds.fatPct.max) / 9)
  const fatTargetG = Math.round((dailyKcal * 0.28) / 9)

  const baseFibre = isUnderAge
    ? findUnder18Baseline(age).fibreTargetG
    : Math.min(
        PLANNER_SAFETY_CONFIG.adultFibreRangeG.max,
        Math.max(
          PLANNER_SAFETY_CONFIG.adultFibreRangeG.min,
          Math.round((dailyKcal / 1000) * 14),
        ),
      )

  return {
    proteinG: { min: proteinMinG, max: proteinMaxG, target: proteinTargetG },
    carbsG: { min: carbMinG, max: carbMaxG, target: carbTargetG },
    fatG: { min: fatMinG, max: fatMaxG, target: fatTargetG },
    fibreG: {
      min: isUnderAge ? Math.max(16, baseFibre - 4) : PLANNER_SAFETY_CONFIG.adultFibreRangeG.min,
      max: isUnderAge ? baseFibre + 4 : PLANNER_SAFETY_CONFIG.adultFibreRangeG.max,
      target: baseFibre,
    },
  }
}

/**
 * Derive planner calorie & macro budgets cleanly from GlobalUserContext calculations
 * while enforcing under-18 protections, underweight safety, deficit caps, and medical caution notices.
 */
export function computePlannerNutritionTargets({
  globalUserProfile = {},
  recommendationContext = null,
  plannerSettings = {},
  mealsPerDay = 4,
} = {}) {
  const validation =
    recommendationContext?.profileValidation || validateEnergyInputs(globalUserProfile)
  const baseEnergyProfile = recommendationContext?.energyProfile || null

  const age = validation?.normalized?.age ?? (Number(globalUserProfile.age) || null)
  const weightKg = validation?.normalized?.weightKg ?? (Number(globalUserProfile.weightKg) || null)
  const isUnderAge = Boolean(validation?.isUnderAge)
  const isUnderweight = Boolean(validation?.isUnderweight)
  const requestedGoal = globalUserProfile.goal || 'maintain'
  const cautionFlags = Array.isArray(plannerSettings.cautionFlags)
    ? plannerSettings.cautionFlags
    : []

  const hasMedicalMaintenanceMandate =
    cautionFlags.includes('pregnancy') ||
    cautionFlags.includes('lactation') ||
    cautionFlags.includes('eating_disorder')

  let effectiveGoal = requestedGoal
  let safetyNoticeKeys = []
  let dailyTargetKcal = 2000
  let dailyRange
  let tdee = baseEnergyProfile?.tdee || null
  let bmr = baseEnergyProfile?.bmr || null
  let hitsConservativeFloor = false
  let cappedDeficitApplied = false
  let basis = 'global_profile_energy_ring'

  if (isUnderAge) {
    // HARD SAFETY RULE: under-18 never receives deficit or weight-loss framing
    effectiveGoal = 'maintenance_growth'
    const baseline = findUnder18Baseline(age)
    dailyTargetKcal = baseline.targetKcal
    dailyRange = { min: baseline.targetKcal - 100, max: baseline.targetKcal + 150 }
    basis = 'under18_maintenance_baseline'
    safetyNoticeKeys.push('under18MaintenanceOnly')
  } else if (!validation.isValid || !baseEnergyProfile) {
    // Missing profile fields fallback (transparently disclosed)
    effectiveGoal = requestedGoal === 'lose' ? 'maintain' : requestedGoal
    dailyTargetKcal = 2000
    dailyRange = { min: 1850, max: 2150 }
    basis = 'incomplete_profile_safe_default'
    safetyNoticeKeys.push('incompleteProfileDefaultNotice')
  } else {
    tdee = Math.round(baseEnergyProfile.tdee)
    bmr = Math.round(baseEnergyProfile.bmr)

    if (isUnderweight && requestedGoal === 'lose') {
      effectiveGoal = 'maintain'
      const maintainGoal = calculateGoalCalories(baseEnergyProfile.tdee, 'maintain')
      dailyTargetKcal = Math.max(PLANNER_SAFETY_CONFIG.adultMinCalories, maintainGoal.midpoint)
      dailyRange = {
        min: Math.max(PLANNER_SAFETY_CONFIG.adultMinCalories, maintainGoal.min),
        max: maintainGoal.max,
      }
      safetyNoticeKeys.push('underweightDeficitBlocked')
    } else if (hasMedicalMaintenanceMandate && requestedGoal === 'lose') {
      effectiveGoal = 'maintain'
      const maintainGoal = calculateGoalCalories(baseEnergyProfile.tdee, 'maintain')
      dailyTargetKcal = Math.max(PLANNER_SAFETY_CONFIG.adultMinCalories, maintainGoal.midpoint)
      dailyRange = { min: dailyTargetKcal - 100, max: dailyTargetKcal + 150 }
      safetyNoticeKeys.push('conditionDeficitBlocked')
    } else if (requestedGoal === 'lose') {
      // Enforce BOTH max 20% TDEE deficit AND max 500 kcal/day deficit AND >= 1200 kcal floor
      const maxPercentDeficit = Math.round(tdee * PLANNER_SAFETY_CONFIG.maxDeficitPercentOfTdee)
      const allowedMaxDeficit = Math.min(PLANNER_SAFETY_CONFIG.maxDeficitKcal, maxPercentDeficit)
      const desiredMid = baseEnergyProfile.goalTarget.midpoint
      const actualDeficit = tdee - desiredMid

      let safeMid = desiredMid
      if (actualDeficit > allowedMaxDeficit) {
        safeMid = roundCalories(tdee - allowedMaxDeficit)
        cappedDeficitApplied = true
      }
      if (safeMid < PLANNER_SAFETY_CONFIG.adultMinCalories) {
        safeMid = PLANNER_SAFETY_CONFIG.adultMinCalories
        hitsConservativeFloor = true
      }

      dailyTargetKcal = safeMid
      dailyRange = {
        min: Math.max(PLANNER_SAFETY_CONFIG.adultMinCalories, roundCalories(safeMid - 100)),
        max: roundCalories(safeMid + 100),
      }
    } else {
      const goalTarget = baseEnergyProfile.goalTarget
      dailyTargetKcal = Math.max(PLANNER_SAFETY_CONFIG.adultMinCalories, goalTarget.midpoint)
      dailyRange = {
        min: Math.max(PLANNER_SAFETY_CONFIG.adultMinCalories, goalTarget.min),
        max: goalTarget.max,
      }
    }
  }

  if (cautionFlags.length > 0) {
    safetyNoticeKeys.push('cautionConditionsActive')
  }

  const macroRanges = deriveMacroRanges({
    dailyKcal: dailyTargetKcal,
    weightKg,
    goal: effectiveGoal,
    age,
    isUnderAge,
  })

  const macroDistribution = calculateMacroPlate(
    dailyTargetKcal,
    dailyRange.min,
    dailyRange.max,
  )

  const activeShares =
    Number(mealsPerDay) === 3 ? SLOT_BUDGET_SHARES.threeSlots : SLOT_BUDGET_SHARES.default4Slots

  const slotBudgets = Object.fromEntries(
    Object.entries(activeShares).map(([slotId, share]) => [
      slotId,
      {
        share,
        targetKcal: Math.round(dailyTargetKcal * share),
        targetProteinG: Math.round(macroRanges.proteinG.target * share * 10) / 10,
      },
    ]),
  )

  return {
    basis,
    effectiveGoal,
    requestedGoal,
    isUnderAge,
    isUnderweight,
    isUsingSafeFallback: basis !== 'global_profile_energy_ring',
    bmr,
    tdee,
    dailyTargetKcal,
    dailyRange,
    macroRanges,
    macroDistribution,
    slotBudgets,
    hitsConservativeFloor,
    cappedDeficitApplied,
    cautionFlags,
    safetyNoticeKeys,
    toleranceBands: {
      preferredPct: PLANNER_SAFETY_CONFIG.dailyFitPreferredTolerance,
      relaxedPct: PLANNER_SAFETY_CONFIG.dailyFitRelaxedTolerance,
      weeklyPct: PLANNER_SAFETY_CONFIG.weeklyAvgTolerance,
    },
  }
}
