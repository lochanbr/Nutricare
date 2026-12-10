import { Award, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber } from '../../i18n/localeFormatting'

export function MilestoneSection({ milestones = [], isSamplePreview }) {
  const { t, i18n } = useTranslation('dashboard')
  const prefersReduced = useReducedMotionPreference()

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Award className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('progress.milestonesTitle')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {milestones.map((m) => {
          const pct = Math.min(100, Math.round((m.progress / m.target) * 100))
          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-4 transition-colors ${
                m.earned
                  ? 'border-lime/55 bg-forest-night/80'
                  : 'border-clinical-white/10 bg-forest-night/45'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-clinical-white">
                  {t(`progress.milestones.${m.id}.title`)}
                </h3>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    m.earned
                      ? 'bg-lime text-forest-night'
                      : 'border border-clinical-white/20 text-sage-mist/40'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-sage-mist/75">
                {t(`progress.milestones.${m.id}.desc`)}
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between font-mono text-[11px] text-sage-mist/80">
                  <span>
                    {formatHealthNumber(m.progress, { lang: i18n.language })} /{' '}
                    {formatHealthNumber(m.target, { lang: i18n.language })}
                  </span>
                  <span className={m.earned ? 'font-bold text-lime' : ''}>
                    {formatHealthNumber(pct, { lang: i18n.language })}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-dark-surface">
                  <div
                    className={`h-full rounded-full ${
                      m.earned ? 'bg-lime' : 'bg-sage-mist/55'
                    }`}
                    style={{
                      width: `${pct}%`,
                      transition: prefersReduced ? 'none' : 'width 400ms ease-out',
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
