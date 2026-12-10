import { Suspense, useEffect, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Database,
  Dumbbell,
  LayoutGrid,
  Menu,
  RefreshCw,
  ShoppingBasket,
  SlidersHorizontal,
  Utensils,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { EnglishFallbackNotice } from '../../common/EnglishFallbackNotice'
import { Logo } from '../../common/Logo'
import { LanguageSelector } from '../../navigation/LanguageSelector'
import { SmartPlannerProvider } from '../../../context/SmartPlannerContext'
import { useSmartPlanner } from '../../../hooks/useSmartPlanner'
import { PlannerErrorBoundary } from './PlannerErrorBoundary'
import { PlannerSettingsDrawer } from './PlannerSettingsDrawer'

const PLANNER_TABS = [
  { to: '/diet-planner', end: true, key: 'overview', Icon: LayoutGrid },
  { to: '/diet-planner/week', end: false, key: 'weekly', Icon: Calendar },
  { to: '/diet-planner/recipes', end: false, key: 'recipes', Icon: Utensils },
  { to: '/diet-planner/grocery', end: false, key: 'grocery', Icon: ShoppingBasket },
  { to: '/diet-planner/explorer', end: false, key: 'explorer', Icon: Database },
]

function PlannerShellInner() {
  const { t } = useTranslation(['diet', 'common'])
  const {
    recipesReady,
    recipesError,
    retryLoadRecipes,
    preferencesChangedSinceGeneration,
    conflictSlots,
    generateNewWeekPlan,
    settingsOpen,
    setSettingsOpen,
  } = useSmartPlanner()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  return (
    <div className="min-h-screen bg-paper text-forest-night pb-24 md:pb-10">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/95 text-clinical-white backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              aria-label="NutriCare Home"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full px-1"
            >
              <Logo darkSurface />
            </Link>

            <Link
              to="/"
              className="nc-focus-ring-dark inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/15 bg-dark-surface/75 px-3 py-1.5 text-xs font-medium text-clinical-white/85 hover:border-lime/50 hover:text-lime transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
              <span className="sm:hidden">{t('common:nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSelector darkSurface />

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="nc-focus-ring-dark inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/20 bg-dark-surface/80 px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('diet:smartPlanner.actions.settings')}</span>
            </button>

            <Link
              to="/information-centre"
              className="nc-focus-ring-dark hidden xl:inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{t('common:nav.infoCentre')}</span>
            </Link>
            <Link
              to="/body-signals"
              className="nc-focus-ring-dark hidden xl:inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{t('common:nav.bodySignals')}</span>
            </Link>
            <Link
              to="/fitness"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime"
            >
              <Dumbbell className="h-3.5 w-3.5" />
              <span>{t('common:nav.fitness')}</span>
            </Link>
            <Link
              to="/dashboard"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{t('common:nav.dashboard')}</span>
            </Link>
            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-lime px-3.5 py-1.5 text-xs font-semibold text-forest-night hover:bg-clinical-white"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('common:nav.journey')}</span>
            </Link>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/18 text-clinical-white hover:border-lime cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Sub-Navigation Bar */}
        <nav
          aria-label={t('diet:smartPlanner.nav.ariaLabel')}
          className="hidden md:block border-t border-clinical-white/10 bg-dark-surface/90"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:px-6 lg:px-8">
            {PLANNER_TABS.map(({ to, end, key, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-lime text-forest-night font-semibold'
                      : 'text-clinical-white/80 hover:bg-forest-night hover:text-clinical-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t(`diet:smartPlanner.nav.${key}`)}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Mobile Global Navigation Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-clinical-white/10 bg-dark-surface px-4 py-3 space-y-1.5">
            <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-clinical-white">
              {t('common:nav.backToHome')}
            </Link>
            <Link to="/journey" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-clinical-white">
              {t('common:nav.journey')}
            </Link>
            <Link to="/body-signals" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-clinical-white">
              {t('common:nav.bodySignals')}
            </Link>
            <Link to="/information-centre" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-clinical-white">
              {t('common:nav.infoCentre')}
            </Link>
            <Link to="/fitness" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-clinical-white">
              {t('common:nav.fitness')}
            </Link>
            <Link to="/dashboard" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-clinical-white">
              {t('common:nav.dashboard')}
            </Link>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
        <EnglishFallbackNotice />

        {/* Non-blocking Preferences Changed Banner */}
        {preferencesChangedSinceGeneration && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-leaf/30 bg-sage-mist px-4 py-3 text-xs text-forest-night"
          >
            <span>
              {t('diet:smartPlanner.prefsChangedBanner', {
                conflicts: conflictSlots.length,
              })}
            </span>
            <button
              type="button"
              onClick={() => generateNewWeekPlan({ preserveFixed: true })}
              className="nc-focus-ring inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-forest-night px-4 py-1.5 font-semibold text-lime cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t('diet:smartPlanner.actions.updatePlanNow')}</span>
            </button>
          </div>
        )}

        {/* Loading or Error Banner for Lazy USDA Catalog */}
        {recipesError ? (
          <div
            role="alert"
            className="rounded-3xl border border-chilli/35 bg-clinical-white p-6 text-center space-y-3"
          >
            <p className="font-semibold text-chilli">{recipesError}</p>
            <button
              type="button"
              onClick={retryLoadRecipes}
              className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-forest-night px-4 text-xs font-semibold text-lime cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t('diet:foodExplorer.retry')}</span>
            </button>
          </div>
        ) : !recipesReady ? (
          <div
            aria-busy="true"
            className="rounded-3xl border border-forest-night/12 bg-clinical-white p-8 text-center font-mono text-xs text-forest-night/70"
          >
            {t('diet:smartPlanner.loadingCatalog')}
          </div>
        ) : (
          <PlannerErrorBoundary>
            <Suspense
              fallback={
                <div className="rounded-3xl border border-forest-night/12 bg-clinical-white p-8 font-mono text-xs text-forest-night/70">
                  {t('diet:smartPlanner.loadingCatalog')}
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </PlannerErrorBoundary>
        )}
      </main>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label={t('diet:smartPlanner.nav.ariaLabel')}
        className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-clinical-white/15 bg-forest-night/96 px-1.5 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div className="grid grid-cols-5 gap-1">
          {PLANNER_TABS.map(({ to, end, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nc-focus-ring-dark flex min-h-[46px] flex-col items-center justify-center rounded-xl px-1 py-1 text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'bg-lime text-forest-night font-semibold'
                    : 'text-clinical-white/80'
                }`
              }
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span className="truncate max-w-full">
                {t(`diet:smartPlanner.nav.${key}`)}
              </span>
            </NavLink>
          ))}
        </div>
      </nav>

      <PlannerSettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  )
}

export function PlannerRouteShell() {
  return (
    <SmartPlannerProvider>
      <PlannerShellInner />
    </SmartPlannerProvider>
  )
}
