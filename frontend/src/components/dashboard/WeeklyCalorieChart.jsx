import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber, resolveIntlLocale } from '../../i18n/localeFormatting'

export function WeeklyCalorieChart({ weeklyAnalytics, countryCode, isSamplePreview }) {
  const { t, i18n } = useTranslation('dashboard')
  const prefersReduced = useReducedMotionPreference()
  const [selectedIdx, setSelectedIdx] = useState(6)

  const days = weeklyAnalytics?.days || []
  const target = weeklyAnalytics?.targetCalories
  const maxVal = Math.max(
    target || 0,
    ...days.map((d) => (d.hasMealRecord ? d.calories : 0)),
    2200,
  )

  const localeTag = resolveIntlLocale(i18n.language, countryCode)
  const formatWeekday = (dateObj) => {
    try {
      return new Intl.DateTimeFormat(localeTag, { weekday: 'short' }).format(dateObj)
    } catch {
      return ''
    }
  }

  const selectedDay = days[selectedIdx] || days[days.length - 1]

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <BarChart3 className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('week.calorieTrend')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      {/* Stat Strip */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('week.avgIntake')}
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-lime">
            {weeklyAnalytics?.averageCalories != null
              ? `${formatHealthNumber(weeklyAnalytics.averageCalories, { lang: i18n.language })} kcal`
              : t('week.notRecorded')}
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('week.highestDay')}
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
            {weeklyAnalytics?.highestCalorieDay
              ? `${formatHealthNumber(weeklyAnalytics.highestCalorieDay.calories, { lang: i18n.language })} kcal`
              : t('week.notRecorded')}
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('week.lowestDay')}
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-clinical-white">
            {weeklyAnalytics?.lowestCalorieDay
              ? `${formatHealthNumber(weeklyAnalytics.lowestCalorieDay.calories, { lang: i18n.language })} kcal`
              : t('week.notRecorded')}
          </div>
        </div>
      </div>

      {/* Accessible 7-day SVG / Interactive Bar Visualization */}
      <div className="mt-6 rounded-2xl border border-clinical-white/10 bg-forest-night/50 p-4">
        <div className="relative h-44 w-full">
          {target ? (
            <div
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-lime/45"
              style={{
                bottom: `${Math.min(94, Math.round((target / maxVal) * 100))}%`,
              }}
            >
              <span className="float-right -mt-4 rounded bg-dark-surface/90 px-1.5 font-mono text-[10px] text-lime">
                Target ~{formatHealthNumber(Math.round(target), { lang: i18n.language })}
              </span>
            </div>
          ) : null}

          <div className="grid h-full grid-cols-7 items-end gap-2 sm:gap-3">
            {days.map((d, idx) => {
              const barPct = d.hasMealRecord
                ? Math.max(8, Math.min(96, Math.round((d.calories / maxVal) * 100)))
                : 0
              const isSelected = selectedIdx === idx

              return (
                <button
                  key={d.dateKey}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-label={`${formatWeekday(d.dateObj)}: ${
                    d.hasMealRecord ? `${d.calories} kcal` : t('week.notRecorded')
                  }`}
                  className="group flex h-full cursor-pointer flex-col items-center justify-end gap-1.5 focus:outline-none"
                >
                  <div className="flex h-full w-full items-end justify-center">
                    {d.hasMealRecord ? (
                      <div
                        className={`w-full max-w-[34px] rounded-t-xl ${
                          isSelected
                            ? 'bg-lime ring-2 ring-clinical-white/70'
                            : 'bg-lime/70 group-hover:bg-lime'
                        }`}
                        style={{
                          height: `${barPct}%`,
                          transition: prefersReduced ? 'none' : 'height 380ms ease-out',
                        }}
                      />
                    ) : (
                      <div
                        className={`h-3 w-full max-w-[34px] rounded-md border border-dashed ${
                          isSelected
                            ? 'border-clinical-white/70 bg-clinical-white/10'
                            : 'border-clinical-white/20 bg-transparent'
                        }`}
                      />
                    )}
                  </div>
                  <span
                    className={`font-mono text-[11px] ${
                      isSelected ? 'font-bold text-lime' : 'text-sage-mist/75'
                    }`}
                  >
                    {formatWeekday(d.dateObj)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {selectedDay && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-clinical-white/10 pt-3 font-mono text-xs text-sage-mist">
            <span>{selectedDay.dateKey}</span>
            <span className="font-semibold text-clinical-white">
              {selectedDay.hasMealRecord
                ? `${formatHealthNumber(selectedDay.calories, { lang: i18n.language })} kcal (${formatHealthNumber(selectedDay.meals.length, { lang: i18n.language })} logged)`
                : t('week.notRecorded')}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
