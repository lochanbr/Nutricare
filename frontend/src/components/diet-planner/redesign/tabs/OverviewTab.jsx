import { useState } from 'react'
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Info,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { DAYS_OF_WEEK } from '../../../../data/mealIngredients'
import { useGlobalUser } from '../../../../hooks/useGlobalUser'
import { useSmartPlanner } from '../../../../hooks/useSmartPlanner'
import { translateDayName } from '../../../../i18n/contentTranslator'
import { formatHealthNumber } from '../../../../i18n/localeFormatting'

export function OverviewTab({ onOpenSettings }) {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const navigate = useNavigate()
  const { globalUserProfile, countryContext } = useGlobalUser()
  const {
    recipesReady,
    plan,
    diagnostics,
    targets,
    plannerSettings,
    conflictSlots,
    setActiveDay,
    generateNewWeekPlan,
    openSettings,
  } = useSmartPlanner()

  const handleOpenSettings = onOpenSettings || openSettings

  const [showCalcDetails, setShowCalcDetails] = useState(false)
  const [showDiagnostics, setShowDiagnostics] = useState(false)

  const hideCalories = Boolean(plannerSettings.hideCalories)
  const greetingName = globalUserProfile.name?.trim()

  const handleGenerateAndOpenWeek = () => {
    generateNewWeekPlan({ preserveFixed: true })
    navigate('/diet-planner/week')
  }

  const handleOpenDay = (dayName) => {
    setActiveDay(dayName)
    navigate(`/diet-planner/week?day=${encodeURIComponent(dayName)}`)
  }

  // Count total completed across week
  const weekStats = (() => {
    if (!plan) return { completedCount: 0, totalSlots: 0 }
    let completedCount = 0
    let totalSlots = 0
    for (const dayName of DAYS_OF_WEEK) {
      for (const s of plan.activeSlots || []) {
        totalSlots += 1
        if (plan.days?.[dayName]?.[s]?.completed) completedCount += 1
      }
    }
    return { completedCount, totalSlots }
  })()

  return (
    <div className="space-y-6">
      {/* Editorial Greeting & Daily Target Header */}
      <section className="rounded-3xl border border-clinical-white/12 bg-forest-night p-5 text-clinical-white sm:p-7 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('diet:smartPlanner.overview.eyebrow')}</span>
            </span>
            <h2 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
              {greetingName
                ? `${t('diet:smartPlanner.overview.welcomeNamed', { name: greetingName })}`
                : t('diet:smartPlanner.overview.welcomeDefault')}
            </h2>
            <p className="text-sm text-clinical-white/78">
              {countryContext.isCountrySelected
                ? `${countryContext.flag} ${countryContext.countryName} · `
                : ''}
              {t(`diet:smartPlanner.goals.${targets.effectiveGoal}`, {
                defaultValue: targets.effectiveGoal,
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleOpenSettings}
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/20 bg-dark-surface px-4 py-2 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t('diet:smartPlanner.actions.settings')}</span>
            </button>

            <button
              type="button"
              disabled={!recipesReady}
              onClick={handleGenerateAndOpenWeek}
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white disabled:opacity-50 cursor-pointer"
            >
              <Calendar className="h-4 w-4" />
              <span>
                {plan
                  ? t('diet:smartPlanner.actions.viewWeeklyPlan')
                  : t('diet:smartPlanner.actions.generateMyWeek')}
              </span>
            </button>
          </div>
        </div>

        {/* Energy & Macro Target Band (hidden cleanly when hideCalories active) */}
        {!hideCalories ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/60">
                {t('diet:smartPlanner.overview.dailyTarget')}
              </span>
              <p className="mt-1 font-mono text-lg font-semibold text-lime">
                {formatHealthNumber(targets.dailyTargetKcal, { lang: i18n.language })} kcal
              </p>
              <span className="font-mono text-[10px] text-clinical-white/60">
                {targets.dailyRange.min}–{targets.dailyRange.max}
              </span>
            </div>

            <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/60">
                {t('diet:dailyPlate.protein')}
              </span>
              <p className="mt-1 font-mono text-lg font-semibold text-clinical-white">
                {targets.macroRanges.proteinG.min}–{targets.macroRanges.proteinG.max}g
              </p>
              <span className="font-mono text-[10px] text-clinical-white/60">
                ~{targets.macroRanges.proteinG.target}g
              </span>
            </div>

            <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/60">
                {t('diet:dailyPlate.carbs')}
              </span>
              <p className="mt-1 font-mono text-lg font-semibold text-clinical-white">
                {targets.macroRanges.carbsG.min}–{targets.macroRanges.carbsG.max}g
              </p>
              <span className="font-mono text-[10px] text-clinical-white/60">45–65%</span>
            </div>

            <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/60">
                {t('diet:dailyPlate.fat')}
              </span>
              <p className="mt-1 font-mono text-lg font-semibold text-clinical-white">
                {targets.macroRanges.fatG.min}–{targets.macroRanges.fatG.max}g
              </p>
              <span className="font-mono text-[10px] text-clinical-white/60">20–35%</span>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-clinical-white/60">
                {t('diet:dailyPlate.fibre')}
              </span>
              <p className="mt-1 font-mono text-lg font-semibold text-clinical-white">
                {targets.macroRanges.fibreG.min}–{targets.macroRanges.fibreG.max}g
              </p>
              <span className="font-mono text-[10px] text-clinical-white/60">
                {t('diet:smartPlanner.overview.dailyGoalSuffix')}
              </span>
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-clinical-white/15 bg-dark-surface/85 px-4 py-3 text-xs text-clinical-white/80">
            {t('diet:smartPlanner.overview.calmBalanceModeNote')}
          </p>
        )}

        {/* Expandable "How this was calculated" Disclosure */}
        <div>
          <button
            type="button"
            aria-expanded={showCalcDetails}
            onClick={() => setShowCalcDetails((v) => !v)}
            className="nc-focus-ring-dark inline-flex min-h-[38px] items-center gap-1.5 font-mono text-xs text-lime hover:underline cursor-pointer"
          >
            <Info className="h-3.5 w-3.5" />
            <span>{t('diet:smartPlanner.overview.howCalculatedTitle')}</span>
            {showCalcDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {showCalcDetails && (
            <div className="mt-2.5 rounded-2xl border border-clinical-white/12 bg-dark-surface/90 p-4 text-xs leading-relaxed text-clinical-white/80 space-y-1.5">
              <p>
                {t('diet:smartPlanner.overview.calcBasisLabel')}:{' '}
                <span className="font-mono text-lime">{targets.basis}</span>
                {targets.bmr && targets.tdee
                  ? ` · BMR ${targets.bmr} kcal · TDEE ${targets.tdee} kcal`
                  : ''}
              </p>
              <p>{t('diet:smartPlanner.overview.calcSafetyRuleNote')}</p>
              {targets.isUsingSafeFallback && (
                <p className="text-turmeric">
                  {t('diet:smartPlanner.overview.incompleteProfileCallout')}{' '}
                  <Link to="/journey" className="underline font-semibold">
                    {t('diet:smartPlanner.settings.editGlobalProfile')}
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Safety & Conflict Notices */}
      {targets.safetyNoticeKeys.length > 0 && (
        <div className="rounded-2xl border border-turmeric/40 bg-turmeric/12 px-4 py-3 text-xs text-forest-night space-y-1">
          {targets.safetyNoticeKeys.map((k) => (
            <p key={k} className="font-medium">
              • {t(`diet:smartPlanner.safetyNotices.${k}`, { defaultValue: k })}
            </p>
          ))}
        </div>
      )}

      {conflictSlots.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-chilli/40 bg-chilli/10 px-4 py-3 text-xs text-chilli"
        >
          <span className="font-semibold">
            {t('diet:smartPlanner.overview.conflictAlert', { count: conflictSlots.length })}
          </span>
          <Link
            to="/diet-planner/week"
            className="font-mono font-semibold underline shrink-0"
          >
            {t('diet:smartPlanner.actions.reviewConflicts')} →
          </Link>
        </div>
      )}

      {/* First-Time Empty Onboarding OR Live Weekly Summary & 7-Day Strip */}
      {!plan ? (
        <section className="rounded-3xl border border-forest-night/14 bg-clinical-white p-6 sm:p-10 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-mist text-leaf">
            <Calendar className="h-7 w-7" />
          </div>
          <div className="mx-auto max-w-xl space-y-2">
            <h3 className="font-display text-2xl font-semibold text-forest-night">
              {t('diet:smartPlanner.overview.firstTimeHeading')}
            </h3>
            <p className="text-sm leading-relaxed text-forest-night/75">
              {t('diet:smartPlanner.overview.firstTimeBody')}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenSettings}
              className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/20 bg-paper px-5 py-2.5 text-xs font-semibold text-forest-night hover:border-leaf cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{t('diet:smartPlanner.overview.reviewPrefsFirst')}</span>
            </button>
            <button
              type="button"
              disabled={!recipesReady}
              onClick={handleGenerateAndOpenWeek}
              className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-forest-night px-6 py-2.5 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t('diet:smartPlanner.actions.generateMyWeek')}</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Weekly Metrics & Quick CTAs */}
          <section className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-semibold text-forest-night">
                  {t('diet:smartPlanner.overview.weeklySummaryHeading')}
                </h3>
                <p className="font-mono text-xs text-forest-night/65">
                  {plan.weeklySummary?.distinctRecipesCount || 0}{' '}
                  {t('diet:smartPlanner.overview.distinctRecipes')} ·{' '}
                  {plan.weeklySummary?.distinctCuisinesCount || 0}{' '}
                  {t('diet:smartPlanner.overview.distinctCuisines')} ·{' '}
                  {weekStats.completedCount}/{weekStats.totalSlots}{' '}
                  {t('diet:dailyPlate.completedSuffix')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to="/diet-planner/week"
                  className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1 rounded-full bg-forest-night px-4 py-2 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white"
                >
                  <span>{t('diet:smartPlanner.actions.todaysMeals')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/diet-planner/grocery"
                  className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1 rounded-full border border-forest-night/18 bg-paper px-4 py-2 text-xs font-semibold text-forest-night hover:border-leaf"
                >
                  <span>{t('diet:smartPlanner.nav.grocery')}</span>
                </Link>
              </div>
            </div>

            {!hideCalories && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-2xl border border-forest-night/10 bg-paper/75 p-3">
                  <span className="font-mono text-[10px] uppercase text-forest-night/60">
                    {t('diet:smartPlanner.overview.avgCalories')}
                  </span>
                  <p className="mt-1 font-mono text-base font-semibold text-forest-night">
                    {plan.weeklySummary?.averageDaily?.energyKcal ?? '—'} kcal
                  </p>
                </div>
                <div className="rounded-2xl border border-forest-night/10 bg-paper/75 p-3">
                  <span className="font-mono text-[10px] uppercase text-forest-night/60">
                    {t('diet:dailyPlate.protein')}
                  </span>
                  <p className="mt-1 font-mono text-base font-semibold text-forest-night">
                    {plan.weeklySummary?.averageDaily?.proteinG ?? '—'} g
                  </p>
                </div>
                <div className="rounded-2xl border border-forest-night/10 bg-paper/75 p-3">
                  <span className="font-mono text-[10px] uppercase text-forest-night/60">
                    {t('diet:dailyPlate.carbs')}
                  </span>
                  <p className="mt-1 font-mono text-base font-semibold text-forest-night">
                    {plan.weeklySummary?.averageDaily?.carbsG ?? '—'} g
                  </p>
                </div>
                <div className="rounded-2xl border border-forest-night/10 bg-paper/75 p-3">
                  <span className="font-mono text-[10px] uppercase text-forest-night/60">
                    {t('diet:dailyPlate.fat')}
                  </span>
                  <p className="mt-1 font-mono text-base font-semibold text-forest-night">
                    {plan.weeklySummary?.averageDaily?.fatG ?? '—'} g
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-2xl border border-forest-night/10 bg-paper/75 p-3">
                  <span className="font-mono text-[10px] uppercase text-forest-night/60">
                    {t('diet:dailyPlate.fibre')}
                  </span>
                  <p className="mt-1 font-mono text-base font-semibold text-forest-night">
                    {plan.weeklySummary?.averageDaily?.fibreG ?? '—'} g
                  </p>
                </div>
              </div>
            )}

            {/* 7-Day Mini Status Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
              {DAYS_OF_WEEK.map((dayName) => {
                const dayMap = plan.days?.[dayName] || {}
                const slots = plan.activeSlots || []
                const doneCount = slots.filter((s) => dayMap[s]?.completed).length
                const gapCount = slots.filter((s) => dayMap[s]?.status === 'gap').length
                const dayKcal = plan.daySummaries?.[dayName]?.display?.energyKcal

                return (
                  <button
                    key={dayName}
                    type="button"
                    onClick={() => handleOpenDay(dayName)}
                    className="nc-focus-ring flex flex-col justify-between rounded-2xl border border-forest-night/12 bg-paper/65 p-3 text-left hover:border-leaf cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-forest-night">
                        {translateDayName(dayName, t)}
                      </p>
                      {!hideCalories && (
                        <p className="mt-1 font-mono text-[11px] text-forest-night/70">
                          {dayKcal != null ? `${dayKcal} kcal` : '—'}
                        </p>
                      )}
                    </div>
                    <span
                      className={`mt-2 inline-block w-fit rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        gapCount > 0
                          ? 'bg-turmeric/20 text-forest-night'
                          : doneCount === slots.length && slots.length > 0
                            ? 'bg-leaf text-clinical-white'
                            : 'bg-sage-mist text-forest-night/75'
                      }`}
                    >
                      {gapCount > 0
                        ? `${gapCount} gap`
                        : `${doneCount}/${slots.length}`}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Inspectable Plan Diagnostics */}
          {diagnostics && (
            <div className="rounded-2xl border border-forest-night/12 bg-clinical-white p-4 text-xs">
              <button
                type="button"
                aria-expanded={showDiagnostics}
                onClick={() => setShowDiagnostics((v) => !v)}
                className="nc-focus-ring flex w-full items-center justify-between font-mono text-forest-night/75 cursor-pointer"
              >
                <span>
                  {t('diet:smartPlanner.overview.diagnosticsToggle')} · {diagnostics.durationMs} ms ·
                  Seed {plan.seed}
                </span>
                {showDiagnostics ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {showDiagnostics && (
                <pre className="mt-3 max-h-56 overflow-auto rounded-xl bg-forest-night p-3 font-mono text-[11px] text-lime">
                  {JSON.stringify(diagnostics, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* Wellbeing, Allergen & Medical Disclosures */}
      <footer className="rounded-3xl border border-forest-night/12 bg-sage-mist/70 p-5 text-xs leading-relaxed text-forest-night/80 space-y-1.5">
        <p className="inline-flex items-center gap-1.5 font-semibold text-forest-night">
          <ShieldAlert className="h-4 w-4 text-leaf" />
          <span>{t('diet:smartPlanner.disclosures.title')}</span>
        </p>
        <p>{t('diet:smartPlanner.disclosures.wellnessNotice')}</p>
        <p>{t('diet:smartPlanner.disclosures.allergenNotice')}</p>
      </footer>
    </div>
  )
}
