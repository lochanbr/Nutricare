import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES } from '../../i18n'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function LanguageSelector({ darkSurface = false }) {
  const { language, setLanguage } = useHealthJourney()
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const prefersReduced = useReducedMotionPreference()

  const activeLang =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) ||
    SUPPORTED_LANGUAGES[0]

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('nav.languageLabel')}: ${activeLang.nativeLabel}`}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer ${
          darkSurface
            ? 'nc-focus-ring-dark border-clinical-white/20 bg-dark-surface/70 text-clinical-white hover:border-lime/50'
            : 'nc-focus-ring border-forest-night/15 bg-clinical-white/75 text-forest-night hover:border-leaf/40 hover:bg-sage-mist/60'
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 opacity-80" />
        <span className="font-mono uppercase tracking-wider">{activeLang.shortCode}</span>
        <span className="hidden xl:inline whitespace-nowrap">{activeLang.nativeLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t('nav.languageLabel')}
            initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: ORGANIC_EASE }}
            className="absolute right-0 mt-2 w-52 origin-top-right rounded-2xl border border-forest-night/14 bg-clinical-white p-1.5 text-forest-night shadow-sm z-50"
          >
            {SUPPORTED_LANGUAGES.map((item) => {
              const isSelected = item.code === language
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setLanguage(item.code)
                      setOpen(false)
                    }}
                    className={`nc-focus-ring flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-mint text-leaf font-semibold'
                        : 'text-forest-night hover:bg-sage-mist/65'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[11px] uppercase text-forest-night/55 w-6">
                        {item.shortCode}
                      </span>
                      <span>{item.nativeLabel}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 text-leaf" />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
