import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Compass, Menu, ScanSearch, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { BodyAreaSelectorList } from '../components/body-signals/BodyAreaSelectorList'
import { BodyMapIllustration } from '../components/body-signals/BodyMapIllustration'
import { DietaryFilterBar } from '../components/body-signals/DietaryFilterBar'
import { ExploreByNutrientView } from '../components/body-signals/ExploreByNutrientView'
import { NutrientDetailModal } from '../components/body-signals/NutrientDetailModal'
import { NutrientExplorationPanel } from '../components/body-signals/NutrientExplorationPanel'
import { UnderstandConnectionSection } from '../components/body-signals/UnderstandConnectionSection'
import { EnglishFallbackNotice } from '../components/common/EnglishFallbackNotice'
import { GlobalContextStrip } from '../components/common/GlobalContextStrip'
import { Logo } from '../components/common/Logo'
import { LanguageSelector } from '../components/navigation/LanguageSelector'
import { BODY_AREAS } from '../data/bodySignalsData'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { getBodyAreasForNutrient } from '../utils/bodySignalsFilters'

export function BodySignalsPage() {
  const { t } = useTranslation(['health', 'common'])
  const { countryContext } = useGlobalUser()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [mode, setMode] = useState('area') // 'area' | 'nutrient'
  const [selectedAreaId, setSelectedAreaId] = useState('blood-circulation')
  const [selectedNutrientId, setSelectedNutrientId] = useState('iron')
  const [modalNutrientId, setModalNutrientId] = useState(null)
  const [activeFilters, setActiveFilters] = useState([])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const selectedArea = useMemo(
    () => BODY_AREAS.find((area) => area.id === selectedAreaId) || BODY_AREAS[0],
    [selectedAreaId],
  )

  const highlightedAreaIds = useMemo(
    () =>
      mode === 'nutrient'
        ? getBodyAreasForNutrient(selectedNutrientId).map((area) => area.id)
        : [],
    [mode, selectedNutrientId],
  )

  const handleToggleFilter = (filterId) => {
    setActiveFilters((prev) =>
      prev.includes(filterId)
        ? prev.filter((id) => id !== filterId)
        : [...prev, filterId],
    )
  }

  const handleSelectAreaFromMapOrList = (areaId) => {
    setSelectedAreaId(areaId)
    if (mode === 'nutrient') {
      setMode('area')
    }
  }

  return (
    <div className="min-h-screen bg-forest-night text-clinical-white">
      {/* Dedicated Responsive Header */}
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              aria-label="NutriCare Home"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full px-1"
            >
              <Logo darkSurface />
            </Link>

            <Link
              to="/"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white/85 hover:border-lime/50 hover:text-lime transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
              <span className="sm:hidden">{t('common:nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/label-lens"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3.5 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>{t('common:nav.labelLens')}</span>
            </Link>

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('common:nav.journey')}</span>
            </Link>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/18 text-clinical-white hover:border-lime/55 cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-clinical-white/10 bg-dark-surface px-4 py-4 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              Back to Home
            </Link>
            <Link
              to="/label-lens"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              Label Lens
            </Link>
            <Link
              to="/journey"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl bg-lime px-3 py-2 text-sm font-semibold text-forest-night"
            >
              Start My Health Journey
            </Link>
          </div>
        )}
      </header>

      <main>
        <GlobalContextStrip
          contextText={
            countryContext.isCountrySelected
              ? `Food context includes ${countryContext.countryName} staples (educational only, not a diagnosis)`
              : 'Educational nutrition guide across global food traditions (not a medical diagnosis)'
          }
        />
        {/* Hero Header + Interactive Body Map Explorer */}
        <section className="pt-8 pb-14 sm:pt-12 sm:pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <EnglishFallbackNotice darkSurface />
            {/* Editorial Intro & Mode Switch */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
                  {t('health:bodySignals.eyebrow')}
                </p>
                <h1 className="mt-3 font-display text-[2.35rem] leading-[1.08] font-semibold tracking-[-0.025em] text-clinical-white sm:text-[3.2rem]">
                  {t('health:bodySignals.title')}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-clinical-white/78 sm:text-lg">
                  {t('health:bodySignals.subtitle')}
                </p>
                <p className="mt-2.5 font-mono text-[11px] text-clinical-white/55">
                  {t('health:bodySignals.disclaimer')}
                </p>
              </div>

              {/* Exploration Mode Toggle */}
              <div
                role="tablist"
                aria-label="Exploration mode"
                className="inline-flex w-full sm:w-fit rounded-2xl border border-clinical-white/15 bg-dark-surface p-1.5 gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'area'}
                  onClick={() => setMode('area')}
                  className={`nc-focus-ring-dark min-h-[44px] flex-1 sm:flex-initial rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'area'
                      ? 'bg-lime text-forest-night'
                      : 'text-clinical-white/80 hover:text-clinical-white'
                  }`}
                >
                  {t('health:bodySignals.modeBody')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'nutrient'}
                  onClick={() => setMode('nutrient')}
                  className={`nc-focus-ring-dark min-h-[44px] flex-1 sm:flex-initial rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'nutrient'
                      ? 'bg-lime text-forest-night'
                      : 'text-clinical-white/80 hover:text-clinical-white'
                  }`}
                >
                  {t('health:bodySignals.modeNutrient')}
                </button>
              </div>
            </div>

            {/* Filters Bar */}
            <DietaryFilterBar
              activeFilters={activeFilters}
              onToggleFilter={handleToggleFilter}
              onClearFilters={() => setActiveFilters([])}
            />

            {/* Two-Column Interactive Body Map + Exploration Panel */}
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left (Desktop) / First (Mobile): Interactive Body Silhouette + List Alternative */}
              <div className="lg:col-span-5 rounded-3xl border border-clinical-white/12 bg-dark-surface/65 p-5 sm:p-6 space-y-6 lg:sticky lg:top-20">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
                    {mode === 'area'
                      ? 'Interactive Body Map'
                      : 'Body Systems Highlighted'}
                  </span>
                  <span className="font-mono text-[11px] text-clinical-white/55">
                    Tap any point
                  </span>
                </div>

                <BodyMapIllustration
                  mode={mode}
                  selectedAreaId={selectedAreaId}
                  highlightedAreaIds={highlightedAreaIds}
                  onSelectArea={handleSelectAreaFromMapOrList}
                />

                <BodyAreaSelectorList
                  mode={mode}
                  selectedAreaId={selectedAreaId}
                  highlightedAreaIds={highlightedAreaIds}
                  onSelectArea={handleSelectAreaFromMapOrList}
                />
              </div>

              {/* Right (Desktop) / Below (Mobile): Nutrient Exploration Panel or Explore-by-Nutrient */}
              <div className="lg:col-span-7">
                {mode === 'area' ? (
                  <NutrientExplorationPanel
                    bodyArea={selectedArea}
                    activeFilters={activeFilters}
                    onClearFilters={() => setActiveFilters([])}
                    onSelectNutrient={(nutrientId) =>
                      setModalNutrientId(nutrientId)
                    }
                  />
                ) : (
                  <ExploreByNutrientView
                    selectedNutrientId={selectedNutrientId}
                    activeFilters={activeFilters}
                    onSelectNutrient={setSelectedNutrientId}
                    onClearFilters={() => setActiveFilters([])}
                    onJumpToBodyArea={(areaId) => {
                      setSelectedAreaId(areaId)
                      setMode('area')
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Educational Connection Section */}
        <UnderstandConnectionSection />
      </main>

      {/* Nutrient Detail Modal */}
      <NutrientDetailModal
        nutrientId={modalNutrientId}
        activeFilters={activeFilters}
        onClearFilters={() => setActiveFilters([])}
        onJumpToBodyArea={(areaId) => {
          setSelectedAreaId(areaId)
          setMode('area')
        }}
        onClose={() => setModalNutrientId(null)}
      />
    </div>
  )
}
