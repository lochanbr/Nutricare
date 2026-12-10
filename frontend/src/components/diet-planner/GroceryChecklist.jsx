import { useState } from 'react'
import { ChevronDown, Plus, RotateCcw, ShoppingBasket, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GROCERY_CATEGORIES } from '../../data/mealIngredients'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { translateGroceryCategory } from '../../i18n/contentTranslator'
import { formatCurrencyAmount } from '../../utils/globalFormatting'
import { groupGroceryItemsByCategory } from '../../utils/groceryListGenerator'
import { formatRecipeMeasurement } from '../../utils/unitConversions'

export function GroceryChecklist({
  items,
  weeklySummary,
  onTogglePurchased,
  onUpdateQuantity,
  onRemoveItem,
  onAddCustomItem,
  onResetChecklist,
}) {
  const { t } = useTranslation(['diet', 'common'])
  const { countryContext, measurementPreferences } = useGlobalUser()
  const [customName, setCustomName] = useState('')
  const [customQty, setCustomQty] = useState('1')
  const [customUnit, setCustomUnit] = useState('pack')
  const [customCategory, setCustomCategory] = useState('Other Ingredients')
  const [openCategories, setOpenCategories] = useState(() =>
    Object.fromEntries(GROCERY_CATEGORIES.map((c) => [c, true])),
  )

  const grouped = groupGroceryItemsByCategory(items)
  const purchasedCount = items.filter((item) => item.purchased).length
  const isIndia = !countryContext.isCountrySelected || countryContext.countryCode === 'IN'

  const handleAdd = (e) => {
    e.preventDefault()
    if (!customName.trim()) return
    const qtyNum = Number(customQty)
    onAddCustomItem({
      name: customName.trim(),
      quantity: Number.isFinite(qtyNum) && qtyNum > 0 ? qtyNum : 1,
      unit: customUnit.trim() || 'unit',
      category: customCategory,
    })
    setCustomName('')
    setCustomQty('1')
  }

  return (
    <section
      aria-labelledby="dp-grocery-heading"
      className="rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 text-forest-night space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-forest-night/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            <ShoppingBasket className="h-3.5 w-3.5" />
            <span>
              {t('diet:grocery.eyebrow')} ·{' '}
              {measurementPreferences.system === 'imperial'
                ? `${t('common:units.imperial')} (${t('common:units.oz')} / ${t('common:units.flOz')})`
                : `${t('common:units.metric')} (${t('common:units.g')} / ${t('common:units.ml')})`}
            </span>
          </span>
          <h2
            id="dp-grocery-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('diet:grocery.heading')}
          </h2>
          <p className="mt-1 font-mono text-xs text-forest-night/65">
            {items.length} {t('diet:grocery.uniqueSuffix')} · {purchasedCount} {t('diet:grocery.purchasedSuffix')}
            {weeklySummary?.hasCustomCostData
              ? ` · ${formatCurrencyAmount(
                  weeklySummary.totalWeeklyCustomCost,
                  countryContext.currencyCode,
                )}`
              : isIndia && weeklySummary?.totalWeeklyCostInr > 0
                ? ` · ~₹${weeklySummary.totalWeeklyCostInr}`
                : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetChecklist}
          className="nc-focus-ring inline-flex w-fit min-h-[44px] items-center gap-1.5 rounded-full border border-forest-night/18 bg-paper px-4 py-2 font-mono text-xs text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t('diet:grocery.resetChecklist')}</span>
        </button>
      </div>

      {/* Add Custom Item */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-forest-night/12 bg-paper/65 p-4 sm:grid-cols-12"
      >
        <input
          type="text"
          aria-label="Custom grocery item name"
          placeholder="Add custom item (e.g. Fresh basil, Oats)"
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
          placeholder="g / pcs"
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
              {cat}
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

      {/* Categorized Checklist (7 Global Categories) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {grouped.map((group) => {
          const isOpen = openCategories[group.category] !== false
          return (
            <div
              key={group.category}
              className="rounded-2xl border border-forest-night/12 bg-paper/55 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenCategories((prev) => ({
                    ...prev,
                    [group.category]: !isOpen,
                  }))
                }
                className="nc-focus-ring flex min-h-[48px] w-full items-center justify-between bg-sage-mist/55 px-4 py-2.5 text-left cursor-pointer"
              >
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-leaf">
                  {translateGroceryCategory(group.category, t)} ({group.items.length})
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-forest-night/65 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <ul className="divide-y divide-forest-night/8 px-3 py-1">
                  {group.items.map((item) => {
                    const displayMeasure = formatRecipeMeasurement(
                      item.quantity,
                      item.unit,
                      measurementPreferences.system,
                    )
                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 py-2.5 text-xs"
                      >
                        <label className="flex min-h-[38px] flex-1 items-center gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.purchased}
                            onChange={() => onTogglePurchased(item.id)}
                            className="h-4 w-4 rounded border-forest-night/30 accent-leaf cursor-pointer shrink-0"
                          />
                          <span
                            className={`${
                              item.purchased
                                ? 'line-through text-forest-night/45'
                                : 'text-forest-night font-medium'
                            }`}
                          >
                            {item.name}
                          </span>
                        </label>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="number"
                            min="0.1"
                            step="0.5"
                            aria-label={`Quantity for ${item.name} (${item.unit})`}
                            value={item.quantity}
                            onChange={(e) => {
                              const val = Number(e.target.value)
                              if (Number.isFinite(val) && val > 0) {
                                onUpdateQuantity(item.id, val)
                              }
                            }}
                            className="nc-focus-ring w-16 rounded-lg border border-forest-night/14 bg-clinical-white px-2 py-1 text-right font-mono text-[11px] text-forest-night"
                          />
                          <span className="min-w-[44px] font-mono text-[11px] text-forest-night/65">
                            {measurementPreferences.system === 'imperial' &&
                            displayMeasure.unit !== item.unit
                              ? `${displayMeasure.quantity} ${displayMeasure.unit}`
                              : item.unit}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => onRemoveItem(item.id)}
                            className="nc-focus-ring inline-flex h-9 w-9 items-center justify-center rounded-full text-forest-night/45 hover:bg-chilli/12 hover:text-chilli cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
