import { useState } from 'react'
import { Edit2, Eye, EyeOff, Plus, Scale, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatHealthNumber, formatLocaleDate } from '../../i18n/localeFormatting'
import { calculateWeightTrend, getLocalDateKey } from '../../utils/dashboardAnalytics'
import { kgToLbs, lbsToKg } from '../../utils/unitConversions'

export function WeightTracker({
  weightEntries,
  showWeightTracker,
  measurementSystem,
  countryCode,
  onToggleShow,
  onAddWeight,
  onUpdateWeight,
  onRemoveWeight,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation('dashboard')
  const isImperial = measurementSystem === 'imperial'
  const unitLabel = isImperial ? 'lbs' : 'kg'

  const [weightInput, setWeightInput] = useState('')
  const [dateInput, setDateInput] = useState(() => getLocalDateKey())
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')

  const trend = calculateWeightTrend(weightEntries)

  const formatWeight = (kgVal) => {
    if (kgVal == null) return '—'
    const converted = isImperial ? kgToLbs(kgVal) : kgVal
    return `${formatHealthNumber(Math.round(converted * 10) / 10, { lang: i18n.language })} ${unitLabel}`
  }

  const formatDelta = (deltaKg) => {
    if (deltaKg == null) return '—'
    const converted = isImperial ? kgToLbs(deltaKg) : deltaKg
    const rounded = Math.round(converted * 10) / 10
    const prefix = rounded > 0 ? '+' : ''
    return `${prefix}${formatHealthNumber(rounded, { lang: i18n.language })} ${unitLabel}`
  }

  const handleAdd = (e) => {
    e.preventDefault()
    const num = Number(weightInput)
    if (!Number.isFinite(num) || num <= 0) return
    const weightKg = isImperial ? lbsToKg(num) : num
    onAddWeight({
      dateKey: dateInput || getLocalDateKey(),
      weightKg: Math.round(weightKg * 100) / 100,
    })
    setWeightInput('')
  }

  const handleSaveEdit = (id) => {
    const num = Number(editValue)
    if (!Number.isFinite(num) || num <= 0) return
    const weightKg = isImperial ? lbsToKg(num) : num
    onUpdateWeight(id, { weightKg: Math.round(weightKg * 100) / 100 })
    setEditingId(null)
    setEditValue('')
  }

  if (!showWeightTracker) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-clinical-white/12 bg-dark-surface/70 px-6 py-4 text-clinical-white">
        <div className="flex items-center gap-2 text-sm text-sage-mist">
          <Scale className="h-4 w-4 text-lime" />
          <span>{t('progress.weightTitle')}</span>
        </div>
        <button
          type="button"
          onClick={() => onToggleShow(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/20 px-4 py-2 text-xs font-semibold text-clinical-white hover:border-lime hover:text-lime"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{t('progress.showWeight')}</span>
        </button>
      </div>
    )
  }

  const series = trend.series
  const chartMin = series.length ? Math.min(...series.map((s) => s.weightKg)) - 1 : 0
  const chartMax = series.length ? Math.max(...series.map((s) => s.weightKg)) + 1 : 100
  const span = Math.max(2, chartMax - chartMin)

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Scale className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('progress.weightTitle')}
          </h2>
          {isSamplePreview && (
            <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
              Sample Data
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleShow(false)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/18 px-3.5 py-2 text-xs font-medium text-sage-mist hover:border-lime/50 hover:text-lime"
        >
          <EyeOff className="h-3.5 w-3.5" />
          <span>{t('progress.hideWeight')}</span>
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('progress.currentWeight')}
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-clinical-white">
            {formatWeight(trend.currentWeightKg)}
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('progress.previousWeight')}
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-sage-mist">
            {formatWeight(trend.previousWeightKg)}
          </div>
        </div>

        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
            {t('progress.weightChange')}
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-lime">
            {formatDelta(trend.changeKg)}
          </div>
        </div>
      </div>

      {/* SVG Line Chart when >= 2 points */}
      {series.length >= 2 && (
        <div className="mt-5 rounded-2xl border border-clinical-white/10 bg-forest-night/50 p-4">
          <svg
            viewBox="0 0 600 130"
            className="h-32 w-full overflow-visible"
            role="img"
            aria-label="Weight history trend"
          >
            <polyline
              fill="none"
              stroke="#B7F34A"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={series
                .map((pt, idx) => {
                  const x =
                    series.length === 1
                      ? 300
                      : 20 + (idx / (series.length - 1)) * 560
                  const y = 110 - ((pt.weightKg - chartMin) / span) * 90
                  return `${x},${y}`
                })
                .join(' ')}
            />
            {series.map((pt, idx) => {
              const x =
                series.length === 1
                  ? 300
                  : 20 + (idx / (series.length - 1)) * 560
              const y = 110 - ((pt.weightKg - chartMin) / span) * 90
              return (
                <circle
                  key={pt.id}
                  cx={x}
                  cy={y}
                  r="5"
                  fill="#0D2218"
                  stroke="#B7F34A"
                  strokeWidth="2.5"
                />
              )
            })}
          </svg>
        </div>
      )}

      {!isSamplePreview && (
        <form onSubmit={handleAdd} className="mt-5 flex flex-wrap gap-3">
          <input
            type="number"
            min="1"
            step="0.1"
            required
            placeholder={`${t('progress.addWeight')} (${unitLabel})`}
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="min-h-[44px] flex-1 rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
          />
          <input
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="min-h-[44px] rounded-xl border border-clinical-white/18 bg-forest-night px-3 font-mono text-sm text-clinical-white"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t('progress.addWeight')}</span>
          </button>
        </form>
      )}

      {series.length > 0 && (
        <ul className="mt-4 max-h-44 space-y-2 overflow-y-auto pr-1">
          {[...series].reverse().map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-clinical-white/10 bg-forest-night/50 px-3.5 py-2 text-xs"
            >
              <span className="font-mono text-sage-mist">
                {formatLocaleDate(entry.dateKey, {
                  lang: i18n.language,
                  countryCode,
                })}
              </span>

              {editingId === entry.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="h-9 w-24 rounded-lg border border-clinical-white/25 bg-dark-surface px-2 font-mono text-xs text-clinical-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(entry.id)}
                    className="h-9 cursor-pointer rounded-lg bg-lime px-3 font-semibold text-forest-night"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-clinical-white">
                    {formatWeight(entry.weightKg)}
                  </span>
                  {!isSamplePreview && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(entry.id)
                          const val = isImperial
                            ? Math.round(kgToLbs(entry.weightKg) * 10) / 10
                            : entry.weightKg
                          setEditValue(String(val))
                        }}
                        aria-label="Edit weight entry"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sage-mist/70 hover:bg-clinical-white/10 hover:text-lime"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWeight(entry.id)}
                        aria-label="Delete weight entry"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sage-mist/70 hover:bg-chilli/20 hover:text-chilli"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs leading-relaxed text-sage-mist/75">
        {t('progress.weightNeutralNote')}
      </p>
    </div>
  )
}
