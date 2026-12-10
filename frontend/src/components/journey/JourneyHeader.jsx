import { ArrowLeft, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Logo } from '../common/Logo'
import { LanguageSelector } from '../navigation/LanguageSelector'

export function JourneyHeader({ onReset }) {
  const { t } = useTranslation(['journey', 'common'])
  return (
    <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/92 text-clinical-white backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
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
            className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/70 px-3 py-2 text-xs font-medium text-clinical-white/85 hover:border-lime/50 hover:text-lime transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xs:inline sm:inline">{t('common:nav.backToHome')}</span>
            <span className="sm:hidden">{t('common:nav.home')}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSelector darkSurface />

          <button
            type="button"
            onClick={onReset}
            className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/70 px-3 py-2 font-mono text-xs text-clinical-white/80 hover:border-lime/50 hover:text-lime transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t('journey:header.reset')}</span>
            <span className="sm:hidden">{t('common:actions.reset')}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
