import { Droplets, Moon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber, resolveIntlLocale } from '../../i18n/localeFormatting'
import { mlToFlOz } from '../../utils/unitConversions'

export function SleepTrendChart({
  weeklyAnalytics,
  measurementSystem,
  countryCode,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')
  const prefersReduced = useReducedMotionPreference()
  const isImperial = measurementSystem === 'imperial'

  const days = weeklyAnalytics?.days || []
  const waterGoalMl = weeklyAnalytics?.waterGoalMl || 2000
  const maxWaterMl = Math.max(
    waterGoalMl,
    ...days.map((d) => (d.hasWaterRecord ? d.waterMl : 0)),
    2500,
  )

  const localeTag = resolveIntlLocale(i18n.language, countryCode)
  const formatWeekday = (dateObj) => {
    try {
      return new Intl.DateTimeFormat(localeTag, { weekday: 'short' }).format(dateObj)
    } catch {
      return ''
    }
  }

  const formatWater = (mlVal) => {
    if (mlVal == null) return t('week.notRecorded')
    return isImperial
      ? `${formatHealthNumber(mlToFlOz(mlVal, 1), { lang: i18n.language })} fl oz`
      : `${formatHealthNumber(mlVal, { lang: i18n.language })} ml`
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 7-Day Water Intake Chart */}
      <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
              <Droplets className="h-4.5 w-4.5" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-clinical-white">
              {t('week.waterTrend')}
            </h2>
          </div>

          {isSamplePreview && (
            <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
              Sample Data
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('week.avgIntake')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
              {formatWater(weeklyAnalytics?.averageWaterMl)}
            </div>
          </div>

          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('week.goalDaysHit')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-lime">
              {formatHealthNumber(weeklyAnalytics?.waterGoalDaysHit || 0, {
                lang: i18n.language,
              })}{' '}
              / {formatHealthNumber(7, { lang: i18n.language })}
            </div>
          </div>
        </div>

        <div className="mt-5 grid h-36 grid-cols-7 items-end gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/50 p-4">
          {days.map((d) => {
            const pct = d.hasWaterRecord
              ? Math.max(8, Math.min(100, Math.round((d.waterMl / maxWaterMl) * 100)))
              : 0
            return (
              <div
                key={d.dateKey}
                className="flex h-full flex-col items-center justify-end gap-1.5"
                title={
                  d.hasWaterRecord ? formatWater(d.waterMl) : t('week.notRecorded')
                }
              >
                <div className="flex h-full w-full items-end justify-center">
                  {d.hasWaterRecord ? (
                    <div
                      className={`w-full max-w-[26px] rounded-t-lg ${
                        d.waterMl >= waterGoalMl ? 'bg-lime' : 'bg-lime/55'
                      }`}
                      style={{
                        height: `${pct}%`,
                        transition: prefersReduced ? 'none' : 'height 380ms ease-out',
                      }}
                    />
                  ) : (
                    <div className="h-2.5 w-full max-w-[26px] rounded border border-dashed border-clinical-white/20" />
                  )}
                </div>
                <span className="font-mono text-[11px] text-sage-mist/75">
                  {formatWeekday(d.dateObj)}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 7-Day Sleep Consistency Chart */}
      <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
              <Moon className="h-4.5 w-4.5" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-clinical-white">
              {t('week.sleepTrend')}
            </h2>
          </div>

          {isSamplePreview && (
            <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
              Sample Data
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('week.avgSleep')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-lime">
              {weeklyAnalytics?.averageSleepHours != null
                ? `${formatHealthNumber(weeklyAnalytics.averageSleepHours, { lang: i18n.language })} hrs`
                : t('week.notRecorded')}
            </div>
          </div>

          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
              {t('today.sleepDuration')}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
              {formatHealthNumber(weeklyAnalytics?.recordedSleepDaysCount || 0, {
                lang: i18n.language,
              })}{' '}
              / {formatHealthNumber(7, { lang: i18n.language })}
            </div>
          </div>
        </div>

        <div className="mt-5 grid h-36 grid-cols-7 items-end gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/50 p-4">
          {days.map((d) => {
            const pct = d.hasSleepRecord
              ? Math.max(10, Math.min(100, Math.round((d.sleepHours / 10) * 100)))
              : 0
            return (
              <div
                key={d.dateKey}
                className="flex h-full flex-col items-center justify-end gap-1.5"
                title={
                  d.hasSleepRecord
                    ? `${d.sleepHours} hrs`
                    : t('week.notRecorded')
                }
              >
                <div className="flex h-full w-full items-end justify-center">
                  {d.hasSleepRecord ? (
                    <div
                      className="w-full max-w-[26px] rounded-t-lg bg-sage-mist"
                      style={{
                        height: `${pct}%`,
                        transition: prefersReduced ? 'none' : 'height 380ms ease-out',
                      }}
                    />
                  ) : (
                    <div className="h-2.5 w-full max-w-[26px] rounded border border-dashed border-clinical-white/20" />
                  )}
                </div>
                <span className="font-mono text-[11px] text-sage-mist/75">
                  {formatWeekday(d.dateObj)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
