import { useState } from 'react'
import { Flame, Plus, Trash2, UtensilsCrossed } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { formatHealthNumber } from '../../i18n/localeFormatting'

export function DailyEnergyCard({
  dayMetrics,
  targetCalories,
  onAddQuickMeal,
  onRemoveMeal,
  isSamplePreview,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common'])
  const prefersReduced = useReducedMotionPreference()
  const [showQuickForm, setShowQuickForm] = useState(false)
  const [mealName, setMealName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [fibre, setFibre] = useState('')

  const consumed = dayMetrics?.calories || 0
  const hasTarget = Number.isFinite(Number(targetCalories)) && targetCalories > 0
  const remaining = hasTarget ? Math.round(targetCalories - consumed) : null
  const pct = hasTarget ? Math.min(100, Math.round((consumed / targetCalories) * 100)) : 0

  const radius = 64
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference

  const handleQuickSubmit = (e) => {
    e.preventDefault()
    if (!mealName.trim() || !Number(calories)) return
    onAddQuickMeal({
      dateKey: dayMetrics.dateKey,
      slotId: 'quick',
      mealId: 'manual',
      name: mealName.trim(),
      calories: Math.max(0, Number(calories) || 0),
      protein: Math.max(0, Number(protein) || 0),
      carbs: Math.max(0, Number(carbs) || 0),
      fat: Math.max(0, Number(fat) || 0),
      fibre: Math.max(0, Number(fibre) || 0),
    })
    setMealName('')
    setCalories('')
    setProtein('')
    setCarbs('')
    setFat('')
    setFibre('')
    setShowQuickForm(false)
  }

  return (
    <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 text-clinical-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
            <Flame className="h-4.5 w-4.5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-clinical-white">
            {t('dashboard:today.dailyEnergy')}
          </h2>
        </div>

        {isSamplePreview && (
          <span className="rounded-full border border-turmeric/50 bg-turmeric/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-turmeric">
            Sample Data
          </span>
        )}
      </div>

      {/* Ring + Target / Consumed / Remaining Breakdown */}
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex shrink-0 items-center justify-center">
          <svg
            width="160"
            height="160"
            viewBox="0 0 160 160"
            role="img"
            aria-label={`${t('dashboard:today.dailyEnergy')}: ${consumed} kcal`}
          >
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="rgba(228, 235, 220, 0.14)"
              strokeWidth="12"
            />
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="#B7F34A"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={hasTarget ? strokeDashoffset : circumference}
              transform="rotate(-90 80 80)"
              style={{
                transition: prefersReduced ? 'none' : 'stroke-dashoffset 500ms ease-out',
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
{formatHealthNumber(consumed, { lang: i18n.language })}
            <span className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/75">
              kcal
            </span>
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-1">
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 px-4 py-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-sage-mist/70">
              {t('dashboard:today.estimatedTarget')}
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-clinical-white">
              {hasTarget ? (
                `${formatHealthNumber(Math.round(targetCalories), { lang: i18n.language })} kcal`
              ) : (
                <Link to="/journey" className="text-sm text-lime underline hover:text-clinical-white">
                  {t('dashboard:today.noTarget')}
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 px-4 py-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
                {t('dashboard:today.consumed')}
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-lime">
                {formatHealthNumber(consumed, { lang: i18n.language })} kcal
              </div>
            </div>

            <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/60 px-4 py-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/70">
                {t('dashboard:today.remaining')}
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-clinical-white">
                {hasTarget
                  ? `${formatHealthNumber(remaining, { lang: i18n.language })} kcal`
                  : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logged Meals List or Empty State */}
      <div className="mt-6 border-t border-clinical-white/10 pt-5">
        {dayMetrics?.meals?.length > 0 ? (
          <ul className="space-y-2.5">
            {dayMetrics.meals.map((meal) => (
              <li
                key={meal.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-clinical-white/10 bg-forest-night/55 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-clinical-white">
                    {meal.name}
                  </p>
                  <p className="font-mono text-[11px] text-sage-mist/75">
                    {formatHealthNumber(Math.round(meal.calories || 0), { lang: i18n.language })} kcal · P{' '}
                    {formatHealthNumber(Math.round(meal.protein || 0), { lang: i18n.language })}g · C{' '}
                    {formatHealthNumber(Math.round(meal.carbs || 0), { lang: i18n.language })}g · F{' '}
                    {formatHealthNumber(Math.round(meal.fat || 0), { lang: i18n.language })}g
                  </p>
                </div>
                {!isSamplePreview && (
                  <button
                    type="button"
                    onClick={() => onRemoveMeal(meal.id)}
                    aria-label={`Remove ${meal.name}`}
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-sage-mist/70 transition-colors hover:bg-chilli/20 hover:text-chilli"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-clinical-white/20 bg-forest-night/40 p-4 text-center">
            <p className="text-sm font-semibold text-clinical-white">
              {t('dashboard:today.emptyMealsTitle')}
            </p>
            <p className="mt-1 text-xs text-sage-mist/75">
              {t('dashboard:today.emptyMealsBody')}
            </p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            to="/diet-planner"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/20 px-4 py-2 text-xs font-semibold text-clinical-white transition-colors hover:border-lime hover:text-lime"
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            <span>{t('dashboard:today.openDietPlanner')}</span>
          </Link>

          {!isSamplePreview && (
            <button
              type="button"
              onClick={() => setShowQuickForm((v) => !v)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-lime/15 px-4 py-2 text-xs font-semibold text-lime transition-colors hover:bg-lime/25"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('dashboard:today.quickLogMeal')}</span>
            </button>
          )}
        </div>

        {showQuickForm && !isSamplePreview && (
          <form
            onSubmit={handleQuickSubmit}
            className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-clinical-white/15 bg-forest-night/80 p-4 sm:grid-cols-3"
          >
            <input
              type="text"
              required
              placeholder="Meal name (e.g. Oats & Almonds)"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              className="col-span-2 min-h-[44px] rounded-xl border border-clinical-white/20 bg-dark-surface px-3 text-sm text-clinical-white placeholder:text-sage-mist/50 sm:col-span-3"
            />
            <input
              type="number"
              min="0"
              required
              placeholder="kcal *"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="min-h-[44px] rounded-xl border border-clinical-white/20 bg-dark-surface px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Protein (g)"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              className="min-h-[44px] rounded-xl border border-clinical-white/20 bg-dark-surface px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Carbs (g)"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              className="min-h-[44px] rounded-xl border border-clinical-white/20 bg-dark-surface px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Fat (g)"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              className="min-h-[44px] rounded-xl border border-clinical-white/20 bg-dark-surface px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder="Fibre (g)"
              value={fibre}
              onChange={(e) => setFibre(e.target.value)}
              className="min-h-[44px] rounded-xl border border-clinical-white/20 bg-dark-surface px-3 font-mono text-sm text-clinical-white placeholder:text-sage-mist/50"
            />
            <button
              type="submit"
              className="min-h-[44px] cursor-pointer rounded-xl bg-lime px-4 font-semibold text-forest-night hover:bg-clinical-white"
            >
              Add
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
