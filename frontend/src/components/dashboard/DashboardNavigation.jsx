import { useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Compass,
  Dumbbell,
  Eye,
  EyeOff,
  Menu,
  ShieldCheck,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Logo } from '../common/Logo'
import { LanguageSelector } from '../navigation/LanguageSelector'
import { ProgressReportGenerator } from './ProgressReportGenerator'

export function DashboardNavigation({
  activeTab,
  onTabChange,
  dashboardOptIn,
  onToggleOptIn,
  onDeleteAllTracking,
  isSamplePreview,
  onToggleSamplePreview,
  reportModel,
  hasRealData,
}) {
  const { t } = useTranslation(['dashboard', 'common'])
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const tabs = [
    { id: 'today', label: t('dashboard:tabs.today') },
    { id: 'week', label: t('dashboard:tabs.week') },
    { id: 'progress', label: t('dashboard:tabs.progress') },
  ]

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/95 text-clinical-white backdrop-blur-md">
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
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white/85 transition-colors hover:border-lime/50 hover:text-lime"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
              <span className="sm:hidden">{t('common:nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/diet-planner"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white transition-colors hover:border-lime/55 hover:text-lime"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span>{t('common:nav.dietPlanner')}</span>
            </Link>

            <Link
              to="/fitness"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white transition-colors hover:border-lime/55 hover:text-lime"
            >
              <Dumbbell className="h-3.5 w-3.5" />
              <span>{t('common:nav.fitness')}</span>
            </Link>

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night transition-colors hover:bg-clinical-white"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('common:nav.journey')}</span>
            </Link>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-clinical-white/18 text-clinical-white hover:border-lime/55 md:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="space-y-2 border-t border-clinical-white/10 bg-dark-surface px-4 py-4 md:hidden">
            <Link
              to="/"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              {t('common:nav.backToHome')}
            </Link>
            <Link
              to="/journey"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              {t('common:nav.journey')}
            </Link>
            <Link
              to="/diet-planner"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              {t('common:nav.dietPlanner')}
            </Link>
            <Link
              to="/fitness"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              {t('common:nav.fitness')}
            </Link>
            <Link
              to="/label-lens"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              {t('common:nav.labelLens')}
            </Link>
            <Link
              to="/body-signals"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              {t('common:nav.bodySignals')}
            </Link>
          </div>
        )}
      </header>

      {/* Hero Header + Primary Dashboard Tabs + Privacy & Sample Controls */}
      <section className="border-b border-clinical-white/10 bg-forest-night text-clinical-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 lg:px-8 lg:pt-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-lime">
                <Calendar className="h-3.5 w-3.5" />
                <span>{t('dashboard:eyebrow')}</span>
              </div>

              <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-clinical-white sm:text-4xl lg:text-5xl">
                {t('dashboard:titlePrefix')}{' '}
                <span className="text-lime">{t('dashboard:titleHighlight')}</span>
              </h1>
              <p className="mt-3 text-base leading-relaxed text-sage-mist/85 sm:text-lg">
                {t('dashboard:subtitle')}
              </p>
            </div>

            {/* Action toolbar: Sample preview toggle + Export PDF */}
            <div className="flex flex-wrap items-center gap-3 print:hidden">
              <button
                type="button"
                onClick={onToggleSamplePreview}
                className={`nc-focus-ring-dark inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  isSamplePreview
                    ? 'border-turmeric bg-turmeric/20 text-turmeric hover:bg-turmeric/30'
                    : 'border-clinical-white/20 bg-dark-surface text-clinical-white hover:border-lime/60 hover:text-lime'
                }`}
              >
                {isSamplePreview ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                <span>
                  {isSamplePreview
                    ? t('dashboard:sample.toggleOn')
                    : t('dashboard:sample.toggleOff')}
                </span>
              </button>

              <ProgressReportGenerator
                reportModel={reportModel}
                hasRealData={hasRealData}
              />
            </div>
          </div>

          {/* Primary TODAY / WEEK / PROGRESS tabs */}
          <div
            role="tablist"
            aria-label="Dashboard Sections"
            className="mt-8 inline-flex w-full max-w-md rounded-2xl border border-clinical-white/15 bg-dark-surface/90 p-1.5"
          >
            {tabs.map((tab) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onTabChange(tab.id)}
                  className={`nc-focus-ring-dark min-h-[44px] flex-1 cursor-pointer rounded-xl px-4 py-2 font-mono text-xs font-semibold tracking-[0.14em] transition-all ${
                    selected
                      ? 'bg-lime text-forest-night shadow-sm'
                      : 'text-sage-mist/80 hover:text-clinical-white'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Explicit Opt-in Local Storage & Privacy Control Strip */}
          <div className="mt-6 rounded-2xl border border-clinical-white/12 bg-dark-surface/75 p-4 print:hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-clinical-white">
                      {t('dashboard:privacy.bannerTitle')}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        dashboardOptIn
                          ? 'bg-lime/20 text-lime'
                          : 'bg-clinical-white/10 text-sage-mist/80'
                      }`}
                    >
                      {dashboardOptIn
                        ? t('dashboard:privacy.savedLocallyBadge')
                        : t('dashboard:privacy.sessionOnlyBadge')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-sage-mist/75">
                    {t('dashboard:privacy.explanation')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-clinical-white/15 bg-forest-night/70 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/50">
                  <input
                    type="checkbox"
                    checked={dashboardOptIn}
                    onChange={(e) => onToggleOptIn(e.target.checked)}
                    className="h-4 w-4 accent-lime"
                  />
                  <span>{t('dashboard:privacy.optInToggle')}</span>
                </label>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-chilli/40 bg-chilli/10 px-3 py-2 text-xs font-medium text-clinical-white transition-colors hover:bg-chilli/25"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-chilli" />
                    <span>{t('dashboard:privacy.deleteAll')}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteAllTracking()
                        setConfirmDelete(false)
                      }}
                      className="min-h-[44px] cursor-pointer rounded-xl bg-chilli px-3 py-2 text-xs font-semibold text-clinical-white hover:bg-chilli/90"
                    >
                      {t('dashboard:privacy.deleteAll')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[44px] cursor-pointer rounded-xl border border-clinical-white/20 px-3 py-2 text-xs font-medium text-clinical-white hover:bg-clinical-white/10"
                    >
                      {t('common:buttons.cancel', { defaultValue: 'Cancel' })}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Explicit Sample Data Warning Banner when toggled on */}
          {isSamplePreview && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2.5 rounded-2xl border border-turmeric/50 bg-turmeric/15 px-4 py-3 text-xs font-medium text-turmeric"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{t('dashboard:sample.banner')}</span>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
