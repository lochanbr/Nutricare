import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { TOOLS_GROUPS } from '../../data/navigation'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { scrollToSection } from '../../utils/scrollToSection'
import { ORGANIC_EASE } from '../animations/motionTokens'
import { Button } from '../common/Button'

export function MobileMenu({ isOpen, onClose }) {
  const { t } = useHealthJourney()
  const navigate = useNavigate()
  const prefersReduced = useReducedMotionPreference()

  const handleNavigateSection = (sectionId) => {
    onClose()
    window.setTimeout(() => {
      scrollToSection(sectionId)
    }, 80)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
          transition={{ duration: 0.28, ease: ORGANIC_EASE }}
          className="lg:hidden overflow-hidden border-t border-forest-night/10 bg-clinical-white/95 backdrop-blur-md text-forest-night"
        >
          <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
            {/* Primary navigation links */}
            <div className="flex flex-col gap-1.5">
              <Link
                to="/label-lens"
                onClick={onClose}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60"
              >
                <span>{t.nav.labelLens || 'Label Lens'}</span>
                <span className="rounded-full bg-lime/55 px-2.5 py-0.5 font-mono text-[11px] font-medium text-forest-night">
                  {t.nav.liveBadge || 'Live'}
                </span>
              </Link>

              <Link
                to="/body-signals"
                onClick={onClose}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60"
              >
                <span>{t.nav.bodySignals || 'Body Signals'}</span>
                <span className="rounded-full bg-lime/55 px-2.5 py-0.5 font-mono text-[11px] font-medium text-forest-night">
                  {t.nav.liveBadge || 'Live'}
                </span>
              </Link>

              <Link
                to="/information-centre"
                onClick={onClose}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60"
              >
                <span>{t.nav.infoCentre || 'Info Centre'}</span>
                <span className="rounded-full bg-lime/55 px-2.5 py-0.5 font-mono text-[11px] font-medium text-forest-night">
                  {t.nav.liveBadge || 'Live'}
                </span>
              </Link>

              <Link
                to="/diet-planner"
                onClick={onClose}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60"
              >
                <span>{t.nav.dietPlanner || 'Diet Planner'}</span>
                <span className="rounded-full bg-lime/55 px-2.5 py-0.5 font-mono text-[11px] font-medium text-forest-night">
                  {t.nav.liveBadge || 'Live'}
                </span>
              </Link>

              <Link
                to="/fitness"
                onClick={onClose}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60"
              >
                <span>{t.nav.fitness || 'Fitness & Gym Trainer'}</span>
                <span className="rounded-full bg-lime/55 px-2.5 py-0.5 font-mono text-[11px] font-medium text-forest-night">
                  {t.nav.liveBadge || 'Live'}
                </span>
              </Link>

              <Link
                to="/dashboard"
                onClick={onClose}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60"
              >
                <span>{t.nav.dashboard || 'Progress Dashboard'}</span>
                <span className="rounded-full bg-lime/55 px-2.5 py-0.5 font-mono text-[11px] font-medium text-forest-night">
                  {t.nav.liveBadge || 'Live'}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => handleNavigateSection('journey')}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60 cursor-pointer"
              >
                <span>{t.nav.learn}</span>
                <ArrowDownRight className="h-4 w-4 text-leaf" />
              </button>

              <button
                type="button"
                onClick={() => handleNavigateSection('energy-ring')}
                className="nc-focus-ring flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left font-medium text-forest-night hover:bg-sage-mist/60 cursor-pointer"
              >
                <span>{t.nav.yourSpace}</span>
                <span className="rounded-full bg-sage-mist px-2.5 py-0.5 font-mono text-[11px] text-leaf">
                  No sign-up
                </span>
              </button>
            </div>

            {/* Grouped Tools roadmap placeholders */}
            <div className="rounded-2xl border border-forest-night/10 bg-paper/75 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-leaf">
                  {t.nav.tools} · {t.nav.upcomingBadge}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TOOLS_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-xl border border-forest-night/10 bg-clinical-white/80 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-semibold text-forest-night">
                        {group.stage}. {group.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-forest-night/55">
                        {group.items[0]?.status}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {group.items.map((item) =>
                        item.route ? (
                          <Link
                            key={item.id}
                            to={item.route}
                            onClick={onClose}
                            className="inline-flex min-h-[34px] items-center rounded-full bg-leaf px-2.5 py-1 font-mono text-[11px] font-medium text-clinical-white"
                          >
                            {item.name} →
                          </Link>
                        ) : (
                          <span
                            key={item.id}
                            className="inline-flex items-center rounded-full bg-paper px-2.5 py-1 text-[11px] text-forest-night/68"
                          >
                            {item.name}
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                onClose()
                navigate('/journey')
              }}
            >
              {t.nav.startJourney}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
