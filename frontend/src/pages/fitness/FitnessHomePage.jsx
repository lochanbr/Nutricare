import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Dumbbell,
  Library,
  Play,
  Sparkles,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { useFitness } from '../../context/FitnessContext'
import { formatHealthNumber } from '../../i18n/localeFormatting'

const JS_WEEKDAY_MAP = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export function FitnessHomePage() {
  const { t, i18n } = useTranslation('fitness')
  const { globalUserProfile, preferences, activePlan, detailedLogs } = useFitness()
  const [mountNow] = useState(() => Date.now())

  const todayKey = JS_WEEKDAY_MAP[new Date(mountNow).getDay()]
  const todayPlanDay = activePlan?.days?.find((d) => d.weekdayKey === todayKey) || null
  const nextWorkoutDay =
    activePlan?.days?.find((d) => !d.isRestDay && d.status !== 'completed') || null

  // Real logged stats for current 7 days (never placeholder numbers)
  const sevenDaysAgo = mountNow - 7 * 24 * 60 * 60 * 1000
  const logsThisWeek = detailedLogs.filter(
    (log) => new Date(log.completedAt).getTime() >= sevenDaysAgo,
  )
  const minutesThisWeek = logsThisWeek.reduce(
    (sum, log) => sum + Number(log.durationMinutes || 0),
    0,
  )
  const plannedDaysCount = activePlan?.days?.filter((d) => !d.isRestDay).length || 0

  const greetingName = globalUserProfile?.name?.trim()

  return (
    <FitnessLayout>
      {/* Hero Greeting */}
      <section className="space-y-2 pt-2">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
          {t('eyebrow')}
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-clinical-white sm:text-4xl">
          {greetingName
            ? t('home.greetingNamed', { name: greetingName })
            : t('home.greetingGeneric')}
        </h1>
        <p className="text-sm text-sage-mist/85 sm:text-base">
          {t('home.summaryLine', {
            goal: t(`goals.${preferences.goal}`, { defaultValue: preferences.goal }),
            level: t(`levels.${preferences.experienceLevel}`, {
              defaultValue: preferences.experienceLevel,
            }),
            env: t(`environments.${preferences.environment}`, {
              defaultValue: preferences.environment,
            }),
          })}
        </p>
      </section>

      {/* First-Time Onboarding OR Active Plan Hero Card */}
      {!activePlan ? (
        <section className="rounded-3xl border border-lime/35 bg-dark-surface p-6 sm:p-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-lime/15 px-3 py-1 font-mono text-xs text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('home.onboardingEyebrow')}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-clinical-white sm:text-3xl">
              {t('home.onboardingTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-sage-mist/85 sm:text-base">
              {t('home.onboardingBody')}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/fitness/trainer"
                className="nc-focus-ring-dark inline-flex min-h-[48px] items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-forest-night hover:bg-clinical-white"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t('home.buildPlanCta')}</span>
              </Link>
              <Link
                to="/fitness/library"
                className="nc-focus-ring-dark inline-flex min-h-[48px] items-center gap-2 rounded-full border border-clinical-white/20 px-5 py-3 text-sm font-semibold text-clinical-white hover:border-lime hover:text-lime"
              >
                <Library className="h-4 w-4" />
                <span>{t('home.browseLibraryCta')}</span>
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-clinical-white/14 bg-dark-surface p-6 sm:p-7">
          {todayPlanDay && !todayPlanDay.isRestDay ? (
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-lime">
                  <Dumbbell className="h-3.5 w-3.5" />
                  <span>{t('home.todayHeroLabel')}</span>
                </span>
                <h2 className="font-display text-2xl font-semibold text-clinical-white sm:text-3xl">
                  {t(`focus.${todayPlanDay.focus}`, { defaultValue: todayPlanDay.focus })}
                </h2>
                <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-sage-mist">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-lime" />
                    <span>
                      ~{formatHealthNumber(todayPlanDay.estimatedMinutes, { lang: i18n.language })}{' '}
                      {t('units.min')}
                    </span>
                  </span>
                  <span>
                    {formatHealthNumber(todayPlanDay.items.length, { lang: i18n.language })}{' '}
                    {t('home.exercisesLabel')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/fitness/session/${encodeURIComponent(todayPlanDay.id)}`}
                  className="nc-focus-ring-dark inline-flex min-h-[48px] items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-forest-night hover:bg-clinical-white"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t('home.startWorkout')}</span>
                </Link>
                <Link
                  to="/fitness/plan"
                  className="nc-focus-ring-dark inline-flex min-h-[48px] items-center gap-2 rounded-full border border-clinical-white/20 px-5 py-3 text-sm font-semibold text-clinical-white hover:border-lime hover:text-lime"
                >
                  <span>{t('home.previewPlan')}</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <span className="inline-flex rounded-full bg-leaf/40 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-lime">
                  {t('home.restDayLabel')}
                </span>
                <h2 className="font-display text-2xl font-semibold text-clinical-white">
                  {t('home.restDayTitle')}
                </h2>
                <p className="text-sm text-sage-mist/85">
                  {nextWorkoutDay
                    ? t('home.nextWorkoutHint', {
                        day: t(`weekdays.${nextWorkoutDay.weekdayKey}`),
                        focus: t(`focus.${nextWorkoutDay.focus}`),
                      })
                    : t('home.restDaySub')}
                </p>
              </div>
              <Link
                to="/fitness/plan"
                className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-2 rounded-full border border-clinical-white/20 px-5 py-2.5 text-sm font-semibold text-clinical-white hover:border-lime hover:text-lime"
              >
                <CalendarDays className="h-4 w-4" />
                <span>{t('nav.plan')}</span>
              </Link>
            </div>
          )}

          {/* 7-Day Visual Strip (Text + Icon + State, never colour-only) */}
          <div className="mt-6 grid grid-cols-7 gap-2 border-t border-clinical-white/10 pt-5">
            {activePlan.days.map((d) => {
              const isToday = d.weekdayKey === todayKey
              const labelStatus = d.isRestDay
                ? t('plan.statusRest')
                : d.status === 'completed'
                  ? t('plan.statusDone')
                  : d.status === 'skipped'
                    ? t('plan.statusSkipped')
                    : t('plan.statusPlanned')

              return (
                <Link
                  key={d.id}
                  to="/fitness/plan"
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 text-center transition-colors ${
                    isToday
                      ? 'border-lime bg-lime/12'
                      : 'border-clinical-white/10 bg-forest-night/55 hover:border-clinical-white/30'
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold text-clinical-white">
                    {t(`weekdaysShort.${d.weekdayKey}`)}
                  </span>
                  {d.status === 'completed' ? (
                    <CheckCircle2 className="h-4 w-4 text-lime" />
                  ) : (
                    <span className="h-2.5 w-2.5 rounded-full bg-clinical-white/25" />
                  )}
                  <span className="font-mono text-[10px] text-sage-mist/80 truncate max-w-full">
                    {labelStatus}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Weekly Real Activity Summary (Never placeholder numbers) */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('home.weeklyWorkoutsMetric')}
          </div>
          {logsThisWeek.length > 0 ? (
            <div className="mt-2 font-mono text-2xl font-bold text-lime">
              {formatHealthNumber(logsThisWeek.length, { lang: i18n.language })}
              {plannedDaysCount > 0
                ? ` / ${formatHealthNumber(plannedDaysCount, { lang: i18n.language })}`
                : ''}
            </div>
          ) : (
            <p className="mt-2 text-xs text-sage-mist/80">{t('home.emptyWeeklyLogs')}</p>
          )}
        </div>

        <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('home.weeklyMinutesMetric')}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-clinical-white">
            {logsThisWeek.length > 0
              ? `${formatHealthNumber(minutesThisWeek, { lang: i18n.language })} ${t('units.min')}`
              : '—'}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('home.quickActions')}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/fitness/library"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-clinical-white/15 px-3 py-1 text-xs text-clinical-white hover:border-lime hover:text-lime"
            >
              <Library className="h-3.5 w-3.5" />
              <span>{t('nav.library')}</span>
            </Link>
            <Link
              to="/fitness/trainer"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-clinical-white/15 px-3 py-1 text-xs text-clinical-white hover:border-lime hover:text-lime"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('home.adjustPlan')}</span>
            </Link>
            <Link
              to="/fitness/progress"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-clinical-white/15 px-3 py-1 text-xs text-lime hover:bg-lime/15"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{t('nav.progress')}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>
    </FitnessLayout>
  )
}
