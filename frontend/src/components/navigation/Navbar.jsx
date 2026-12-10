import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ChevronDown, Menu, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { useScrollState } from '../../hooks/useScrollState'
import { Button } from '../common/Button'
import { Logo } from '../common/Logo'
import { LanguageSelector } from './LanguageSelector'
import { MobileMenu } from './MobileMenu'
import { ToolsDropdown } from './ToolsDropdown'

export function Navbar() {
  const { t } = useHealthJourney()
  const navigate = useNavigate()
  const { isScrolled, isOverDarkSurface } = useScrollState(24)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const toolsRef = useRef(null)

  useEffect(() => {
    const handleOutside = (event) => {
      if (toolsRef.current && !toolsRef.current.contains(event.target)) {
        setToolsOpen(false)
      }
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setToolsOpen(false)
        setMobileOpen(false)
      }
    }
    const handleOpenTools = () => {
      if (window.innerWidth >= 1024) {
        setToolsOpen(true)
      } else {
        setMobileOpen(true)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    window.addEventListener('nutricare:open-tools', handleOpenTools)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
      window.removeEventListener('nutricare:open-tools', handleOpenTools)
    }
  }, [])

  const navSurfaceClass = isOverDarkSurface
    ? 'bg-forest-night/88 border-b border-clinical-white/12 text-clinical-white backdrop-blur-md'
    : isScrolled
      ? 'bg-paper/85 border-b border-forest-night/10 text-forest-night backdrop-blur-md'
      : 'bg-paper/45 border-b border-transparent text-forest-night backdrop-blur-[2px]'

  const linkClass = isOverDarkSurface
    ? 'nc-focus-ring-dark text-clinical-white/88 hover:text-lime'
    : 'nc-focus-ring text-forest-night/85 hover:text-leaf'

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${navSurfaceClass}`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        {/* Left: Brand logo */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={`inline-flex min-h-[44px] items-center rounded-full px-1 ${
            isOverDarkSurface ? 'nc-focus-ring-dark' : 'nc-focus-ring'
          }`}
        >
          <Logo darkSurface={isOverDarkSurface} />
        </Link>

        {/* Centre: Desktop navigation */}
        <div
          ref={toolsRef}
          className="relative hidden lg:flex items-center gap-2"
        >
          <button
            type="button"
            aria-expanded={toolsOpen}
            onClick={() => setToolsOpen((prev) => !prev)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${linkClass}`}
          >
            <span>{t.nav.tools}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                toolsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('/information-centre')}
            className={`inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${linkClass}`}
          >
            {t.nav.learn}
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className={`inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${linkClass}`}
          >
            {t.nav.yourSpace}
          </button>

          <Link
            to="/label-lens"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${linkClass}`}
          >
            <span>{t.nav.labelLens || 'Label Lens'}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-lime"
            />
          </Link>

          <Link
            to="/body-signals"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${linkClass}`}
          >
            <span>{t.nav.bodySignals || 'Body Signals'}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-lime"
            />
          </Link>

          <Link
            to="/information-centre"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors ${linkClass}`}
          >
            <span>{t.nav.infoCentre || 'Info Centre'}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-lime"
            />
          </Link>

          <Link
            to="/diet-planner"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors ${linkClass}`}
          >
            <span>{t.nav.dietPlanner || 'Diet Planner'}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-lime"
            />
          </Link>

          <Link
            to="/fitness"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors ${linkClass}`}
          >
            <span>{t.nav.fitness || 'Fitness'}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-lime"
            />
          </Link>

          <Link
            to="/dashboard"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors ${linkClass}`}
          >
            <span>{t.nav.dashboard || 'Progress Dashboard'}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-lime"
            />
          </Link>

          <AnimatePresence>
            {toolsOpen && <ToolsDropdown onClose={() => setToolsOpen(false)} />}
          </AnimatePresence>
        </div>

        {/* Right: Language selector (desktop & mobile) + Primary CTA (tablet/desktop) + Mobile toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector darkSurface={isOverDarkSurface} />

          <div className="hidden md:block">
            <Button
              size="sm"
              variant={isOverDarkSurface ? 'primaryDark' : 'primary'}
              onClick={() => navigate('/journey')}
            >
              {t.nav.startJourney}
            </Button>
          </div>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              isOverDarkSurface
                ? 'nc-focus-ring-dark border-clinical-white/20 text-clinical-white hover:bg-clinical-white/10'
                : 'nc-focus-ring border-forest-night/15 text-forest-night hover:bg-sage-mist/70'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  )
}
