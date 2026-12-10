import { PieChart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber } from '../../i18n/localeFormatting'

export function MacronutrientCard({ dayMetrics, macroTargets, isSamplePreview }) {
  const { t, i18n } = useTranslation('dashboard')
  const prefersReduced = useReducedMotionPreference()

  const items = [
    {
      key: 'protein',
      label: t('today.protein'),
      actual: dayMetrics?.protein || 0,
      target: macroTargets?.protein?.grams || null,
      barColor: '#B7F34A',
    },
    {
      key: 'carbs',
      label: t('today.carbs'),
      actual: dayMetrics?.carbs || 0,
      target: macroTargets?.carbs?.grams || null,
      barColor: '#E9A93B',
    },
    {
      key: 'fat',
      label: t('today.fat'),
      actual: dayMetrics?.fat || 0,
      target: macroTargets?.fats?.grams || null,
      barColor: '#E4EBDC',
    },
    {
      key: 'fibre',
      label: t('today.fibre'),
      actual: dayMetrics?.fibre || 0,
      target: null,
      barColor: '#54C488',
    },
  ]

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <PieChart className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('today.macros')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {items.map((item) => {
          const pct = item.target
            ? Math.min(100, Math.round((item.actual / item.target) * 100))
            : item.actual > 0
              ? 100
              : 0

          return (
            <div key={item.key}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-clinical-white">{item.label}</span>
                <span className="font-mono text-sm text-sage-mist">
                  <strong className="text-clinical-white">
                    {formatHealthNumber(Math.round(item.actual * 10) / 10, { lang: i18n.language })} g
                  </strong>
                  {item.target ? (
                    <span className="text-sage-mist/65">
                      {' '}
                      / {formatHealthNumber(Math.round(item.target), { lang: i18n.language })} g
                    </span>
                  ) : null}
                </span>
              </div>

              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-forest-night">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: item.barColor,
                    transition: prefersReduced ? 'none' : 'width 450ms ease-out',
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
