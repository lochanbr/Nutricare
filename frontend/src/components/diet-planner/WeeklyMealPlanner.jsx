import { useState } from 'react'
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronDown,
  Copy,
  RefreshCw,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DAYS_OF_WEEK, MEAL_SLOTS } from '../../data/mealIngredients'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { translateDayName } from '../../i18n/contentTranslator'
import { formatCurrencyAmount } from '../../utils/globalFormatting'
import { getActiveSlotIds } from '../../utils/mealFiltering'
import {
  calculateDailyTotals,
  calculateWeeklyNutritionSummary,
} from '../../utils/mealNutritionCalculations'

export function WeeklyMealPlanner({
  weeklyPlan,
  activeDay,
  preferences,
  customMealPrices = {},
  onSelectDay,
  onSwapMeal,
  onOpenRecipe,
  onRegenerateDay,
  onCopyMealToDay,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const { countryContext } = useGlobalUser()
  const [viewMode, setViewMode] = useState('overview') // 'overview' | 'day'
  const [expandedMobileDay, setExpandedMobileDay] = useState(activeDay)
  const [copyTargets, setCopyTargets] = useState({})
  const [copiedNotice, setCopiedNotice] = useState('')

  const activeSlotIds = getActiveSlotIds(preferences)
  const visibleSlots = MEAL_SLOTS.filter((s) => activeSlotIds.includes(s.id))
  const isIndia = !countryContext.isCountrySelected || countryContext.countryCode === 'IN'

  const calcOpts = { activeSlotIds, customMealPrices }
  const weeklySummary = calculateWeeklyNutritionSummary(weeklyPlan, calcOpts)
  const openedDayMeals = weeklyPlan[activeDay] || {}
  const openedDayTotals = calculateDailyTotals(openedDayMeals, calcOpts)

  const handleOpenDay = (day) => {
    onSelectDay(day)
    setViewMode('day')
  }

  const handleCopy = (slotId, meal) => {
    const targetDay =
      copyTargets[`${activeDay}__${slotId}`] ||
      DAYS_OF_WEEK.find((d) => d !== activeDay) ||
      DAYS_OF_WEEK[0]
    onCopyMealToDay?.(meal, targetDay, slotId)
    setCopiedNotice(`Copied "${meal.name}" to ${targetDay}.`)
  }

  const formatCostSnippet = (totals) => {
    if (totals.mealsWithCustomPrice > 0) {
      return `Your est. ${formatCurrencyAmount(totals.customLocalCost, countryContext.currencyCode)}`
    }
    if (isIndia && totals.mealsWithInrEstimate > 0) {
      return `~₹${totals.estimatedCostInr}`
    }
    return `Fibre ${totals.fibre}g`
  }

  return (
    <section
      aria-labelledby="dp-weekly-heading"
      className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            {t('diet:weekly.eyebrow')}
          </span>
          <h2
            id="dp-weekly-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('diet:weekly.heading')}
          </h2>
          {weeklySummary && (
            <p className="mt-1 font-mono text-xs text-forest-night/65">
              Daily avg: ~{weeklySummary.averageDaily.calories} kcal · P{' '}
              {weeklySummary.averageDaily.protein}g · Fibre{' '}
              {weeklySummary.averageDaily.fibre}g
              {weeklySummary.hasCustomCostData
                ? ` · Weekly custom est. ${formatCurrencyAmount(
                    weeklySummary.totalWeeklyCustomCost,
                    countryContext.currencyCode,
                  )}`
                : isIndia
                  ? ` · Est. weekly INR basket ~₹${weeklySummary.totalWeeklyCostInr}`
                  : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onRegenerateDay?.(activeDay)}
            className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/16 bg-paper px-4 py-2 font-mono text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('diet:weekly.regenerate')} {translateDayName(activeDay, t).slice(0, 3)}</span>
          </button>

          {viewMode === 'day' && (
            <button
              type="button"
              onClick={() => setViewMode('overview')}
              className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/18 bg-paper px-4 py-2 font-mono text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t('diet:weekly.overview')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal quick day selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DAYS_OF_WEEK.map((day) => {
          const isSelected = day === activeDay
          return (
            <button
              key={day}
              type="button"
              onClick={() => handleOpenDay(day)}
              className={`nc-focus-ring min-h-[44px] shrink-0 rounded-full border px-4 py-2 font-mono text-xs transition-colors cursor-pointer ${
                isSelected
                  ? 'border-leaf bg-leaf text-clinical-white font-semibold'
                  : 'border-forest-night/14 bg-paper/75 text-forest-night/80 hover:border-leaf/45'
              }`}
            >
              {day.slice(0, 3)}
            </button>
          )
        })}
      </div>

      {viewMode === 'overview' ? (
        <>
          {/* Desktop 7-Day Grid */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {DAYS_OF_WEEK.map((day) => {
              const dayMeals = weeklyPlan[day] || {}
              const totals = calculateDailyTotals(dayMeals, calcOpts)
              const isCurrent = day === activeDay

              return (
                <div
                  key={day}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                    isCurrent
                      ? 'border-leaf bg-mint/45'
                      : 'border-forest-night/12 bg-paper/65'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-forest-night/10 pb-2">
                      <h3 className="font-display text-lg font-medium text-forest-night">
                        {day}
                      </h3>
                      <span className="font-mono text-xs font-medium text-leaf">
                        {totals.calories} kcal
                      </span>
                    </div>

                    <ul className="mt-3 space-y-2 text-xs">
                      {visibleSlots.map((slot) => {
                        const m = dayMeals[slot.id]
                        return (
                          <li key={slot.id} className="flex flex-col">
                            <span className="font-mono text-[10px] uppercase text-forest-night/50">
                              {slot.label}
                            </span>
                            <span className="truncate font-medium text-forest-night/88">
                              {m ? m.name : '—'}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-forest-night/10 pt-3">
                    <span className="font-mono text-[11px] text-forest-night/65">
                      P {totals.protein}g · {formatCostSnippet(totals)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenDay(day)}
                      className="nc-focus-ring rounded-full px-3 py-1.5 font-mono text-[11px] font-medium text-leaf hover:bg-leaf hover:text-clinical-white transition-colors cursor-pointer"
                    >
                      Manage →
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Mobile Vertical Accordion */}
          <div className="md:hidden space-y-2.5">
            {DAYS_OF_WEEK.map((day) => {
              const dayMeals = weeklyPlan[day] || {}
              const totals = calculateDailyTotals(dayMeals, calcOpts)
              const isOpen = expandedMobileDay === day

              return (
                <div
                  key={day}
                  className="rounded-2xl border border-forest-night/12 bg-paper/65 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpandedMobileDay((prev) => (prev === day ? null : day))
                    }
                    className="nc-focus-ring flex min-h-[52px] w-full items-center justify-between px-4 py-3 text-left cursor-pointer"
                  >
                    <div>
                      <span className="font-display text-base font-medium text-forest-night">
                        {day}
                      </span>
                      <span className="ml-2 font-mono text-xs text-leaf">
                        {totals.calories} kcal · P {totals.protein}g
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-forest-night/70 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="space-y-2.5 border-t border-forest-night/10 bg-clinical-white px-4 py-3.5">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => onRegenerateDay?.(day)}
                          className="nc-focus-ring inline-flex min-h-[38px] items-center gap-1 rounded-full border border-forest-night/15 px-3 py-1 font-mono text-[11px] text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Regenerate Day</span>
                        </button>
                      </div>

                      {visibleSlots.map((slot) => {
                        const m = dayMeals[slot.id]
                        return (
                          <div
                            key={slot.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-forest-night/10 bg-paper/55 p-2.5 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="block font-mono text-[10px] uppercase text-leaf">
                                {slot.label}
                              </span>
                              <button
                                type="button"
                                onClick={() => m && onOpenRecipe(m)}
                                className="truncate font-medium text-forest-night text-left hover:underline cursor-pointer"
                              >
                                {m ? m.name : '—'}
                              </button>
                            </div>
                            {m && (
                              <button
                                type="button"
                                onClick={() => onSwapMeal(day, slot.id, m)}
                                className="nc-focus-ring shrink-0 inline-flex min-h-[40px] items-center gap-1 rounded-full bg-leaf px-3 py-1 font-mono text-[11px] text-clinical-white cursor-pointer"
                              >
                                <ArrowLeftRight className="h-3 w-3" />
                                <span>Replace</span>
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        /* Focused Single-Day View with Copy-to-Another-Day & Regenerate */
        <div className="space-y-4 rounded-2xl border border-leaf/25 bg-paper/75 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-night/10 pb-3">
            <h3 className="font-display text-xl font-medium text-forest-night">
              {activeDay} Meals
            </h3>
            <span className="font-mono text-xs text-leaf">
              {openedDayTotals.calories} kcal · P {openedDayTotals.protein}g · C{' '}
              {openedDayTotals.carbs}g · F {openedDayTotals.fat}g · Fibre{' '}
              {openedDayTotals.fibre}g
            </span>
          </div>

          {copiedNotice && (
            <p className="rounded-xl bg-mint px-3.5 py-2 font-mono text-xs text-leaf">
              {copiedNotice}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleSlots.map((slot) => {
              const meal = openedDayMeals[slot.id]
              const copyKey = `${activeDay}__${slot.id}`
              const defaultCopyDay =
                DAYS_OF_WEEK.find((d) => d !== activeDay) || DAYS_OF_WEEK[0]
              const selectedCopyTarget = copyTargets[copyKey] || defaultCopyDay

              return (
                <div
                  key={slot.id}
                  className="flex flex-col justify-between rounded-2xl border border-forest-night/12 bg-clinical-white p-4 space-y-3"
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-leaf">
                      {slot.label}
                    </span>
                    <h4 className="mt-1 font-display text-lg font-medium text-forest-night">
                      {meal ? meal.name : 'No meal assigned'}
                    </h4>
                    {meal && (
                      <p className="mt-1 font-mono text-xs text-forest-night/68">
                        {meal.calories} kcal · P {meal.protein}g · C {meal.carbs}g · F {meal.fat}g · Fibre {meal.fibre ?? 0}g
                      </p>
                    )}
                  </div>

                  {meal && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(meal)}
                          className="nc-focus-ring min-h-[44px] flex-1 rounded-full border border-forest-night/15 px-3 py-1.5 text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                        >
                          Recipe
                        </button>
                        <button
                          type="button"
                          onClick={() => onSwapMeal(activeDay, slot.id, meal)}
                          className="nc-focus-ring inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full bg-leaf px-3 py-1.5 text-xs font-medium text-clinical-white hover:bg-forest-night cursor-pointer"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          <span>Replace</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 rounded-xl border border-forest-night/10 bg-paper/65 p-1.5">
                        <label
                          htmlFor={`copy-${copyKey}`}
                          className="sr-only"
                        >
                          Copy {meal.name} to day
                        </label>
                        <select
                          id={`copy-${copyKey}`}
                          value={selectedCopyTarget}
                          onChange={(e) =>
                            setCopyTargets((prev) => ({
                              ...prev,
                              [copyKey]: e.target.value,
                            }))
                          }
                          className="nc-focus-ring min-h-[38px] flex-1 rounded-lg border border-forest-night/12 bg-clinical-white px-2 text-xs text-forest-night"
                        >
                          {DAYS_OF_WEEK.filter((d) => d !== activeDay).map((d) => (
                            <option key={d} value={d}>
                              Copy to {d}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleCopy(slot.id, meal)}
                          className="nc-focus-ring inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-forest-night px-3 py-1.5 font-mono text-[11px] font-medium text-lime hover:bg-leaf hover:text-clinical-white cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
