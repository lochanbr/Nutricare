import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/**
 * Displays a transparent badge/banner whenever an interface page contains
 * long-form dataset content whose detailed medical/recipe prose remains in English,
 * satisfying Phase 8 Section 5 & Section 6 transparency rules.
 */
export function EnglishFallbackNotice({ darkSurface = false, compact = false }) {
  const { t, i18n } = useTranslation('common')
  if (!i18n.language || i18n.language === 'en') return null

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] ${
          darkSurface
            ? 'border-clinical-white/18 bg-dark-surface/75 text-clinical-white/75'
            : 'border-forest-night/14 bg-paper text-forest-night/75'
        }`}
      >
        <Globe className="h-3 w-3 text-leaf shrink-0" />
        <span>{t('privacy.englishContentBadge')}</span>
      </span>
    )
  }

  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-relaxed ${
        darkSurface
          ? 'border-clinical-white/14 bg-dark-surface/75 text-clinical-white/80'
          : 'border-forest-night/14 bg-sage-mist/60 text-forest-night/80'
      }`}
    >
      <Globe className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
      <p>{t('privacy.englishNotice')}</p>
    </div>
  )
}
