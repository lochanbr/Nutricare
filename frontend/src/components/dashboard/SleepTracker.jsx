import { useState } from 'react'
import { Moon, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { calculateSleepDurationHours } from '../../utils/dashboardAnalytics'

export function SleepTracker({ dayMetrics, onSaveSleep, isSamplePreview }) {
  const { t, i18n } = useTranslation('dashboard')
  const prefersReduced = useReducedMotionPreference()

  const existing = dayMetrics?.sleepEntry
  const [bedtime, setBedtime] = useState(existing?.bedtime || '23:00')
  const [wakeTime, setWakeTime] = useState(existing?.wakeTime || '07:00')
  const [quality, setQuality] = useState(existing?.quality || 4)

  const previewDuration = calculateSleepDurationHours(bedtime, wakeTime)
  const displayedDuration =
    dayMetrics?.sleepHours != null ? dayMetrics.sleepHours : previewDuration

  const sleepPct = displayedDuration
    ? Math.min(100, Math.round((displayedDuration / 9) * 100))
    : 0

  const handleSubmit = (e) => {
    e.preventDefault()
    const computed = calculateSleepDurationHours(bedtime, wakeTime)
    if (computed == null) return
    onSaveSleep({
      dateKey: dayMetrics.dateKey,
      bedtime,
      wakeTime,
      durationHours: computed,
      quality,
    })
  }

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Moon className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('today.sleepTitle')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('today.sleepDuration')}
          </span>
          <span className="font-mono text-2xl font-bold text-lime">
            {displayedDuration != null
              ? `${formatHealthNumber(displayedDuration, { lang: i18n.language })} hrs`
              : '—'}
          </span>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-dark-surface">
          <div
            className="h-full rounded-full bg-lime"
            style={{
              width: `${sleepPct}%`,
              transition: prefersReduced ? 'none' : 'width 400ms ease-out',
            }}
          />
        </div>
      </div>

      {!isSamplePreview && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/75">
                {t('today.bedtime')}
              </span>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-sm text-clinical-white"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/75">
                {t('today.wakeTime')}
              </span>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-sm text-clinical-white"
              />
            </label>
          </div>

          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/75">
              {t('today.sleepQuality')}
            </span>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => {
                const active = quality >= rating
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setQuality(rating)}
                    aria-label={`Sleep quality ${rating} out of 5`}
                    className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                      active
                        ? 'border-lime bg-lime/15 text-lime'
                        : 'border-clinical-white/15 bg-forest-night text-sage-mist/50'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${active ? 'fill-lime' : ''}`} />
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[44px] w-full cursor-pointer rounded-full bg-lime px-4 py-2.5 text-sm font-semibold text-forest-night transition-colors hover:bg-clinical-white"
          >
            {t('today.saveSleep')}
          </button>
        </form>
      )}

      <p className="mt-4 text-xs leading-relaxed text-sage-mist/75">
        {t('today.sleepNote')}
      </p>
    </div>
  )
}
