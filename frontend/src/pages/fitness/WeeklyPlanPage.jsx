import { useState } from 'react'
import { ArrowRightLeft, CalendarDays, Clock, Play, RefreshCw, SkipForward, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { useFitness } from '../../context/FitnessContext'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { estimateSessionDurationMinutes } from '../../utils/fitness/workoutGenerator'

const JS_WEEKDAY_MAP = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export function WeeklyPlanPage() {
  const { t, i18n } = useTranslation('fitness')
  const { catalogState, activePlan, savePlan, preferences, generateAndPreviewPlan } =
    useFitness()
  const [swapState, setSwapState] = useState(null) // { dayId, itemIndex, currentItem }

  const todayKey = JS_WEEKDAY_MAP[new Date().getDay()]

  if (!activePlan) {
    return (
      <FitnessLayout>
        <div className="rounded-3xl border border-clinical-white/14 bg-dark-surface p-8 text-center space-y-4">
          <CalendarDays className="mx-auto h-8 w-8 text-lime" />
          <h1 className="font-display text-2xl font-semibold text-clinical-white">
            {t('plan.emptyTitle')}
          </h1>
          <p className="mx-auto max-w-md text-sm text-sage-mist/80">{t('plan.emptyBody')}</p>
          <Link
            to="/fitness/trainer"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-lime px-6 py-2.5 text-sm font-semibold text-forest-night hover:bg-clinical-white"
          >
            <Sparkles className="h-4 w-4" />
            <span>{t('home.buildPlanCta')}</span>
          </Link>
        </div>
      </FitnessLayout>
    )
  }

  const exerciseLookup = new Map(catalogState.exercises.map((e) => [e.id, e]))

  const handleStatusChange = (dayId, nextStatus) => {
    const nextPlan = {
      ...activePlan,
      days: activePlan.days.map((d) => (d.id === dayId ? { ...d, status: nextStatus } : d)),
    }
    savePlan(nextPlan)
  }

  const handleConfirmSwap = (replacementEx) => {
    if (!swapState || !replacementEx) return
    const nextPlan = {
      ...activePlan,
      days: activePlan.days.map((d) => {
        if (d.id !== swapState.dayId) return d
        const nextItems = d.items.map((item, idx) =>
          idx === swapState.itemIndex
            ? {
                ...item,
                exerciseId: replacementEx.id,
                exerciseName: replacementEx.name,
                primaryMuscles: replacementEx.primaryMuscles,
                difficulty: replacementEx.difficulty,
              }
            : item,
        )
        return {
          ...d,
          items: nextItems,
          estimatedMinutes: estimateSessionDurationMinutes(nextItems),
        }
      }),
    }
    savePlan(nextPlan)
    setSwapState(null)
  }

  const swapCandidates = swapState
    ? (swapState.currentItem.alternativeIds || [])
        .map((id) => exerciseLookup.get(id))
        .filter(Boolean)
    : []

  return (
    <FitnessLayout>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
            {t('plan.eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-clinical-white sm:text-4xl">
            {t('plan.heading')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => savePlan(generateAndPreviewPlan(preferences, String(Date.now())))}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/20 px-4 py-2 text-xs font-semibold text-clinical-white hover:border-lime hover:text-lime"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('trainer.regenerate')}</span>
          </button>
          <Link
            to="/fitness/trainer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white"
          >
            <span>{t('home.adjustPlan')}</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {activePlan.days.map((day) => {
          const isToday = day.weekdayKey === todayKey
          return (
            <article
              key={day.id}
              className={`rounded-3xl border p-5 sm:p-6 ${
                isToday
                  ? 'border-lime/65 bg-dark-surface'
                  : 'border-clinical-white/12 bg-dark-surface/85'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-lime">
                      {t(`weekdays.${day.weekdayKey}`)}
                    </span>
                    {isToday && (
                      <span className="rounded-full bg-lime px-2.5 py-0.5 font-mono text-[10px] font-bold text-forest-night">
                        {t('plan.todayBadge')}
                      </span>
                    )}
                    <span className="rounded-full border border-clinical-white/15 px-2.5 py-0.5 font-mono text-[10px] text-sage-mist">
                      {day.isRestDay
                        ? t('plan.statusRest')
                        : day.status === 'completed'
                          ? t('plan.statusDone')
                          : day.status === 'skipped'
                            ? t('plan.statusSkipped')
                            : t('plan.statusPlanned')}
                    </span>
                  </div>

                  <h2 className="mt-1.5 font-display text-xl font-semibold text-clinical-white">
                    {day.isRestDay
                      ? t('home.restDayLabel')
                      : t(`focus.${day.focus}`, { defaultValue: day.focus })}
                  </h2>

                  {!day.isRestDay && (
                    <p className="mt-1 flex items-center gap-3 font-mono text-xs text-sage-mist">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-lime" />
                        ~{formatHealthNumber(day.estimatedMinutes, { lang: i18n.language })}{' '}
                        {t('units.min')}
                      </span>
                      <span>
                        {formatHealthNumber(day.items.length, { lang: i18n.language })}{' '}
                        {t('home.exercisesLabel')}
                      </span>
                    </p>
                  )}
                </div>

                {!day.isRestDay && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/fitness/session/${encodeURIComponent(day.id)}`}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{t('home.startWorkout')}</span>
                    </Link>
                    {day.status !== 'skipped' && day.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(day.id, 'skipped')}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-full border border-clinical-white/18 px-3 py-1.5 text-xs text-sage-mist hover:border-clinical-white/40"
                      >
                        <SkipForward className="h-3.5 w-3.5" />
                        <span>{t('plan.skipDay')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {!day.isRestDay && day.items?.length > 0 && (
                <ul className="mt-4 grid grid-cols-1 gap-2.5 border-t border-clinical-white/10 pt-4 md:grid-cols-2">
                  {day.items.map((item, idx) => (
                    <li
                      key={`${day.id}-${item.id}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-clinical-white/10 bg-forest-night/60 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] uppercase text-lime">
                            {t(`roles.${item.role}`, { defaultValue: item.role })}
                          </span>
                          <Link
                            to={`/fitness/exercise/${encodeURIComponent(item.exerciseId)}`}
                            className="truncate text-sm font-semibold text-clinical-white hover:text-lime underline-offset-2 hover:underline"
                          >
                            {item.exerciseName}
                          </Link>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-sage-mist/80">
                          {formatHealthNumber(item.sets, { lang: i18n.language })} × {item.reps} ·{' '}
                          {item.restSeconds}s {t('units.rest')}
                        </p>
                      </div>

                      {item.alternativeIds?.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSwapState({ dayId: day.id, itemIndex: idx, currentItem: item })
                          }
                          aria-label={`${t('plan.swap')} ${item.exerciseName}`}
                          className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-full border border-clinical-white/15 px-3 py-1 text-xs text-sage-mist hover:border-lime hover:text-lime"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5" />
                          <span>{t('plan.swap')}</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )
        })}
      </div>

      {/* Inline Swap Bottom-Sheet / Modal */}
      {swapState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('plan.swapModalTitle')}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-night/80 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border border-clinical-white/15 bg-dark-surface p-6 text-clinical-white space-y-4">
            <h3 className="font-display text-xl font-semibold">
              {t('plan.swapModalTitle')}: {swapState.currentItem.exerciseName}
            </h3>
            <ul className="space-y-2 max-h-72 overflow-y-auto">
              {swapCandidates.map((alt) => (
                <li key={alt.id}>
                  <button
                    type="button"
                    onClick={() => handleConfirmSwap(alt)}
                    className="flex min-h-[52px] w-full cursor-pointer items-center justify-between rounded-2xl border border-clinical-white/15 bg-forest-night/70 px-4 py-3 text-left hover:border-lime"
                  >
                    <div>
                      <div className="text-sm font-semibold text-clinical-white">{alt.name}</div>
                      <div className="font-mono text-[11px] text-sage-mist/80">
                        {t(`levels.${alt.difficulty}`, { defaultValue: alt.difficulty })} ·{' '}
                        {alt.equipment.map((e) => t(`equipment.${e}`, { defaultValue: e })).join(', ')}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-lime">
                      {t('actions.select')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setSwapState(null)}
              className="min-h-[44px] w-full cursor-pointer rounded-full border border-clinical-white/20 text-xs font-semibold text-clinical-white hover:bg-clinical-white/10"
            >
              {t('actions.cancel')}
            </button>
          </div>
        </div>
      )}
    </FitnessLayout>
  )
}
