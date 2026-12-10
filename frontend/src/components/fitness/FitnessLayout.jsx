import { Component } from 'react'
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarDays,
  Dumbbell,
  Home,
  Library,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { useFitness } from '../../context/FitnessContext'
import { Logo } from '../common/Logo'
import { LanguageSelector } from '../navigation/LanguageSelector'

class FitnessRouteErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl rounded-3xl border border-chilli/40 bg-dark-surface p-6 text-center text-clinical-white">
          <p className="font-serif text-xl font-semibold">{this.props.fallbackTitle}</p>
          <p className="mt-2 text-sm text-sage-mist">{this.props.fallbackBody}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 min-h-[44px] cursor-pointer rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night"
          >
            {this.props.retryLabel}
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export function FitnessLayout({ children, hideChrome = false }) {
  const { t } = useTranslation(['fitness', 'common'])
  const { catalogState, refreshCatalog, safetyAccepted, acceptSafetyAck, sessionDraft } =
    useFitness()

  if (hideChrome) {
    return (
      <div className="min-h-screen bg-night text-clinical-white">
        <FitnessRouteErrorBoundary
          fallbackTitle={t('fitness:errors.genericTitle')}
          fallbackBody={t('fitness:errors.genericBody')}
          retryLabel={t('fitness:actions.retry')}
        >
          {children}
        </FitnessRouteErrorBoundary>
      </div>
    )
  }

  const navItems = [
    { to: '/fitness', end: true, icon: Home, label: t('fitness:nav.home') },
    { to: '/fitness/trainer', icon: Sparkles, label: t('fitness:nav.trainer') },
    { to: '/fitness/plan', icon: CalendarDays, label: t('fitness:nav.plan') },
    { to: '/fitness/library', icon: Library, label: t('fitness:nav.library') },
    { to: '/fitness/progress', icon: Activity, label: t('fitness:nav.progress') },
  ]

  const isOfflineOrSnapshot =
    catalogState.mode === 'snapshot' ||
    catalogState.mode === 'cache' ||
    catalogState.mode === 'local-only'

  return (
    <div className="min-h-screen bg-forest-night text-clinical-white pb-24 md:pb-12">
      {/* Top Sticky Bar */}
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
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
              className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/15 bg-dark-surface px-3 py-1.5 text-xs font-medium text-clinical-white/85 hover:border-lime hover:text-lime"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
            </Link>
          </div>

          {/* Desktop Sub-navigation */}
          <nav
            aria-label={t('fitness:nav.ariaLabel')}
            className="hidden md:flex items-center gap-1 rounded-full border border-clinical-white/12 bg-dark-surface/90 p-1"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nc-focus-ring-dark inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-lime text-forest-night'
                      : 'text-sage-mist/85 hover:text-clinical-white'
                  }`
                }
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSelector darkSurface />
            <Link
              to="/dashboard"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/15 bg-dark-surface px-3 py-1.5 text-xs font-medium text-clinical-white hover:border-lime hover:text-lime"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{t('common:nav.dashboard')}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8 space-y-5">
        {/* In-progress session resume banner */}
        {sessionDraft && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime/45 bg-lime/12 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-clinical-white">
              <Dumbbell className="h-4 w-4 text-lime" />
              <span>
                {t('fitness:session.resumeBanner', { title: sessionDraft.title })}
              </span>
            </div>
            <Link
              to={`/fitness/session/${encodeURIComponent(sessionDraft.workoutId)}`}
              className="inline-flex min-h-[38px] items-center rounded-full bg-lime px-4 py-1.5 font-semibold text-forest-night hover:bg-clinical-white"
            >
              {t('fitness:session.resumeAction')}
            </Link>
          </div>
        )}

        {/* First-use Health & Safety Acknowledgement */}
        {!safetyAccepted && (
          <div
            role="region"
            aria-label={t('fitness:safety.ackTitle')}
            className="rounded-3xl border border-lime/35 bg-dark-surface p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
                <div className="space-y-1">
                  <p className="font-serif text-base font-semibold text-clinical-white">
                    {t('fitness:safety.ackTitle')}
                  </p>
                  <p className="text-xs leading-relaxed text-sage-mist/85">
                    {t('fitness:safety.ackBody')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={acceptSafetyAck}
                className="nc-focus-ring-dark min-h-[44px] shrink-0 cursor-pointer rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white"
              >
                {t('fitness:safety.ackButton')}
              </button>
            </div>
          </div>
        )}

        {/* Honest Data Mode Banner (Offline / Snapshot / Cache / Error) */}
        {(isOfflineOrSnapshot || catalogState.error) && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-clinical-white/15 bg-dark-surface/80 px-4 py-2.5 text-xs text-sage-mist"
          >
            <div className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 shrink-0 text-turmeric" />
              <span>
                {catalogState.mode === 'cache'
                  ? t('fitness:dataMode.cache')
                  : catalogState.mode === 'snapshot'
                    ? t('fitness:dataMode.snapshot')
                    : t('fitness:dataMode.localOnly')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => refreshCatalog(true)}
              className="nc-focus-ring-dark inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/20 px-3 py-1 font-mono text-[11px] text-clinical-white hover:border-lime hover:text-lime"
            >
              <RefreshCw className={`h-3 w-3 ${catalogState.loading ? 'animate-spin' : ''}`} />
              <span>{t('fitness:actions.retry')}</span>
            </button>
          </div>
        )}

        <FitnessRouteErrorBoundary
          fallbackTitle={t('fitness:errors.genericTitle')}
          fallbackBody={t('fitness:errors.genericBody')}
          retryLabel={t('fitness:actions.retry')}
        >
          {children}
        </FitnessRouteErrorBoundary>

        {/* Subtle Safety + Sources Footer Link */}
        <footer className="mt-10 flex flex-col gap-3 rounded-2xl border border-clinical-white/10 bg-dark-surface/70 p-4 text-xs text-sage-mist/75 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
            <span>{t('fitness:safety.persistentNote')}</span>
          </div>
          <Link
            to="/fitness/sources"
            className="nc-focus-ring-dark inline-flex min-h-[38px] shrink-0 items-center gap-1.5 font-mono text-[11px] text-lime underline hover:text-clinical-white"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{t('fitness:nav.sources')}</span>
          </Link>
        </footer>
      </main>

      {/* Mobile Bottom Navigation Bar with Safe Area */}
      <nav
        aria-label={t('fitness:nav.mobileAriaLabel')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-clinical-white/12 bg-forest-night/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-lime' : 'text-sage-mist/75 hover:text-clinical-white'
                }`
              }
            >
              <item.icon className="h-4.5 w-4.5" />
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
