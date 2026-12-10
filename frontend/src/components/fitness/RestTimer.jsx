import { SkipForward, Timer } from 'lucide-react'
import { useTranslation } from 'react-i18next'

function formatSeconds(sec) {
  const safe = Math.max(0, Math.floor(sec))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function RestTimer({
  isResting,
  remainingSeconds,
  defaultRestSeconds,
  onStartRest,
  onSkipRest,
  onAddSeconds,
}) {
  const { t } = useTranslation('fitness')
  return (
    <div
      aria-live="polite"
      className={`rounded-2xl border p-4 transition-colors ${
        isResting
          ? 'border-lime bg-leaf/25 text-clinical-white'
          : 'border-clinical-white/14 bg-dark-surface/80 text-clinical-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-night text-lime">
            <Timer className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-lime">
              {isResting ? t('session.restCountdown') : t('session.recoveryInterval')}
            </span>
            <span className="font-mono text-2xl font-semibold tabular-nums text-clinical-white">
              {formatSeconds(isResting ? remainingSeconds : defaultRestSeconds)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isResting ? (
            <button
              type="button"
              onClick={onStartRest}
              className="nc-focus-ring-dark min-h-[44px] rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors cursor-pointer"
            >
              {t('session.startRest')} ({defaultRestSeconds}s)
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onAddSeconds(15)}
                className="nc-focus-ring-dark min-h-[44px] rounded-full border border-clinical-white/25 px-3.5 py-2 font-mono text-xs text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={onSkipRest}
                className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{t('session.skipRest')}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
