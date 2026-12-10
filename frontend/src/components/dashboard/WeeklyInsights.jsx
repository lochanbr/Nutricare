import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { mlToFlOz } from '../../utils/unitConversions'

export function WeeklyInsights({
  insights = [],
  measurementSystem,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')
  const isImperial = measurementSystem === 'imperial'

  const formatWater = (mlVal) =>
    isImperial
      ? `${formatHealthNumber(mlToFlOz(mlVal, 1), { lang: i18n.language })} fl oz`
      : `${formatHealthNumber(mlVal, { lang: i18n.language })} ml`

  const renderMessage = (item) => {
    switch (item.type) {
      case 'workouts':
        return t('insights.workouts', {
          count: formatHealthNumber(item.value, { lang: i18n.language }),
          minutes: formatHealthNumber(item.minutes, { lang: i18n.language }),
        })
      case 'meals':
        return t('insights.meals', {
          count: formatHealthNumber(item.value, { lang: i18n.language }),
          avgCalories: formatHealthNumber(item.avgCalories || 0, {
            lang: i18n.language,
          }),
        })
      case 'water_up':
        return t('insights.waterUp', {
          prev: formatWater(item.previousAvgMl),
          curr: formatWater(item.currentAvgMl),
        })
      case 'water_down':
        return t('insights.waterDown', {
          prev: formatWater(item.previousAvgMl),
          curr: formatWater(item.currentAvgMl),
        })
      case 'water_logged':
        return t('insights.waterLogged', {
          count: formatHealthNumber(item.daysCount, { lang: i18n.language }),
        })
      case 'sleep_steady':
        return t('insights.sleepSteady', {
          avg: formatHealthNumber(item.avgHours, { lang: i18n.language }),
          count: formatHealthNumber(item.daysCount, { lang: i18n.language }),
        })
      case 'sleep_varied':
        return t('insights.sleepVaried', {
          avg: formatHealthNumber(item.avgHours, { lang: i18n.language }),
          count: formatHealthNumber(item.daysCount, { lang: i18n.language }),
        })
      case 'incomplete':
        return t('insights.incomplete', {
          count: formatHealthNumber(item.daysCount, { lang: i18n.language }),
        })
      default:
        return ''
    }
  }

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('progress.insightsTitle')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      {insights.length > 0 ? (
        <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {insights.map((ins) => (
            <li
              key={ins.id}
              className="rounded-2xl border border-clinical-white/10 bg-forest-night/65 px-4 py-3.5 text-sm leading-relaxed text-sage-mist"
            >
              {renderMessage(ins)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-clinical-white/20 bg-forest-night/40 p-4 text-sm text-sage-mist/80">
          {t('progress.emptyInsights')}
        </p>
      )}
    </div>
  )
}
