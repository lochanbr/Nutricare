import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { DAYS_OF_WEEK } from '../../../../data/mealIngredients'
import { useSmartPlanner } from '../../../../hooks/useSmartPlanner'
import { translateDayName } from '../../../../i18n/contentTranslator'
import { formatHealthNumber } from '../../../../i18n/localeFormatting'
import { scaleRecipeNutrition } from '../../../../services/planner/ingredientNutrition'
import { MealReplacementSheet } from '../MealReplacementSheet'
import { MealSlotCard } from '../MealSlotCard'
import { PlannerRecipeSheet } from '../PlannerRecipeSheet'

export function WeeklyPlanTab({ onOpenSettings }) {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    recipesReady,
    plan,
    targets,
    plannerSettings,
    activeDay,
    setActiveDay,
    conflictSlots,
    canUndo,
    lastSwapMessage,
    generateNewWeekPlan,
    regenerateDay,
    changeSlotPortion,
    toggleSlotLock,
    toggleSlotCompleted,
    undoLastChange,
    updateSettings,
    openSettings,
  } = useSmartPlanner()

  const handleOpenSettings = onOpenSettings || openSettings

  const [replaceContext, setReplaceContext] = useState(null)
  const [recipeModalState, setRecipeModalState] = useState(null)
  const [confirmRegenMode, setConfirmRegenMode] = useState(null) // 'day' | 'week' | null
  const [mobilePanelExpanded, setMobilePanelExpanded] = useState(false)
  const [showPartialTooltip, setShowPartialTooltip] = useState(false)

  // Deep-link sync with `?day=...`
  useEffect(() => {
    const paramDay = searchParams.get('day')
    if (paramDay && DAYS_OF_WEEK.includes(paramDay) && paramDay !== activeDay) {
      setActiveDay(paramDay)
    }
  }, [searchParams, activeDay, setActiveDay])

  const handleSelectDay = (dayName) => {
    setActiveDay(dayName)
    setSearchParams({ day: dayName }, { replace: true })
    setConfirmRegenMode(null)
  }

  if (!plan) {
    return (
      <section className="rounded-3xl border border-forest-night/14 bg-clinical-white p-8 text-center space-y-4">
        <h2 className="font-display text-2xl font-semibold text-forest-night">
          {t('diet:smartPlanner.overview.firstTimeHeading')}
        </h2>
        <p className="mx-auto max-w-lg text-sm text-forest-night/75">
          {t('diet:smartPlanner.overview.firstTimeBody')}
        </p>
        <button
          type="button"
          disabled={!recipesReady}
          onClick={() => generateNewWeekPlan({ preserveFixed: true })}
          className="nc-focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest-night px-6 py-2.5 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>{t('diet:smartPlanner.actions.generateMyWeek')}</span>
        </button>
      </section>
    )
  }

  const activeSlots = plan.activeSlots || ['breakfast', 'lunch', 'snack', 'dinner']
  const dayMeals = plan.days?.[activeDay] || {}
  const daySummary = plan.daySummaries?.[activeDay]
  const hideCalories = Boolean(plannerSettings.hideCalories)

  // Compute real "completed so far" vs "planned" independently
  const completedMacros = activeSlots.reduce(
    (acc, slotId) => {
      const entry = dayMeals[slotId]
      if (!entry?.completed || !entry?.recipe) return acc
      const scaled = scaleRecipeNutrition(entry.recipe.nutrition, entry.portionMultiplier || 1)
      acc.kcal += scaled?.raw?.energyKcal || 0
      acc.protein += scaled?.raw?.proteinG || 0
      acc.count += 1
      return acc
    },
    { kcal: 0, protein: 0, count: 0 },
  )

  const dayConflicts = conflictSlots.filter((c) => c.dayName === activeDay)
  const lockedOrCompletedOnDay = activeSlots.filter(
    (s) => dayMeals[s]?.locked || dayMeals[s]?.completed,
  ).length
  const totalFixedWeek = DAYS_OF_WEEK.reduce(
    (sum, d) =>
      sum +
      activeSlots.filter(
        (s) => plan.days?.[d]?.[s]?.locked || plan.days?.[d]?.[s]?.completed,
      ).length,
    0,
  )

  const plannedKcal = daySummary?.display?.energyKcal || 0
  const plannedProt = daySummary?.display?.proteinG || 0
  const plannedCarbs = daySummary?.display?.carbsG || 0
  const plannedFat = daySummary?.display?.fatG || 0
  const plannedFibre = daySummary?.display?.fibreG
  const targetKcal = targets.dailyTargetKcal || 2000
  const pctKcal = Math.min(130, Math.round((plannedKcal / targetKcal) * 100))

  const totalMacroGrams = Math.max(1, plannedProt + plannedCarbs + plannedFat)
  const pPct = Math.round((plannedProt / totalMacroGrams) * 100)
  const cPct = Math.round((plannedCarbs / totalMacroGrams) * 100)
  const fPct = Math.max(0, 100 - pPct - cPct)

  const handleEnableRepeatsAndRegen = () => {
    updateSettings({ allowRepeatsOptIn: true })
    setTimeout(() => generateNewWeekPlan({ preserveFixed: true }), 0)
  }

  return (
    <div className="space-y-5">
      {/* Live Feedback Region for Undo & Swaps */}
      {(canUndo || lastSwapMessage) && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-leaf/25 bg-mint/70 px-4 py-2.5 text-xs text-forest-night"
        >
          <span>
            {lastSwapMessage
              ? `${t('diet:smartPlanner.weekly.updatedPrefix')}: ${lastSwapMessage}`
              : t('diet:smartPlanner.weekly.canUndoNotice')}
          </span>
          {canUndo && (
            <button
              type="button"
              onClick={undoLastChange}
              className="nc-focus-ring inline-flex min-h-[36px] items-center gap-1 rounded-full bg-forest-night px-3.5 font-mono text-xs font-semibold text-lime cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>{t('diet:smartPlanner.actions.undo')}</span>
            </button>
          )}
        </div>
      )}

      {/* Sticky Horizontally Scrollable 7-Day Selector */}
      <div className="sticky top-[68px] z-20 rounded-2xl border border-forest-night/12 bg-paper/95 p-2 backdrop-blur-md">
        <div
          role="tablist"
          aria-label={t('diet:weekly.eyebrow')}
          className="flex gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-7 sm:pb-0"
        >
          {DAYS_OF_WEEK.map((dayName) => {
            const isSelected = dayName === activeDay
            const dMap = plan.days?.[dayName] || {}
            const doneCount = activeSlots.filter((s) => dMap[s]?.completed).length
            const hasGap = activeSlots.some((s) => dMap[s]?.status === 'gap')
            const hasConflict = conflictSlots.some((c) => c.dayName === dayName)

            return (
              <button
                key={dayName}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleSelectDay(dayName)}
                className={`nc-focus-ring flex min-h-[44px] shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors sm:flex-col sm:items-start sm:gap-1 ${
                  isSelected
                    ? 'bg-forest-night text-lime font-semibold'
                    : 'bg-clinical-white text-forest-night hover:bg-sage-mist'
                }`}
              >
                <span>{translateDayName(dayName, t)}</span>
                <span
                  className={`font-mono text-[10px] ${
                    hasConflict
                      ? 'text-chilli font-semibold'
                      : hasGap
                        ? 'text-turmeric'
                        : isSelected
                          ? 'text-lime/80'
                          : 'text-forest-night/60'
                  }`}
                >
                  {hasGap
                    ? 'gap'
                    : `${doneCount}/${activeSlots.length}`}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Split: Daily Nutrition Panel + 4 Meal Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Persistent Daily Nutrition Panel */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-clinical-white/12 bg-forest-night p-5 text-clinical-white space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-lime">
                  {translateDayName(activeDay, t)}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold">
                  {hideCalories
                    ? t('diet:smartPlanner.weekly.balanceSummaryTitle')
                    : `${formatHealthNumber(plannedKcal, { lang: i18n.language })} kcal`}
                </h2>
                {!hideCalories && (
                  <p className="font-mono text-[11px] text-clinical-white/70">
                    {t('diet:smartPlanner.overview.dailyTarget')}:{' '}
                    {formatHealthNumber(targetKcal, { lang: i18n.language })} kcal
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-expanded={mobilePanelExpanded}
                onClick={() => setMobilePanelExpanded((v) => !v)}
                className="lg:hidden nc-focus-ring-dark inline-flex h-10 w-10 items-center justify-center rounded-full border border-clinical-white/20 text-clinical-white cursor-pointer"
              >
                {mobilePanelExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>

            <div className={`${mobilePanelExpanded ? 'block' : 'hidden'} lg:block space-y-4`}>
              {!hideCalories && (
                <>
                  {/* 1. Calorie Progress Bar with Target Marker */}
                  <div className="space-y-1.5">
                    <div className="relative h-3 w-full overflow-hidden rounded-full bg-dark-surface">
                      <div
                        className="h-full rounded-full bg-lime transition-all"
                        style={{ width: `${Math.min(100, pctKcal)}%` }}
                      />
                    </div>
                    <div className="flex justify-between font-mono text-[10px] text-clinical-white/70">
                      <span>{pctKcal}% of target</span>
                      <span>
                        Completed: {Math.round(completedMacros.kcal)} kcal (
                        {completedMacros.count}/{activeSlots.length})
                      </span>
                    </div>
                  </div>

                  {/* 2. Segmented Macro Bar */}
                  <div className="space-y-2">
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-dark-surface">
                      <div style={{ width: `${pPct}%` }} className="bg-lime" />
                      <div style={{ width: `${cPct}%` }} className="bg-turmeric" />
                      <div style={{ width: `${fPct}%` }} className="bg-clinical-white/60" />
                    </div>

                    <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                      <div>
                        <span className="block text-[10px] text-lime">
                          {t('diet:dailyPlate.protein')}
                        </span>
                        <span>
                          {plannedProt}g ({targets.macroRanges.proteinG.min}–
                          {targets.macroRanges.proteinG.max}g)
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-turmeric">
                          {t('diet:dailyPlate.carbs')}
                        </span>
                        <span>{plannedCarbs}g</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-clinical-white/75">
                          {t('diet:dailyPlate.fat')}
                        </span>
                        <span>{plannedFat}g</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-clinical-white/10 pt-2 font-mono text-xs">
                      <span className="text-clinical-white/75">{t('diet:dailyPlate.fibre')}</span>
                      <span className="text-lime">
                        {plannedFibre != null
                          ? `${plannedFibre} g`
                          : t('diet:foodExplorer.detail.unavailable')}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Partial Data Disclosure */}
              {daySummary?.isPartialData && (
                <div className="rounded-xl border border-clinical-white/15 bg-dark-surface/85 p-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowPartialTooltip((v) => !v)}
                    className="nc-focus-ring-dark flex w-full items-center justify-between font-mono text-turmeric cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1">
                      <Info className="h-3.5 w-3.5" />
                      <span>{t('diet:smartPlanner.card.partialDataLabel')}</span>
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {showPartialTooltip && (
                    <p className="mt-1.5 text-clinical-white/75 leading-relaxed">
                      {t('diet:smartPlanner.card.partialDataTooltip')}
                    </p>
                  )}
                </div>
              )}

              {/* Non-judgmental Guidance when Off Target */}
              {!hideCalories && !daySummary?.withinRelaxedTolerance && (
                <p className="rounded-xl border border-turmeric/40 bg-turmeric/15 px-3 py-2 text-[11px] text-clinical-white">
                  {t('diet:smartPlanner.weekly.offTargetHint')}
                </p>
              )}

              {/* Regeneration Controls with Confirmation */}
              <div className="space-y-2 border-t border-clinical-white/12 pt-3">
                {!confirmRegenMode ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmRegenMode('day')}
                      className="nc-focus-ring-dark inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-clinical-white/20 bg-dark-surface px-3 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{t('diet:smartPlanner.actions.regenerateDay')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRegenMode('week')}
                      className="nc-focus-ring-dark inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-clinical-white/20 bg-dark-surface px-3 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t('diet:smartPlanner.actions.regenerateWeek')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-lime/40 bg-dark-surface p-3 space-y-2 text-xs">
                    <p className="text-clinical-white/85">
                      {confirmRegenMode === 'day'
                        ? t('diet:smartPlanner.weekly.confirmRegenDay', {
                            kept: lockedOrCompletedOnDay,
                          })
                        : t('diet:smartPlanner.weekly.confirmRegenWeek', {
                            kept: totalFixedWeek,
                          })}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (confirmRegenMode === 'day') regenerateDay(activeDay)
                          else generateNewWeekPlan({ preserveFixed: true })
                          setConfirmRegenMode(null)
                        }}
                        className="nc-focus-ring-dark min-h-[38px] rounded-xl bg-lime px-3.5 font-semibold text-forest-night cursor-pointer"
                      >
                        {t('diet:smartPlanner.actions.confirm')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRegenMode(null)}
                        className="nc-focus-ring-dark min-h-[38px] rounded-xl border border-clinical-white/20 px-3 text-clinical-white cursor-pointer"
                      >
                        {t('diet:smartPlanner.actions.cancel')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {dayConflicts.length > 0 && (
            <div className="rounded-2xl border border-chilli/35 bg-chilli/10 p-4 text-xs text-chilli flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {t('diet:smartPlanner.overview.conflictAlert', { count: dayConflicts.length })}
              </span>
            </div>
          )}
        </aside>

        {/* 4 Daily Meal Cards */}
        <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {activeSlots.map((slotId) => (
            <MealSlotCard
              key={`${activeDay}-${slotId}`}
              dayName={activeDay}
              slotId={slotId}
              slotEntry={dayMeals[slotId]}
              hideCalories={hideCalories}
              hasConflict={dayConflicts.some((c) => c.slotId === slotId)}
              onViewRecipe={(recipe, portionMultiplier) =>
                setRecipeModalState({ recipe, portionMultiplier })
              }
              onReplaceMeal={(d, s) => setReplaceContext({ dayName: d, slotId: s })}
              onToggleLock={toggleSlotLock}
              onToggleCompleted={toggleSlotCompleted}
              onChangePortion={(d, s, mult) =>
                changeSlotPortion({ dayName: d, slotId: s, portionMultiplier: mult })
              }
              onEnableRepeats={handleEnableRepeatsAndRegen}
              onOpenSettings={handleOpenSettings}
            />
          ))}
        </div>
      </div>

      {/* Modals / Bottom Sheets */}
      <MealReplacementSheet
        context={replaceContext}
        onClose={() => setReplaceContext(null)}
      />

      <PlannerRecipeSheet
        recipe={recipeModalState?.recipe || null}
        portionMultiplier={recipeModalState?.portionMultiplier || 1}
        hideCalories={hideCalories}
        onClose={() => setRecipeModalState(null)}
      />
    </div>
  )
}
