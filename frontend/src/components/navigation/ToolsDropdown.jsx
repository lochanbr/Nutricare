import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { TOOLS_GROUPS } from '../../data/navigation'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function ToolsDropdown({ onClose }) {
  const { t } = useHealthJourney()
  const { t: ti18n } = useTranslation(['home', 'common'])
  const prefersReduced = useReducedMotionPreference()

  return (
    <motion.div
      role="region"
      aria-label={t.nav.toolsHeading}
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: 6 }}
      transition={{ duration: 0.22, ease: ORGANIC_EASE }}
      className="absolute left-1/2 top-full mt-3 w-[min(92vw,760px)] -translate-x-1/2 rounded-3xl border border-forest-night/14 bg-clinical-white p-6 text-forest-night shadow-sm z-50"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-forest-night/10 pb-3">
        <div>
          <p className="font-display text-lg font-medium text-forest-night">
            {t.nav.toolsHeading}
          </p>
          <p className="text-xs text-forest-night/70">{t.nav.toolsSubheading}</p>
        </div>
        <span className="rounded-full border border-forest-night/12 bg-paper px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-leaf">
          {t.nav.upcomingBadge}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS_GROUPS.map((group) => (
          <div
            key={group.id}
            className="rounded-2xl border border-forest-night/10 bg-paper/65 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium text-leaf">
                {group.stage}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-forest-night/50">
                {t.nav.upcomingBadge}
              </span>
            </div>
            <h3 className="mt-1 font-display text-base font-medium text-forest-night">
              {ti18n(`home:tools.groups.${group.id}.title`, { defaultValue: group.title })}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-forest-night/68">
              {ti18n(`home:tools.groups.${group.id}.summary`, { defaultValue: group.summary })}
            </p>

            <ul className="mt-3 space-y-2 border-t border-forest-night/8 pt-2.5">
              {group.items.map((item) => (
                <li key={item.id} className="text-xs">
                  {item.route ? (
                    <Link
                      to={item.route}
                      onClick={onClose}
                      className="nc-focus-ring flex items-start justify-between gap-2 rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-sage-mist/70"
                    >
                      <div>
                        <span className="block font-semibold text-leaf">
                          {item.name}
                        </span>
                        <span className="block text-[11px] text-forest-night/68">
                          {item.description}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-lime/55 px-2 py-0.5 font-mono text-[10px] font-medium text-forest-night">
                        {item.status}
                      </span>
                    </Link>
                  ) : (
                    <div
                      className="flex items-start justify-between gap-2"
                      aria-disabled="true"
                    >
                      <div>
                        <span className="block font-medium text-forest-night/85">
                          {item.name}
                        </span>
                        <span className="block text-[11px] text-forest-night/58">
                          {item.description}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-sage-mist px-2 py-0.5 font-mono text-[10px] text-forest-night/70">
                        {item.status}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-forest-night/65">
        <span>Preview roadmap — interactive tools unlock in Phases 2–6.</span>
        <button
          type="button"
          onClick={onClose}
          className="nc-focus-ring min-h-[44px] rounded-full px-3 py-1 font-medium text-leaf hover:bg-sage-mist/60 cursor-pointer"
        >
          Close
        </button>
      </div>
    </motion.div>
  )
}
