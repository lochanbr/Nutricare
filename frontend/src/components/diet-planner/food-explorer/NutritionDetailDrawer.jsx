import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Database,
  Plus,
  Scale,
  ShoppingBasket,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  CANONICAL_NUTRIENT_KEYS,
  STANDARD_GRAM_PRESETS,
} from '../../../services/nutrition/nutritionConstants'
import {
  calculateScaledNutrients,
  getAvailablePortionOptions,
} from '../../../services/nutrition/portionCalculator'
import {
  formatCanonicalNutrient,
  getFoodCategoryVisual,
} from './foodCategoryVisuals'

const LOG_SLOT_OPTIONS = [
  { id: 'usda_food', key: 'diet:foodExplorer.detail.ingredientSlot' },
  { id: 'breakfast', key: 'diet:dailyPlate.slots.breakfast' },
  { id: 'lunch', key: 'diet:dailyPlate.slots.lunch' },
  { id: 'snack', key: 'diet:dailyPlate.slots.snack' },
  { id: 'dinner', key: 'diet:dailyPlate.slots.dinner' },
]

export function NutritionDetailDrawer({
  food,
  isInComparison,
  canAddComparison,
  onToggleCompare,
  onAddToLog,
  onAddToGrocery,
  onClose,
}) {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const [gramInput, setGramInput] = useState('100')
  const [selectedPortionId, setSelectedPortionId] = useState('')
  const [logSlotId, setLogSlotId] = useState('usda_food')
  const [loggedConfirm, setLoggedConfirm] = useState(false)
  const [groceryConfirm, setGroceryConfirm] = useState(false)

  useEffect(() => {
    if (!food) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [food, onClose])

  const portionOptions = useMemo(() => {
    if (!food) return []
    return getAvailablePortionOptions(food).filter((opt) => opt.type === 'usda_portion')
  }, [food])

  const calculationState = useMemo(() => {
    if (!food) return { valid: false, result: null }
    const parsed = Number(gramInput)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return { valid: false, result: null }
    }
    try {
      return {
        valid: true,
        result: calculateScaledNutrients(food, parsed),
      }
    } catch {
      return { valid: false, result: null }
    }
  }, [food, gramInput])

  if (!food) return null

  const { Icon, darkIconClass } = getFoodCategoryVisual(food.category)
  const isFoundation = food.source === 'usda_foundation'

  const handleSelectPreset = (grams) => {
    setSelectedPortionId('')
    setGramInput(String(grams))
    setLoggedConfirm(false)
    setGroceryConfirm(false)
  }

  const handleSelectUsdaPortion = (portionId) => {
    setSelectedPortionId(portionId)
    if (!portionId) return
    const match = portionOptions.find((p) => String(p.portionId) === String(portionId))
    if (match) {
      setGramInput(String(match.grams))
      setLoggedConfirm(false)
      setGroceryConfirm(false)
    }
  }

  const handleAddLog = () => {
    if (!calculationState.valid || !calculationState.result) return
    onAddToLog(food, calculationState.result, logSlotId)
    setLoggedConfirm(true)
  }

  const handleAddGrocery = () => {
    if (!calculationState.valid || !calculationState.result) return
    onAddToGrocery(food, calculationState.result.amountGrams)
    setGroceryConfirm(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-night/75 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-usda-detail-heading"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-clinical-white/15 bg-paper text-forest-night shadow-2xl">
        {/* Dark Forest Header */}
        <div className="flex items-start justify-between gap-3 border-b border-clinical-white/12 bg-forest-night px-5 py-4 text-clinical-white sm:px-6 sm:py-5">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${darkIconClass}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    isFoundation
                      ? 'bg-lime text-forest-night font-semibold'
                      : 'border border-clinical-white/25 bg-dark-surface text-clinical-white/85'
                  }`}
                >
                  {isFoundation
                    ? t('diet:foodExplorer.foundationLabel')
                    : t('diet:foodExplorer.srLegacyLabel')}
                </span>
                <span className="rounded-full border border-clinical-white/20 bg-dark-surface/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-clinical-white/85">
                  {t(`diet:foodExplorer.prepStates.${food.prepState}`, {
                    defaultValue: food.prepState,
                  })}
                </span>
                <span className="rounded-full border border-clinical-white/15 px-2.5 py-0.5 font-mono text-[10px] text-clinical-white/75">
                  {t(`diet:foodExplorer.categories.${food.category}`, {
                    defaultValue: food.rawCategory,
                  })}
                </span>
              </div>
              <h3
                id="nc-usda-detail-heading"
                className="mt-2 font-display text-xl leading-snug font-semibold text-clinical-white sm:text-2xl"
              >
                {food.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('diet:foodExplorer.actions.close')}
            className="nc-focus-ring-dark inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-clinical-white/20 text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 sm:p-6">
          {/* Serving Size Calculator Bar */}
          <div className="rounded-2xl border border-forest-night/14 bg-clinical-white p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-leaf">
                <Scale className="h-3.5 w-3.5" />
                <span>{t('diet:foodExplorer.detail.servingLabel')}</span>
              </span>
              <span className="font-mono text-xs text-forest-night/70">
                {calculationState.valid
                  ? `${calculationState.result.amountGrams} g`
                  : '—'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              {/* Presets */}
              <div className="sm:col-span-5 space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65">
                  {t('diet:foodExplorer.detail.presetsLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STANDARD_GRAM_PRESETS.map((grams) => {
                    const active =
                      !selectedPortionId && Number(gramInput) === grams
                    return (
                      <button
                        key={grams}
                        type="button"
                        onClick={() => handleSelectPreset(grams)}
                        className={`nc-focus-ring min-h-[40px] rounded-xl border px-3 py-1.5 font-mono text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'border-forest-night bg-forest-night text-lime'
                            : 'border-forest-night/16 bg-paper text-forest-night hover:border-leaf'
                        }`}
                      >
                        {grams} g
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* USDA Portions if available */}
              {portionOptions.length > 0 && (
                <div className="sm:col-span-4 space-y-1.5">
                  <label
                    htmlFor="nc-usda-portion-select"
                    className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65"
                  >
                    {t('diet:foodExplorer.detail.usdaPortionsLabel')}
                  </label>
                  <select
                    id="nc-usda-portion-select"
                    value={selectedPortionId}
                    onChange={(e) => handleSelectUsdaPortion(e.target.value)}
                    className="nc-focus-ring min-h-[40px] w-full rounded-xl border border-forest-night/18 bg-paper px-3 text-xs text-forest-night"
                  >
                    <option value="">--</option>
                    {portionOptions.map((opt) => (
                      <option key={opt.portionId} value={opt.portionId}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Custom gram input */}
              <div
                className={`${portionOptions.length > 0 ? 'sm:col-span-3' : 'sm:col-span-7'} space-y-1.5`}
              >
                <label
                  htmlFor="nc-custom-grams-input"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/65"
                >
                  {t('diet:foodExplorer.detail.customGrams')}
                </label>
                <input
                  id="nc-custom-grams-input"
                  type="number"
                  min="1"
                  max="5000"
                  step="any"
                  value={gramInput}
                  onChange={(e) => {
                    setSelectedPortionId('')
                    setGramInput(e.target.value)
                    setLoggedConfirm(false)
                    setGroceryConfirm(false)
                  }}
                  className="nc-focus-ring min-h-[40px] w-full rounded-xl border border-forest-night/18 bg-paper px-3 font-mono text-xs text-forest-night"
                />
              </div>
            </div>

            {!calculationState.valid ? (
              <p className="rounded-xl border border-chilli/30 bg-chilli/10 px-3 py-2 text-xs text-chilli">
                {t('diet:foodExplorer.detail.invalidGrams')}
              </p>
            ) : (
              <p className="text-[11px] leading-relaxed text-forest-night/68">
                {t('diet:foodExplorer.detail.per100gNote')}
              </p>
            )}
          </div>

          {/* All 13 Canonical Nutrients */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {CANONICAL_NUTRIENT_KEYS.map((key) => {
              const rawVal = calculationState.valid
                ? calculationState.result.nutrients[key]
                : null
              const formatted = formatCanonicalNutrient(
                rawVal,
                key,
                t,
                i18n.language,
              )

              return (
                <div
                  key={key}
                  className={`flex flex-col justify-between rounded-2xl border p-3.5 ${
                    formatted.status === 'unavailable'
                      ? 'border-dashed border-forest-night/18 bg-paper/70'
                      : 'border-forest-night/12 bg-clinical-white'
                  }`}
                >
                  <span className="text-xs font-medium text-forest-night/75">
                    {t(`diet:foodExplorer.nutrients.${key}`)}
                  </span>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    {formatted.status === 'unavailable' ? (
                      <span className="rounded-md bg-forest-night/8 px-2 py-0.5 font-mono text-xs text-forest-night/60">
                        {formatted.display}
                      </span>
                    ) : formatted.status === 'zero' ? (
                      <>
                        <span className="font-mono text-base font-semibold text-forest-night">
                          {formatted.display}
                        </span>
                        <span className="rounded-full bg-sage-mist px-2 py-0.5 font-mono text-[10px] text-leaf">
                          {formatted.zeroTag}
                        </span>
                      </>
                    ) : (
                      <span className="font-mono text-base font-semibold text-forest-night">
                        {formatted.display}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Add to Log & Add to Grocery Integration */}
          <div className="rounded-2xl border border-forest-night/14 bg-sage-mist/60 p-4 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="sm:w-52 space-y-1">
                <label
                  htmlFor="nc-usda-log-slot"
                  className="block font-mono text-[11px] uppercase tracking-wider text-forest-night/70"
                >
                  {t('diet:foodExplorer.detail.logSlotLabel')}
                </label>
                <select
                  id="nc-usda-log-slot"
                  value={logSlotId}
                  onChange={(e) => {
                    setLogSlotId(e.target.value)
                    setLoggedConfirm(false)
                  }}
                  className="nc-focus-ring min-h-[44px] w-full rounded-xl border border-forest-night/18 bg-clinical-white px-3 text-xs text-forest-night"
                >
                  {LOG_SLOT_OPTIONS.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {t(slot.key)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!calculationState.valid}
                  onClick={handleAddLog}
                  className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-forest-night px-4 py-2 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white disabled:opacity-45 cursor-pointer transition-colors"
                >
                  {loggedConfirm ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>
                    {loggedConfirm
                      ? t('diet:foodExplorer.actions.logged')
                      : t('diet:foodExplorer.actions.addToLog')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!calculationState.valid}
                  onClick={handleAddGrocery}
                  className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-forest-night/18 bg-clinical-white px-4 py-2 text-xs font-semibold text-forest-night hover:border-leaf hover:text-leaf disabled:opacity-45 cursor-pointer transition-colors"
                >
                  {groceryConfirm ? (
                    <Check className="h-4 w-4 text-leaf" />
                  ) : (
                    <ShoppingBasket className="h-4 w-4" />
                  )}
                  <span>
                    {groceryConfirm
                      ? t('diet:foodExplorer.actions.addedGrocery')
                      : t('diet:foodExplorer.actions.addToGrocery')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!isInComparison && !canAddComparison}
                  onClick={() => onToggleCompare(food)}
                  className={`nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    isInComparison
                      ? 'border-leaf bg-mint text-leaf'
                      : 'border-forest-night/18 bg-clinical-white text-forest-night hover:border-leaf disabled:opacity-45'
                  }`}
                >
                  <Scale className="h-4 w-4" />
                  <span>
                    {isInComparison
                      ? t('diet:foodExplorer.actions.comparing')
                      : t('diet:foodExplorer.actions.compare')}
                  </span>
                </button>
              </div>
            </div>

            {loggedConfirm && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-leaf/25 bg-mint/70 px-3 py-2 text-xs text-forest-night">
                <span>
                  {food.name} ({calculationState.result?.amountGrams} g) —{' '}
                  {t('diet:foodExplorer.actions.logged')}
                </span>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1 font-semibold text-leaf hover:underline shrink-0"
                >
                  <span>{t('common:nav.dashboard')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Official USDA Metadata & Attribution */}
          <div className="rounded-2xl border border-forest-night/12 bg-clinical-white/80 p-4 text-xs text-forest-night/78 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-leaf" />
                {t('diet:foodExplorer.detail.fdcIdLabel')}: {food.fdcId}
              </span>
              <span>
                {t('diet:foodExplorer.detail.sourceLabel')}: {food.dataType} ({food.dataYear})
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-forest-night/68">
              <strong className="text-forest-night">
                {t('diet:foodExplorer.detail.attributionLabel')}:
              </strong>{' '}
              {food.attribution}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
