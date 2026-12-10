import { useEffect, useState } from 'react'
import { Activity, ArrowLeft, Compass, Menu, ScanSearch, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { EnglishFallbackNotice } from '../components/common/EnglishFallbackNotice'
import { GlobalContextStrip } from '../components/common/GlobalContextStrip'
import { Logo } from '../components/common/Logo'
import { ArticleDetailModal } from '../components/info-centre/ArticleDetailModal'
import { CommonConditionsSection } from '../components/info-centre/CommonConditionsSection'
import { DailyInsightsSection } from '../components/info-centre/DailyInsightsSection'
import { HabitsComparisonSection } from '../components/info-centre/HabitsComparisonSection'
import { InfoCentreHero } from '../components/info-centre/InfoCentreHero'
import { KnowledgeLibrarySection } from '../components/info-centre/KnowledgeLibrarySection'
import { KnowYourNutrientsSection } from '../components/info-centre/KnowYourNutrientsSection'
import { MythVsFactSection } from '../components/info-centre/MythVsFactSection'
import { LanguageSelector } from '../components/navigation/LanguageSelector'
import { useGlobalUser } from '../hooks/useGlobalUser'

export function InformationCentrePage() {
  const { t } = useTranslation('common')
  const { countryContext } = useGlobalUser()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeArticle, setActiveArticle] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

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
              <span className="hidden sm:inline">{t('nav.backToHome')}</span>
              <span className="sm:hidden">{t('nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/body-signals"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3.5 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{t('nav.bodySignals')}</span>
            </Link>

            <Link
              to="/label-lens"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3.5 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>{t('nav.labelLens')}</span>
            </Link>

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('nav.journey')}</span>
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
              to="/body-signals"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              Body Signals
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
              ? `Global Health Library · Context for ${countryContext.countryName}`
              : 'Global Health Library · Evidence-based educational resources'
          }
        />
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <EnglishFallbackNotice darkSurface />
        </div>
        <InfoCentreHero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectCategory={setSelectedCategory}
        />

        <DailyInsightsSection />

        <KnowledgeLibrarySection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenArticle={(article) => setActiveArticle(article)}
        />

        <MythVsFactSection />

        <HabitsComparisonSection />

        <KnowYourNutrientsSection />

        <CommonConditionsSection />
      </main>

      <ArticleDetailModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
      />
    </div>
  )
}
