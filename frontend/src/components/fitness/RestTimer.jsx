import { useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { useTranslation } from 'react-i18next'

function beepSoftly() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 520
    gain.gain.value = 0.08
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.14)
  } catch {
    // Ignore audio context block
  }
}

/**
 * Timestamp-based Rest Timer.
 * Computes remaining seconds from `Date.now()` so background tab throttling or
 * screen locks never drift the countdown, and isolates ticker state inside this component.
 */
export function RestTimer({
  initialSeconds = 45,
  onComplete,
  onSkip,
}) {
  const { t } = useTranslation('fitness')
  const [totalMs, setTotalMs] = useState(() => Math.max(5, initialSeconds) * 1000)
  const [remainingMs, setRemainingMs] = useState(() => Math.max(5, initialSeconds) * 1000)
  const [paused, setPaused] = useState(false)
  const [soundCue, setSoundCue] = useState(false)
  const [milestoneMsg, setMilestoneMsg] = useState('')

  const endTimestampRef = useRef(null)
  const completedRef = useRef(false)
  const remainingRef = useRef(Math.max(5, initialSeconds) * 1000)

  useEffect(() => {
    endTimestampRef.current = Date.now() + Math.max(5, initialSeconds) * 1000
  }, [initialSeconds])

  useEffect(() => {
    if (paused) return undefined
    endTimestampRef.current = Date.now() + remainingRef.current

    const interval = window.setInterval(() => {
      const left = Math.max(0, endTimestampRef.current - Date.now())
      remainingRef.current = left
      setRemainingMs(left)

      const secLeft = Math.ceil(left / 1000)
      if (secLeft === 10) setMilestoneMsg(t('session.restTenSeconds'))
      else if (secLeft === 0 && !completedRef.current) {
        completedRef.current = true
        setMilestoneMsg(t('session.restDone'))
        if (soundCue) beepSoftly()
        window.clearInterval(interval)
        onComplete?.()
      }
    }, 200)

    return () => window.clearInterval(interval)
  }, [paused, onComplete, soundCue, t])

  const adjustSeconds = (deltaSec) => {
    const nextMs = Math.max(5000, remainingRef.current + deltaSec * 1000)
    remainingRef.current = nextMs
    endTimestampRef.current = Date.now() + nextMs
    setRemainingMs(nextMs)
    setTotalMs((prev) => Math.max(prev, nextMs))
  }

  const secondsLeft = Math.ceil(remainingMs / 1000)
  const pct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0

  return (
    <div className="rounded-3xl border border-lime/40 bg-dark-surface p-5 text-clinical-white">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-widest text-lime">
          {t('session.restCountdown')}
        </span>
        <button
          type="button"
          aria-pressed={soundCue}
          onClick={() => setSoundCue((v) => !v)}
          className="nc-focus-ring-dark inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border border-clinical-white/15 px-3 py-1 font-mono text-[11px] text-sage-mist hover:border-lime"
        >
          {soundCue ? <Volume2 className="h-3.5 w-3.5 text-lime" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span>{t('session.soundCue')}</span>
        </button>
      </div>

      {/* Live region announces milestones ONLY (not every tick) */}
      <div aria-live="polite" className="sr-only">
        {milestoneMsg}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="font-mono text-5xl font-bold tracking-tight text-clinical-white">
          {secondsLeft}s
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => adjustSeconds(-15)}
            className="min-h-[44px] min-w-[54px] cursor-pointer rounded-2xl border border-clinical-white/20 px-3 font-mono text-xs font-semibold text-clinical-white hover:border-lime"
          >
            -15s
          </button>
          <button
            type="button"
            onClick={() => adjustSeconds(15)}
            className="min-h-[44px] min-w-[54px] cursor-pointer rounded-2xl border border-clinical-white/20 px-3 font-mono text-xs font-semibold text-clinical-white hover:border-lime"
          >
            +15s
          </button>
        </div>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-forest-night">
        <div
          className="h-full rounded-full bg-lime transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-clinical-white/20 bg-forest-night px-4 text-sm font-semibold text-clinical-white hover:border-lime"
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          <span>{paused ? t('session.resume') : t('session.pause')}</span>
        </button>

        <button
          type="button"
          onClick={onSkip}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-lime px-4 text-sm font-semibold text-forest-night hover:bg-clinical-white"
        >
          <SkipForward className="h-4 w-4" />
          <span>{t('session.skipRest')}</span>
        </button>
      </div>
    </div>
  )
}
