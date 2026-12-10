import { useState } from 'react'
import { ChevronDown, ExternalLink, Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function CreditsDisclosure({ exercise, visual }) {
  const { t } = useTranslation('fitness')
  const [open, setOpen] = useState(false)

  const items = [
    ...(visual?.attribution || []),
    ...(exercise?.licence?.author
      ? [
          {
            role: t('sources.exerciseRecord'),
            author: exercise.licence.author,
            license: exercise.licence.name,
            url: exercise.licence.sourceUrl || exercise.licence.url || '',
          },
        ]
      : []),
  ]

  if (items.length === 0) return null

  return (
    <div className="rounded-2xl border border-clinical-white/12 bg-forest-night/60 text-xs text-sage-mist">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="nc-focus-ring-dark flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left hover:text-lime"
      >
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
          <Info className="h-3.5 w-3.5 text-lime" />
          <span>{t('sources.creditsLabel')}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="space-y-2 border-t border-clinical-white/10 px-4 py-3 text-[11px] leading-relaxed">
          {items.map((item, idx) => (
            <div key={`${item.role}-${idx}`} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-clinical-white">{item.role}:</span>{' '}
                <span>{item.author}</span> ·{' '}
                <span className="font-mono text-lime">{item.license}</span>
              </div>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-lime underline hover:text-clinical-white"
                >
                  <span>{t('sources.viewSource')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
