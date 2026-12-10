import { useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  RotateCcw,
  ShoppingBasket,
  Trash2,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { GROCERY_CATEGORIES } from '../../../../data/mealIngredients'
import { useGlobalUser } from '../../../../hooks/useGlobalUser'
import { useSmartPlanner } from '../../../../hooks/useSmartPlanner'
import {
  translateDayName,
  translateGroceryCategory,
} from '../../../../i18n/contentTranslator'
import { formatGroceryListAsText } from '../../../../services/planner/groceryConsolidator'

export function GroceryPlannerTab() {
  const { t } = useTranslation(['diet', 'common'])
  const { measurementPreferences } = useGlobalUser()
  const {
    plan,
    consolidatedGrocery,
    plannerSettings,
    groceryState,
    updateSettings,
    toggleGroceryChecked,
    removeGroceryItem,
    restoreRemovedGroceryItems,
    clearCheckedGroceryItems,
    addCustomGroceryItem,
  } = useSmartPlanner()

  const [customName, setCustomName] = useState('')
  const [customQty, setCustomQty] = useState('1')
  const [customUnit, setCustomUnit] = useState('pack')
  const [customCategory, setCustomCategory] = useState('Other Ingredients')
  const [expandedRefs, setExpandedRefs] = useState({})
  const [copiedBanner, setCopiedBanner] = useState(false)

  const handleAddCustom = (e) => {
    e.preventDefault()
    if (!customName.trim()) return
    addCustomGroceryItem({
      name: customName.trim(),
      quantity: Number(customQty) || 1,
      unit: customUnit.trim() || 'unit',
      category: customCategory,
    })
    setCustomName('')
    setCustomQty('1')
  }

  const handleCopyText = async () => {
    const txt = formatGroceryListAsText(consolidatedGrocery)
    if (!txt) return
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(txt)
        setCopiedBanner(true)
        setTimeout(() => setCopiedBanner(false), 2500)
      }
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  }

  if (!plan && consolidatedGrocery.totalCount === 0) {
    return (
      <section className="rounded-3xl border border-forest-night/14 bg-clinical-white p-8 text-center space-y-4">
        <ShoppingBasket className="mx-auto h-10 w-10 text-leaf" />
        <h2 className="font-display text-2xl font-semibold text-forest-night">
          {t('diet:grocery.heading')}
        </h2>
        <p className="mx-auto max-w-md text-xs text-forest-night/75">
          {t('diet:smartPlanner.grocery.emptyNoPlan')}
        </p>
        <Link
          to="/diet-planner"
          className="nc-focus-ring inline-flex min-h-[44px] items-center rounded-full bg-forest-night px-5 py-2 text-xs font-semibold text-lime"
        >
          {t('diet:smartPlanner.actions.generateMyWeek')}
        </Link>
      </section>
    )
  }

  const pctDone =
    consolidatedGrocery.totalCount > 0
      ? Math.round(
          (consolidatedGrocery.purchasedCount / consolidatedGrocery.totalCount) * 100,
        )
      : 0

  return (
    <section className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6">
      {/* Header & Progress */}
      <div className="flex flex-col gap-4 border-b border-forest-night/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            <ShoppingBasket className="h-3.5 w-3.5" />
            <span>
              {t('diet:grocery.eyebrow')} ·{' '}
              {measurementPreferences.system === 'imperial'
                ? t('common:units.imperial')
                : t('common:units.metric')}
            </span>
          </span>
          <h2 className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl">
            {t('diet:grocery.heading')}
          </h2>
          <p className="mt-1 font-mono text-xs text-forest-night/70">
            {t('diet:smartPlanner.grocery.progressText', {
              done: consolidatedGrocery.purchasedCount,
              total: consolidatedGrocery.totalCount,
            })}{' '}
            ({pctDone}%)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-forest-night/18 bg-paper px-4 py-2 text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
          >
            {copiedBanner ? (
              <Check className="h-3.5 w-3.5 text-leaf" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>
              {copiedBanner
                ? t('diet:smartPlanner.grocery.copiedText')
                : t('diet:smartPlanner.grocery.copyList')}
            </span>
          </button>

          {groceryState.checkedIds.length > 0 && (
            <button
              type="button"
              onClick={clearCheckedGroceryItems}
              className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-forest-night/18 bg-paper px-4 py-2 text-xs font-medium text-forest-night hover:border-leaf cursor-pointer"
            >
              <span>{t('diet:smartPlanner.grocery.clearChecked')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toggles */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="inline-flex min-h-[38px] items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(plannerSettings.hidePantryStaples)}
            onChange={(e) => updateSettings({ hidePantryStaples: e.target.checked })}
            className="h-4 w-4 accent-leaf"
          />
          <span>{t('diet:smartPlanner.grocery.hideStaplesToggle')}</span>
        </label>

        <label className="inline-flex min-h-[38px] items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(plannerSettings.hideCompletedMeals)}
            onChange={(e) => updateSettings({ hideCompletedMeals: e.target.checked })}
            className="h-4 w-4 accent-leaf"
          />
          <span>{t('diet:smartPlanner.grocery.hideCompletedToggle')}</span>
        </label>

        {consolidatedGrocery.removedItems.length > 0 && (
          <button
            type="button"
            onClick={() => restoreRemovedGroceryItems(null)}
            className="nc-focus-ring inline-flex min-h-[38px] items-center gap-1 rounded-full bg-sage-mist px-3 font-mono text-xs text-leaf cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>
              {t('diet:smartPlanner.grocery.restoreRemoved', {
                count: consolidatedGrocery.removedItems.length,
              })}
            </span>
          </button>
        )}
      </div>

      {/* Add Custom Item */}
      <form
        onSubmit={handleAddCustom}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-forest-night/12 bg-paper/65 p-4 sm:grid-cols-12"
      >
        <input
          type="text"
          aria-label="Custom grocery item name"
          placeholder={t('diet:grocery.addPlaceholder')}
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          className="nc-focus-ring sm:col-span-4 min-h-[44px] rounded-xl border border-forest-night/16 bg-clinical-white px-3 text-xs text-forest-night"
        />
        <input
          type="number"
          min="0.1"
          step="0.1"
          aria-label="Custom quantity"
          value={customQty}
          onChange={(e) => setCustomQty(e.target.value)}
          className="nc-focus-ring sm:col-span-2 min-h-[44px] rounded-xl border border-forest-night/16 bg-clinical-white px-3 font-mono text-xs text-forest-night"
        />
        <input
          type="text"
          aria-label="Custom unit"
          value={customUnit}
          onChange={(e) => setCustomUnit(e.target.value)}
          className="nc-focus-ring sm:col-span-2 min-h-[44px] rounded-xl border border-forest-night/16 bg-clinical-white px-3 font-mono text-xs text-forest-night"
        />
        <select
          aria-label="Custom category"
          value={customCategory}
          onChange={(e) => setCustomCategory(e.target.value)}
          className="nc-focus-ring sm:col-span-2 min-h-[44px] rounded-xl border border-forest-night/16 bg-clinical-white px-2.5 text-xs text-forest-night"
        >
          {GROCERY_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {translateGroceryCategory(cat, t)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="nc-focus-ring sm:col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-leaf px-3 py-2 text-xs font-semibold text-clinical-white hover:bg-forest-night cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </form>

      {/* Categorized Consolidated Lines with Expandable Meal References */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {consolidatedGrocery.grouped.map((group) => (
          <div
            key={group.category}
            className="rounded-2xl border border-forest-night/12 bg-paper/55 p-4 space-y-3"
          >
            <h3 className="font-display text-base font-semibold text-forest-night border-b border-forest-night/10 pb-2">
              {translateGroceryCategory(group.category, t)} ({group.items.length})
            </h3>

            <ul className="space-y-2">
              {group.items.map((item) => {
                const refsOpen = Boolean(expandedRefs[item.id])
                return (
                  <li
                    key={item.id}
                    className={`rounded-xl border p-2.5 text-xs transition-colors ${
                      item.purchased
                        ? 'border-leaf/30 bg-mint/45'
                        : 'border-forest-night/10 bg-clinical-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex min-h-[38px] flex-1 items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.purchased}
                          onChange={() => toggleGroceryChecked(item.id)}
                          className="mt-1 h-4.5 w-4.5 shrink-0 accent-leaf"
                        />
                        <div className="space-y-0.5">
                          <span
                            className={`block font-medium ${
                              item.purchased
                                ? 'line-through text-forest-night/55'
                                : 'text-forest-night'
                            }`}
                          >
                            {item.name}
                          </span>
                          <span className="font-mono text-[11px] text-leaf">
                            {item.displayQuantity} {item.displayUnit}
                          </span>
                        </div>
                      </label>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.mealRefs?.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedRefs((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            aria-expanded={refsOpen}
                            aria-label={`${t('diet:smartPlanner.grocery.mealsUsingThis')} (${item.mealRefs.length})`}
                            className="nc-focus-ring inline-flex h-8 items-center gap-0.5 rounded-lg border border-forest-night/12 px-2 font-mono text-[10px] text-forest-night/70 cursor-pointer"
                          >
                            <span>{item.mealRefs.length}</span>
                            {refsOpen ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGroceryItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="nc-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-forest-night/55 hover:text-chilli cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {refsOpen && item.mealRefs?.length > 0 && (
                      <ul className="mt-2 space-y-1 border-t border-forest-night/10 pt-2 pl-7 text-[11px] text-forest-night/72">
                        {item.mealRefs.map((ref, idx) => (
                          <li key={idx}>
                            {translateDayName(ref.day, t)} · {t(`diet:dailyPlate.slots.${ref.slotId}`)} ·{' '}
                            {ref.recipeName} ({ref.amount} {ref.unit})
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
