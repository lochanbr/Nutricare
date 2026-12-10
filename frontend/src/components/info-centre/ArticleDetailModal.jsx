import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, CheckCircle2, Clock, Sparkles, X } from 'lucide-react'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function ArticleDetailModal({ article, onClose }) {
  const prefersReduced = useReducedMotionPreference()

  useEffect(() => {
    if (!article) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [article, onClose])

  if (!article) return null

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ic-article-title"
        className="fixed inset-0 z-50 flex items-end justify-center bg-night/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div aria-hidden="true" onClick={onClose} className="fixed inset-0" />

        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: ORGANIC_EASE }}
          className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-forest-night/15 bg-paper p-5 text-forest-night sm:rounded-3xl sm:p-8 space-y-6"
        >
          {/* Top Bar */}
          <div className="flex items-start justify-between gap-4 border-b border-forest-night/12 pb-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-full bg-leaf px-2.5 py-0.5 text-clinical-white">
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1 text-forest-night/65">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{article.readingTimeMinutes} min read</span>
                </span>
                <span className="text-forest-night/55">
                  Last reviewed: {article.lastReviewed}
                </span>
              </div>

              <h2
                id="ic-article-title"
                className="font-display text-2xl font-semibold leading-tight text-forest-night sm:text-3xl"
              >
                {article.title}
              </h2>
              <p className="text-sm leading-relaxed text-forest-night/78">
                {article.intro}
              </p>
            </div>

            <button
              type="button"
              aria-label="Close article"
              onClick={onClose}
              className="nc-focus-ring inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-forest-night/18 bg-clinical-white text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Main Explanation */}
          <div className="space-y-3 text-base leading-[1.7] text-forest-night/88">
            {article.explanation.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* Important Points */}
          <div className="rounded-2xl border border-leaf/25 bg-clinical-white p-5 space-y-2.5">
            <h3 className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-leaf">
              <CheckCircle2 className="h-4 w-4" />
              <span>Important Points</span>
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-forest-night/84">
              {article.importantPoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Practical Everyday Recommendations */}
          <div className="rounded-2xl border border-forest-night/12 bg-sage-mist/75 p-5 space-y-2.5">
            <h3 className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-leaf">
              <Sparkles className="h-4 w-4" />
              <span>Practical Everyday Recommendations</span>
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-forest-night/84">
              {article.practicalRecommendations.map((rec) => (
                <li key={rec}>• {rec}</li>
              ))}
            </ul>
          </div>

          {/* References & Editorial Note */}
          <div className="border-t border-forest-night/12 pt-4 space-y-2 text-xs text-forest-night/70">
            <div className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-leaf">
              <BookOpen className="h-3.5 w-3.5" />
              <span>References</span>
            </div>
            <ul className="space-y-1">
              {article.references.map((ref) => (
                <li key={ref}>— {ref}</li>
              ))}
            </ul>
            <p className="pt-1 font-mono text-[11px] text-forest-night/55">
              Educational summary only; not individually reviewed by a clinician and not medical advice.
            </p>
          </div>
        </motion.article>
      </div>
    </AnimatePresence>
  )
}
