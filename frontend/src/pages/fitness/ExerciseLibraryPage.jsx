import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Filter, Search, SlidersHorizontal, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { MuscleBodyMap } from '../../components/fitness/MuscleBodyMap'
import { VisualRenderer } from '../../components/fitness/VisualRenderer'
import { useFitness } from '../../context/FitnessContext'
import { CANONICAL_EQUIPMENT, FITNESS_CATEGORIES } from '../../data/fitness/taxonomies'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { queryExercises } from '../../services/fitness/exerciseRepository'
import { resolveVisual } from '../../utils/fitness/visualResolver'

const PAGE_SIZE = 18

export function ExerciseLibraryPage() {
  const { t, i18n } = useTranslation('fitness')
  const { catalogState, refreshCatalog } = useFitness()
  const [searchParams, setSearchParams] = useSearchParams()

  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') || '')
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') || '')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [showMuscleMapPicker, setShowMuscleMapPicker] = useState(false)

  const category = searchParams.get('cat') || 'all'
  const difficulty = searchParams.get('diff') || 'all'
  const environment = searchParams.get('env') || 'all'
  const source = searchParams.get('src') || 'all'
  const muscleParam = searchParams.get('muscles') || ''
  const equipParam = searchParams.get('eq') || ''
  const verifiedOnly = searchParams.get('vis') === '1'
  const completeOnly = searchParams.get('comp') === '1'

  const selectedMuscles = useMemo(
    () => (muscleParam ? muscleParam.split(',').filter(Boolean) : []),
    [muscleParam],
  )
  const selectedEquipment = useMemo(
    () => (equipParam ? equipParam.split(',').filter(Boolean) : []),
    [equipParam],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (searchInput.trim()) next.set('q', searchInput.trim())
          else next.delete('q')
          return next
        },
        { replace: true },
      )
    }, 280)
    return () => window.clearTimeout(timer)
  }, [searchInput, setSearchParams])

  const updateParam = (key, val) => {
    setVisibleCount(PAGE_SIZE)
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (!val || val === 'all' || val === '0') next.delete(key)
      else next.set(key, val)
      return next
    })
  }

  const toggleListParam = (key, currentList, item) => {
    const nextList = currentList.includes(item)
      ? currentList.filter((x) => x !== item)
      : [...currentList, item]
    updateParam(key, nextList.join(','))
  }

  const clearAllFilters = () => {
    setSearchInput('')
    setDebouncedQuery('')
    setVisibleCount(PAGE_SIZE)
    setSearchParams({})
  }

  const filteredExercises = useMemo(
    () =>
      queryExercises(catalogState.exercises, {
        search: debouncedQuery,
        category,
        muscles: selectedMuscles,
        equipment: selectedEquipment,
        difficulty,
        environment,
        source,
        verifiedVisualOnly: verifiedOnly,
        completeOnly,
        resolveVisualFn: (ex) => resolveVisual(ex, { allow3D: true }),
      }),
    [
      catalogState.exercises,
      debouncedQuery,
      category,
      selectedMuscles,
      selectedEquipment,
      difficulty,
      environment,
      source,
      verifiedOnly,
      completeOnly,
    ],
  )

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) +
    (difficulty !== 'all' ? 1 : 0) +
    (environment !== 'all' ? 1 : 0) +
    (source !== 'all' ? 1 : 0) +
    selectedMuscles.length +
    selectedEquipment.length +
    (verifiedOnly ? 1 : 0) +
    (completeOnly ? 1 : 0)

  const visibleItems = filteredExercises.slice(0, visibleCount)

  const renderFilterControls = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/75">
            {t('library.filterDifficulty')}
          </span>
          <select
            value={difficulty}
            onChange={(e) => updateParam('diff', e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
          >
            <option value="all">{t('categories.all')}</option>
            <option value="beginner">{t('levels.beginner')}</option>
            <option value="intermediate">{t('levels.intermediate')}</option>
            <option value="advanced">{t('levels.advanced')}</option>
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/75">
            {t('library.filterEnvironment')}
          </span>
          <select
            value={environment}
            onChange={(e) => updateParam('env', e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
          >
            <option value="all">{t('categories.all')}</option>
            <option value="home">{t('environments.home')}</option>
            <option value="gym">{t('environments.gym')}</option>
            <option value="outdoor">{t('environments.outdoor')}</option>
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/75">
            {t('library.filterSource')}
          </span>
          <select
            value={source}
            onChange={(e) => updateParam('src', e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
          >
            <option value="all">{t('categories.all')}</option>
            <option value="local">NutriCare</option>
            <option value="wger">wger</option>
            <option value="fedb">free-exercise-db</option>
          </select>
        </label>
      </div>

      {/* Equipment chips */}
      <div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-sage-mist/75">
          {t('dashboard.equipment')}
        </span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CANONICAL_EQUIPMENT.slice(0, 7).map((eq) => {
            const active = selectedEquipment.includes(eq)
            return (
              <button
                key={eq}
                type="button"
                aria-pressed={active}
                onClick={() => toggleListParam('eq', selectedEquipment, eq)}
                className={`min-h-[36px] cursor-pointer rounded-full border px-3 py-1 text-xs ${
                  active
                    ? 'border-lime bg-lime text-forest-night font-semibold'
                    : 'border-clinical-white/15 bg-forest-night/60 text-sage-mist'
                }`}
              >
                {t(`equipment.${eq}`, { defaultValue: eq })}
              </button>
            )
          })}
        </div>
      </div>

      {/* Toggles & Muscle Map Picker */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-clinical-white/15 bg-forest-night/60 px-3 text-xs">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => updateParam('vis', e.target.checked ? '1' : '0')}
            className="h-4 w-4 accent-lime"
          />
          <span>{t('library.verifiedVisualOnly')}</span>
        </label>

        <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-clinical-white/15 bg-forest-night/60 px-3 text-xs">
          <input
            type="checkbox"
            checked={completeOnly}
            onChange={(e) => updateParam('comp', e.target.checked ? '1' : '0')}
            className="h-4 w-4 accent-lime"
          />
          <span>{t('library.completeInfoOnly')}</span>
        </label>

        <button
          type="button"
          onClick={() => setShowMuscleMapPicker((v) => !v)}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-lime/40 px-3 text-xs text-lime hover:bg-lime/15"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{t('library.pickMuscleMap')}</span>
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="min-h-[40px] cursor-pointer text-xs font-mono text-turmeric underline"
          >
            {t('actions.clearAll')} ({activeFilterCount})
          </button>
        )}
      </div>

      {showMuscleMapPicker && (
        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/80 p-4">
          <MuscleBodyMap
            interactive
            selectedMuscles={selectedMuscles}
            onToggleMuscle={(mId) => toggleListParam('muscles', selectedMuscles, mId)}
            compact
          />
        </div>
      )}
    </div>
  )

  return (
    <FitnessLayout>
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
          {t('library.eyebrow')}
        </p>
        <h1 className="font-display text-3xl font-semibold text-clinical-white sm:text-4xl">
          {t('library.heading')}
        </h1>
      </div>

      {/* Sticky Search + Category Strip */}
      <div className="sticky top-[62px] z-30 space-y-3 rounded-3xl border border-clinical-white/14 bg-dark-surface/95 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sage-mist/60" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('library.searchPlaceholder')}
              aria-label={t('library.searchPlaceholder')}
              className="min-h-[44px] w-full rounded-2xl border border-clinical-white/18 bg-forest-night pl-10 pr-9 text-sm text-clinical-white placeholder:text-sage-mist/55"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label={t('actions.clearSearch')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-sage-mist hover:text-clinical-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border border-clinical-white/20 bg-forest-night px-4 text-xs font-semibold text-clinical-white"
          >
            <Filter className="h-4 w-4 text-lime" />
            <span>
              {t('library.filters')} ({activeFilterCount})
            </span>
          </button>

          <span className="font-mono text-xs text-sage-mist">
            {formatHealthNumber(filteredExercises.length, { lang: i18n.language })}{' '}
            {t('library.resultsLabel')}
          </span>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FITNESS_CATEGORIES.map((cat) => {
            const active = category === cat
            const keyMap = {
              all: 'all',
              full_body: 'fullBody',
              upper_body: 'upperBody',
              lower_body: 'lowerBody',
              core: 'core',
              cardio: 'cardio',
              mobility: 'mobility',
              flexibility: 'flexibility',
              recovery: 'recovery',
            }
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => updateParam('cat', cat)}
                className={`min-h-[38px] shrink-0 cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-lime text-forest-night font-semibold'
                    : 'border border-clinical-white/15 bg-forest-night/60 text-sage-mist hover:text-clinical-white'
                }`}
              >
                {t(`categories.${keyMap[cat] || cat}`)}
              </button>
            )
          })}
        </div>

        <div className="hidden md:block pt-2 border-t border-clinical-white/10">
          {renderFilterControls()}
        </div>
      </div>

      {/* Loading skeletons */}
      {catalogState.loading && catalogState.exercises.length === 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-3xl bg-dark-surface/75" />
          ))}
        </div>
      )}

      {/* Results Grid or Honest Empty State */}
      {visibleItems.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((ex) => {
              const visual = resolveVisual(ex, { allow3D: true })
              return (
                <Link
                  key={ex.id}
                  to={`/fitness/exercise/${encodeURIComponent(ex.id)}`}
                  className="nc-focus-ring-dark group flex flex-col justify-between rounded-3xl border border-clinical-white/12 bg-dark-surface p-4 transition-colors hover:border-lime/55"
                >
                  <div>
                    <VisualRenderer exercise={ex} compact />

                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded-full bg-forest-night px-2.5 py-0.5 text-lime border border-clinical-white/12">
                        {ex.source === 'local'
                          ? 'NutriCare'
                          : ex.source === 'fedb'
                            ? 'free-exercise-db'
                            : 'wger'}
                      </span>
                      <span className="rounded-full bg-forest-night px-2.5 py-0.5 text-sage-mist">
                        {visual.label}
                      </span>
                      {ex.completeness?.missing?.length > 0 && (
                        <span
                          title={ex.completeness.missing.join(', ')}
                          className="inline-flex items-center gap-1 rounded-full bg-turmeric/15 px-2 py-0.5 text-turmeric"
                        >
                          <AlertTriangle className="h-2.5 w-2.5" />
                          <span>{t('library.incompleteBadge')}</span>
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 font-display text-lg font-semibold text-clinical-white group-hover:text-lime transition-colors">
                      {ex.name}
                    </h2>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-clinical-white/10 pt-3 font-mono text-[11px] text-sage-mist/85">
                    <span>
                      {ex.primaryMuscles
                        .slice(0, 2)
                        .map((m) => t(`muscles.${m}`, { defaultValue: m }))
                        .join(' · ') || '—'}
                    </span>
                    <span>
                      {t(`levels.${ex.difficulty}`, { defaultValue: ex.difficulty })}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          {visibleCount < filteredExercises.length && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="min-h-[46px] cursor-pointer rounded-full border border-lime/50 bg-lime/15 px-6 py-2.5 font-mono text-xs font-semibold text-lime hover:bg-lime hover:text-forest-night"
              >
                {t('library.loadMore', {
                  shown: visibleItems.length,
                  total: filteredExercises.length,
                })}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-3xl border border-dashed border-clinical-white/20 bg-dark-surface/65 p-8 text-center space-y-3">
          <p className="font-serif text-xl font-semibold text-clinical-white">
            {t('library.emptyTitle')}
          </p>
          <p className="text-sm text-sage-mist/80">{t('library.emptyBody')}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-[44px] cursor-pointer rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night"
            >
              {t('actions.clearAll')}
            </button>
            {catalogState.error && (
              <button
                type="button"
                onClick={() => refreshCatalog(true)}
                className="min-h-[44px] cursor-pointer rounded-full border border-clinical-white/20 px-5 py-2 text-xs font-semibold text-clinical-white"
              >
                {t('actions.retry')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('library.filters')}
          className="fixed inset-0 z-50 flex items-end bg-night/80 backdrop-blur-xs md:hidden"
        >
          <div className="w-full max-h-[84vh] overflow-y-auto rounded-t-3xl border-t border-clinical-white/15 bg-dark-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-clinical-white">
                {t('library.filters')}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label={t('actions.close')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-clinical-white/20 text-clinical-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="min-h-[46px] w-full rounded-full bg-lime text-sm font-semibold text-forest-night"
            >
              {t('library.applyFilters', { count: filteredExercises.length })}
            </button>
          </div>
        </div>
      )}
    </FitnessLayout>
  )
}
