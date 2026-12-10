import { useState } from 'react'
import { Droplets, Plus, Settings2, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { flOzToMl, mlToFlOz } from '../../utils/unitConversions'

export function WaterTracker({
  dayMetrics,
  waterGoalMl,
  measurementSystem,
  onSetWaterGoalMl,
  onAddWaterMl,
  onRemoveWaterEntry,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')
  const prefersReduced = useReducedMotionPreference()
  const isImperial = measurementSystem === 'imperial'

  const [editingGoal, setEditingGoal] = useState(false)
  const [goalInput, setGoalInput] = useState('')
  const [customAmount, setCustomAmount] = useState('')

  const consumedMl = dayMetrics?.waterMl || 0
  const goalMl = Math.max(250, Number(waterGoalMl) || 2000)
  const pct = Math.min(100, Math.round((consumedMl / goalMl) * 100))

  const displayConsumed = isImperial
    ? `${formatHealthNumber(mlToFlOz(consumedMl, 1), { lang: i18n.language })} fl oz`
    : `${formatHealthNumber(consumedMl, { lang: i18n.language })} ml`

  const displayGoal = isImperial
    ? `${formatHealthNumber(mlToFlOz(goalMl, 0), { lang: i18n.language })} fl oz`
    : `${formatHealthNumber(goalMl, { lang: i18n.language })} ml`

  const quickButtons = isImperial
    ? [
        { label: '+8 fl oz', ml: Math.round(flOzToMl(8)) },
        { label: '+16 fl oz', ml: Math.round(flOzToMl(16)) },
      ]
    : [
        { label: '+250 ml', ml: 250 },
        { label: '+500 ml', ml: 500 },
      ]

  const handleSaveGoal = (e) => {
    e.preventDefault()
    const num = Number(goalInput)
    if (!Number.isFinite(num) || num <= 0) return
    const nextMl = isImperial ? flOzToMl(num) : num
    onSetWaterGoalMl(Math.max(250, Math.round(nextMl)))
    setEditingGoal(false)
    setGoalInput('')
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    const num = Number(customAmount)
    if (!Number.isFinite(num) || num <= 0) return
    const amountMl = isImperial ? flOzToMl(num) : num
    onAddWaterMl(Math.round(amountMl), dayMetrics.dateKey)
    setCustomAmount('')
  }

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Droplets className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('today.waterTitle')}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {isSamplePreview && (
            <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
              Sample Data
            </span>
          )}
          {!isSamplePreview && (
            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              aria-label={t('today.waterGoal')}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/15 px-3 py-1.5 text-xs text-sage-mist hover:border-lime/55 hover:text-lime"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{displayGoal}</span>
            </button>
          )}
        </div>
      </div>

      {editingGoal && !isSamplePreview && (
        <form onSubmit={handleSaveGoal} className="mt-4 flex flex-wrap gap-2">
          <input
            type="number"
            min="1"
            step="any"
            placeholder={isImperial ? 'Goal (fl oz)' : 'Goal (ml)'}
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            className="min-h-[44px] flex-1 rounded-xl border border-clinical-white/20 bg-forest-night px-3 font-mono text-sm text-clinical-white"
          />
          <button
            type="submit"
            className="min-h-[44px] cursor-pointer rounded-xl bg-lime px-4 text-xs font-semibold text-forest-night"
          >
            Save
          </button>
        </form>
      )}

      <div className="mt-5 flex items-end justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
            {t('today.waterConsumed')}
          </span>
          <div className="mt-1 font-mono text-2xl font-bold text-clinical-white">
            {displayConsumed}
          </div>
        </div>
        <div className="text-right font-mono text-xs text-lime">
          {formatHealthNumber(pct, { lang: i18n.language })}% · {t('today.waterGoal')}: {displayGoal}
        </div>
      </div>

      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-forest-night">
        <div
          className="h-full rounded-full bg-lime"
          style={{
            width: `${pct}%`,
            transition: prefersReduced ? 'none' : 'width 400ms ease-out',
          }}
        />
      </div>

      {!isSamplePreview && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {quickButtons.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => onAddWaterMl(btn.ml, dayMetrics.dateKey)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full bg-lime px-4 py-2 font-mono text-xs font-semibold text-forest-night transition-colors hover:bg-clinical-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{btn.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleCustomSubmit} className="mt-3 flex gap-2">
            <input
              type="number"
              min="1"
              step="any"
              placeholder={`${t('today.waterCustomPlaceholder')} (${isImperial ? 'fl oz' : 'ml'})`}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
            />
            <button
              type="submit"
              className="min-h-[44px] shrink-0 cursor-pointer rounded-xl border border-lime/50 bg-lime/15 px-4 text-xs font-semibold text-lime hover:bg-lime/25"
            >
              Add
            </button>
          </form>

          {dayMetrics?.waterEntries?.length > 0 && (
            <ul className="mt-4 max-h-36 space-y-1.5 overflow-y-auto pr-1">
              {dayMetrics.waterEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl border border-clinical-white/10 bg-forest-night/50 px-3 py-1.5 font-mono text-xs text-sage-mist"
                >
                  <span>
                    {isImperial
                      ? `${formatHealthNumber(mlToFlOz(entry.amountMl, 1), { lang: i18n.language })} fl oz`
                      : `${formatHealthNumber(entry.amountMl, { lang: i18n.language })} ml`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveWaterEntry(entry.id)}
                    aria-label="Remove water entry"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sage-mist/70 hover:bg-chilli/20 hover:text-chilli"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <p className="mt-4 text-xs leading-relaxed text-sage-mist/75">
        {t('today.waterNote')}
      </p>
    </div>
  )
}
