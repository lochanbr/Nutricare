import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShoppingBasket,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotionPreference } from '../../../hooks/useReducedMotionPreference'
import {
  DEFAULT_SEARCH_PAGE_SIZE,
  FOOD_CATEGORIES,
  PREP_STATES,
} from '../../../services/nutrition/nutritionConstants'
import { calculateScaledNutrients } from '../../../services/nutrition/portionCalculator'
import { searchFoods } from '../../../services/nutrition/foodSearchRepository'
import { FoodComparisonPanel } from './FoodComparisonPanel'
import { NutritionDetailDrawer } from './NutritionDetailDrawer'
import {
  formatCanonicalNutrient,
  getFoodCategoryVisual,
} from './foodCategoryVisuals'

const CATEGORY_OPTIONS = Object.values(FOOD_CATEGORIES)
const PREP_OPTIONS = [
  PREP_STATES.RAW,
  PREP_STATES.COOKED,
  PREP_STATES.ROASTED,
  PREP_STATES.DRIED,
  PREP_STATES.CANNED,
  PREP_STATES.FROZEN,
]

export function FoodExplorerSection({ onAddToLog, onAddToGrocery, initialQuery = '' }) {
  const { t, i18n } = useTranslation(['diet', 'common'])
  const prefersReduced = useReducedMotionPreference()
  const searchInputRef = useRef(null)

  const [queryInput, setQueryInput] = useState(initialQuery)
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedPrepState, setSelectedPrepState] = useState('')
  const [selectedSource, setSelectedSource] = useState('')
  const [page, setPage] = useState(1)
  const [retryToken, setRetryToken] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchResult, setSearchResult] = useState({
    items: [],
    total: 0,
    page: 1,
    pageSize: DEFAULT_SEARCH_PAGE_SIZE,
    totalPages: 1,
    sourceAttribution: '',
  })

  const [activeFood, setActiveFood] = useState(null)
  const [comparedFoods, setComparedFoods] = useState([])
  const [replaceTargetId, setReplaceTargetId] = useState(null)
  const [limitNotice, setLimitNotice] = useState(false)
  const [quickAddedIds, setQuickAddedIds] = useState({})

  // 250ms debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(queryInput)
      setPage(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [queryInput])

  // Lazy-loaded search via foodSearchRepository + AbortController cancellation
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function runSearch() {
      setLoading(true)
      setError('')
      try {
        const res = await searchFoods(debouncedQuery, {
          category: selectedCategory || null,
          prepState: selectedPrepState || null,
          source: selectedSource || null,
          page,
          pageSize: DEFAULT_SEARCH_PAGE_SIZE,
          signal: controller.signal,
        })
        if (!active) return
        setSearchResult(res)
        setLoading(false)
      } catch (err) {
        if (!active || err?.name === 'AbortError') return
        setError(err?.message || t('diet:foodExplorer.errorFallback'))
        setLoading(false)
      }
    }

    runSearch()
    return () => {
      active = false
      controller.abort()
    }
  }, [debouncedQuery, selectedCategory, selectedPrepState, selectedSource, page, retryToken, t])

  const handleToggleCompare = (food) => {
    setLimitNotice(false)
    if (replaceTargetId) {
      setComparedFoods((prev) => {
        if (prev.some((f) => f.id === food.id)) return prev
        return prev.map((f) => (f.id === replaceTargetId ? food : f))
      })
      setReplaceTargetId(null)
      return
    }

    setComparedFoods((prev) => {
      if (prev.some((f) => f.id === food.id)) {
        return prev.filter((f) => f.id !== food.id)
      }
      if (prev.length >= 3) {
        setLimitNotice(true)
        return prev
      }
      return [...prev, food]
    })
  }

  const handleQuickLog = (food) => {
    const scaled = calculateScaledNutrients(food, 100)
    onAddToLog(food, scaled, 'usda_food')
    setQuickAddedIds((prev) => ({ ...prev, [`log-${food.id}`]: true }))
  }

  const handleQuickGrocery = (food) => {
    onAddToGrocery(food, 100)
    setQuickAddedIds((prev) => ({ ...prev, [`groc-${food.id}`]: true }))
  }

  const handleResetFilters = () => {
    setQueryInput('')
    setDebouncedQuery('')
    setSelectedCategory('')
    setSelectedPrepState('')
    setSelectedSource('')
    setPage(1)
  }

  const hasFilters = Boolean(
    queryInput || selectedCategory || selectedPrepState || selectedSource,
  )

  return (
    <section
      aria-labelledby="nc-usda-explorer-heading"
      className="rounded-3xl border border-forest-night/14 bg-clinical-white p-5 text-forest-night sm:p-7 space-y-6"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col gap-3 border-b border-forest-night/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf">
            <Database className="h-3.5 w-3.5" />
            <span>{t('diet:foodExplorer.eyebrow')}</span>
          </span>
          <h2
            id="nc-usda-explorer-heading"
            className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl"
          >
            {t('diet:foodExplorer.heading')}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-forest-night/75">
            {t('diet:foodExplorer.subtitle')}
          </p>
        </div>

        <p className="rounded-2xl border border-leaf/20 bg-sage-mist/70 px-3.5 py-2 text-xs text-forest-night/80 sm:max-w-xs">
          {t('diet:foodExplorer.ingredientNote')}
        </p>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-forest-night/55" />
          <input
            ref={searchInputRef}
            type="search"
            aria-label={t('diet:foodExplorer.searchPlaceholder')}
            placeholder={t('diet:foodExplorer.searchPlaceholder')}
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            className="nc-focus-ring min-h-[44px] w-full rounded-2xl border border-forest-night/18 bg-paper/75 pr-10 pl-10 text-xs text-forest-night placeholder:text-forest-night/50"
          />
          {queryInput && (
            <button
              type="button"
              onClick={() => {
                setQueryInput('')
                setDebouncedQuery('')
                setPage(1)
              }}
              aria-label={t('diet:foodExplorer.searchClear')}
              className="nc-focus-ring absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-forest-night/65 hover:bg-forest-night/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label={t('diet:foodExplorer.allCategories')}
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setPage(1)
            }}
            className="nc-focus-ring min-h-[44px] w-full rounded-2xl border border-forest-night/18 bg-paper/75 px-3 text-xs text-forest-night"
          >
            <option value="">{t('diet:foodExplorer.allCategories')}</option>
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {t(`diet:foodExplorer.categories.${cat}`, { defaultValue: cat })}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label={t('diet:foodExplorer.allPrepStates')}
            value={selectedPrepState}
            onChange={(e) => {
              setSelectedPrepState(e.target.value)
              setPage(1)
            }}
            className="nc-focus-ring min-h-[44px] w-full rounded-2xl border border-forest-night/18 bg-paper/75 px-3 text-xs text-forest-night"
          >
            <option value="">{t('diet:foodExplorer.allPrepStates')}</option>
            {PREP_OPTIONS.map((prep) => (
              <option key={prep} value={prep}>
                {t(`diet:foodExplorer.prepStates.${prep}`, { defaultValue: prep })}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label={t('diet:foodExplorer.allSources')}
            value={selectedSource}
            onChange={(e) => {
              setSelectedSource(e.target.value)
              setPage(1)
            }}
            className="nc-focus-ring min-h-[44px] w-full rounded-2xl border border-forest-night/18 bg-paper/75 px-3 text-xs text-forest-night"
          >
            <option value="">{t('diet:foodExplorer.allSources')}</option>
            <option value="usda_foundation">
              {t('diet:foodExplorer.foundationLabel')}
            </option>
            <option value="usda_sr_legacy">
              {t('diet:foodExplorer.srLegacyLabel')}
            </option>
          </select>
        </div>
      </div>

      {/* Notices */}
      {replaceTargetId && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-lime/60 bg-forest-night px-4 py-2.5 text-xs text-clinical-white">
          <span>{t('diet:foodExplorer.compare.replaceHint')}</span>
          <button
            type="button"
            onClick={() => setReplaceTargetId(null)}
            className="font-mono text-lime hover:underline cursor-pointer"
          >
            {t('diet:foodExplorer.actions.close')}
          </button>
        </div>
      )}

      {limitNotice && (
        <div className="rounded-2xl border border-turmeric/40 bg-turmeric/12 px-4 py-2.5 text-xs text-forest-night">
          {t('diet:foodExplorer.compare.limitReached')}
        </div>
      )}

      {/* Side-by-Side Comparison Panel */}
      <FoodComparisonPanel
        comparedFoods={comparedFoods}
        onRemoveFood={(id) =>
          setComparedFoods((prev) => prev.filter((f) => f.id !== id))
        }
        onRequestReplace={(id) => {
          setReplaceTargetId(id)
          searchInputRef.current?.focus()
        }}
        onClearAll={() => {
          setComparedFoods([])
          setLimitNotice(false)
          setReplaceTargetId(null)
        }}
      />

      {/* Results Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-forest-night/70">
        <span className="font-mono">
          {t('diet:foodExplorer.showingPrefix')} {searchResult.items.length}{' '}
          {t('diet:foodExplorer.ofWord')} {searchResult.total}{' '}
          {t('diet:foodExplorer.foodsWord')}
        </span>

        {hasFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="nc-focus-ring inline-flex min-h-[36px] items-center gap-1 rounded-full border border-forest-night/18 px-3 font-mono text-xs text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('diet:foodExplorer.resetFilters')}</span>
          </button>
        )}
      </div>

      {/* Loading / Error / Empty / Grid */}
      {loading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className={`h-48 rounded-2xl border border-forest-night/10 bg-paper/75 ${
                prefersReduced ? '' : 'animate-pulse'
              }`}
            />
          ))}
          <span className="sr-only">{t('diet:foodExplorer.loading')}</span>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-chilli/35 bg-chilli/10 p-6 text-center space-y-3"
        >
          <AlertTriangle className="mx-auto h-6 w-6 text-chilli" />
          <p className="font-semibold text-forest-night">
            {t('diet:foodExplorer.errorTitle')}
          </p>
          <p className="text-xs text-forest-night/75">{error}</p>
          <button
            type="button"
            onClick={() => setRetryToken((n) => n + 1)}
            className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-forest-night px-4 py-2 text-xs font-semibold text-lime cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('diet:foodExplorer.retry')}</span>
          </button>
        </div>
      ) : searchResult.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest-night/20 bg-paper/65 p-8 text-center space-y-3">
          <p className="font-display text-lg font-medium text-forest-night">
            {t('diet:foodExplorer.emptyTitle')}
          </p>
          <p className="text-xs text-forest-night/70">
            {t('diet:foodExplorer.emptyBody')}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-leaf px-4 py-2 text-xs font-semibold text-clinical-white cursor-pointer"
            >
              {t('diet:foodExplorer.resetFilters')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {searchResult.items.map((food) => {
            const { Icon, badgeClass } = getFoodCategoryVisual(food.category)
            const isFoundation = food.source === 'usda_foundation'
            const isComparing = comparedFoods.some((f) => f.id === food.id)
            const kcalFmt = formatCanonicalNutrient(
              food.nutrientsPer100g.energyKcal,
              'energyKcal',
              t,
              i18n.language,
            )
            const protFmt = formatCanonicalNutrient(
              food.nutrientsPer100g.proteinG,
              'proteinG',
              t,
              i18n.language,
            )
            const carbFmt = formatCanonicalNutrient(
              food.nutrientsPer100g.carbsG,
              'carbsG',
              t,
              i18n.language,
            )
            const fibreFmt = formatCanonicalNutrient(
              food.nutrientsPer100g.fibreG,
              'fibreG',
              t,
              i18n.language,
            )

            return (
              <article
                key={food.id}
                className="flex flex-col justify-between rounded-2xl border border-forest-night/12 bg-paper/75 p-4 transition-colors hover:border-leaf/45"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${badgeClass}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>

                    <div className="flex flex-wrap justify-end gap-1">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          isFoundation
                            ? 'bg-forest-night text-lime font-semibold'
                            : 'border border-forest-night/18 bg-clinical-white text-forest-night/75'
                        }`}
                      >
                        {isFoundation ? 'Foundation' : 'SR Legacy'}
                      </span>
                      <span className="rounded-full border border-forest-night/14 bg-clinical-white px-2 py-0.5 font-mono text-[10px] text-forest-night/75">
                        {t(`diet:foodExplorer.prepStates.${food.prepState}`, {
                          defaultValue: food.prepState,
                        })}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base leading-snug font-semibold text-forest-night line-clamp-2">
                      {food.name}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-forest-night/62">
                      {t(`diet:foodExplorer.categories.${food.category}`, {
                        defaultValue: food.rawCategory,
                      })}{' '}
                      · FDC #{food.fdcId}
                    </p>
                  </div>

                  {/* Per-100g Quick Preview */}
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-forest-night/10 bg-clinical-white p-2.5 text-[11px]">
                    <div>
                      <span className="text-forest-night/60">
                        {t('diet:foodExplorer.nutrients.energyKcal')}
                      </span>
                      <p className="font-mono font-semibold text-forest-night">
                        {kcalFmt.display}
                      </p>
                    </div>
                    <div>
                      <span className="text-forest-night/60">
                        {t('diet:foodExplorer.nutrients.proteinG')}
                      </span>
                      <p className="font-mono font-semibold text-forest-night">
                        {protFmt.display}
                      </p>
                    </div>
                    <div>
                      <span className="text-forest-night/60">
                        {t('diet:foodExplorer.nutrients.carbsG')}
                      </span>
                      <p className="font-mono font-semibold text-forest-night">
                        {carbFmt.display}
                      </p>
                    </div>
                    <div>
                      <span className="text-forest-night/60">
                        {t('diet:foodExplorer.nutrients.fibreG')}
                      </span>
                      <p className="font-mono font-semibold text-forest-night">
                        {fibreFmt.display}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Action Row */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-2 border-t border-forest-night/10">
                  <button
                    type="button"
                    onClick={() => setActiveFood(food)}
                    className="nc-focus-ring inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-forest-night px-3 py-1.5 text-xs font-semibold text-lime hover:bg-leaf hover:text-clinical-white cursor-pointer transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t('diet:foodExplorer.actions.inspect')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleCompare(food)}
                    aria-pressed={isComparing}
                    className={`nc-focus-ring inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      isComparing
                        ? 'border-leaf bg-mint text-leaf'
                        : 'border-forest-night/18 bg-clinical-white text-forest-night hover:border-leaf'
                    }`}
                  >
                    <Scale className="h-3.5 w-3.5" />
                    <span>
                      {isComparing
                        ? t('diet:foodExplorer.actions.comparing')
                        : t('diet:foodExplorer.actions.compare')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickLog(food)}
                    title={`${t('diet:foodExplorer.actions.addToLog')} (100 g)`}
                    aria-label={`${t('diet:foodExplorer.actions.addToLog')} ${food.name}`}
                    className="nc-focus-ring inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-forest-night/18 bg-clinical-white text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                  >
                    {quickAddedIds[`log-${food.id}`] ? (
                      <Check className="h-3.5 w-3.5 text-leaf" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickGrocery(food)}
                    title={`${t('diet:foodExplorer.actions.addToGrocery')} (100 g)`}
                    aria-label={`${t('diet:foodExplorer.actions.addToGrocery')} ${food.name}`}
                    className="nc-focus-ring inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-forest-night/18 bg-clinical-white text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                  >
                    {quickAddedIds[`groc-${food.id}`] ? (
                      <Check className="h-3.5 w-3.5 text-leaf" />
                    ) : (
                      <ShoppingBasket className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {searchResult.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-forest-night/10 pt-4">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1 rounded-full border border-forest-night/18 bg-paper px-4 py-2 text-xs font-medium text-forest-night hover:border-leaf disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{t('diet:foodExplorer.prev')}</span>
          </button>

          <span className="font-mono text-xs text-forest-night/75">
            {t('diet:foodExplorer.pageLabel')} {searchResult.page}{' '}
            {t('diet:foodExplorer.ofWord')} {searchResult.totalPages}
          </span>

          <button
            type="button"
            disabled={page >= searchResult.totalPages || loading}
            onClick={() => setPage((p) => Math.min(searchResult.totalPages, p + 1))}
            className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1 rounded-full border border-forest-night/18 bg-paper px-4 py-2 text-xs font-medium text-forest-night hover:border-leaf disabled:opacity-40 cursor-pointer"
          >
            <span>{t('diet:foodExplorer.next')}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Detailed 13-Nutrient Modal/Drawer */}
      <NutritionDetailDrawer
        key={activeFood?.id || 'closed'}
        food={activeFood}
        isInComparison={
          activeFood ? comparedFoods.some((f) => f.id === activeFood.id) : false
        }
        canAddComparison={comparedFoods.length < 3}
        onToggleCompare={handleToggleCompare}
        onAddToLog={(food, scaledResult, slotId) =>
          onAddToLog(food, scaledResult, slotId)
        }
        onAddToGrocery={onAddToGrocery}
        onClose={() => setActiveFood(null)}
      />
    </section>
  )
}
