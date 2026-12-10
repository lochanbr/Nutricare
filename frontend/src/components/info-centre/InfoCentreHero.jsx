import { ArrowDownRight, BookOpen, Search, Sparkles, X } from 'lucide-react'
import { DAILY_HEALTH_INSIGHTS } from '../../data/infoCentreData'
import { scrollToSection } from '../../utils/scrollToSection'

const FEATURED_TOPICS = [
  { label: 'Nutrition & Diet', target: 'knowledge-library', category: 'Nutrition and Diet' },
  { label: 'Myth vs Fact', target: 'myth-vs-fact' },
  { label: 'Daily Habits', target: 'habits-comparison' },
  { label: 'Know Your Nutrients', target: 'know-your-nutrients' },
  { label: 'Common Conditions', target: 'common-conditions' },
]

export function InfoCentreHero({
  searchQuery,
  onSearchChange,
  onSelectCategory,
}) {
  const featuredInsight = DAILY_HEALTH_INSIGHTS[0]

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    scrollToSection('knowledge-library')
  }

  return (
    <section className="relative overflow-hidden border-b border-clinical-white/10 bg-forest-night pt-8 pb-14 text-clinical-white sm:pt-12 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial Headline, Search Bar & Featured Topics */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
                INFORMATION CENTRE · HEALTH KNOWLEDGE LIBRARY
              </p>
              <h1 className="mt-3 font-display text-[2.4rem] leading-[1.07] font-semibold tracking-[-0.025em] text-clinical-white sm:text-[3.25rem] lg:text-[3.65rem]">
                Small discoveries.{' '}
                <span className="italic font-medium text-lime">
                  Healthier decisions.
                </span>
              </h1>
              <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-clinical-white/78 sm:text-lg">
                Explore the science behind everyday health. Learn about nutrition, movement, sleep and the habits that shape your wellbeing.
              </p>
            </div>

            {/* Prominent Search Bar */}
            <form onSubmit={handleSearchSubmit} className="relative max-w-xl">
              <label htmlFor="ic-hero-search" className="sr-only">
                Search health articles and topics
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-lime/80"
              />
              <input
                id="ic-hero-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search articles, e.g. iron, sleep, hydration, diabetes..."
                className="nc-focus-ring-dark min-h-[54px] w-full rounded-full border border-clinical-white/18 bg-dark-surface/90 pl-12 pr-28 text-sm text-clinical-white placeholder:text-clinical-white/42 focus:border-lime/75"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="nc-focus-ring-dark absolute right-24 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-clinical-white/60 hover:text-lime cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                className="nc-focus-ring-dark absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[42px] rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors cursor-pointer"
              >
                Explore
              </button>
            </form>

            {/* Featured Topic Links */}
            <div className="space-y-2">
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-clinical-white/55">
                Featured Topics
              </span>
              <div className="flex flex-wrap gap-2">
                {FEATURED_TOPICS.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    onClick={() => {
                      if (topic.category) {
                        onSelectCategory(topic.category)
                      }
                      scrollToSection(topic.target)
                    }}
                    className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/16 bg-dark-surface/75 px-3.5 py-1.5 text-xs font-medium text-clinical-white/85 hover:border-lime/55 hover:text-lime transition-colors cursor-pointer"
                  >
                    <span>{topic.label}</span>
                    <ArrowDownRight className="h-3.5 w-3.5 text-lime/75" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Editorial Botanical Illustration + Small Daily Health Insight */}
          <div className="lg:col-span-5 space-y-4">
            {/* Editorial SVG illustration card */}
            <div className="relative overflow-hidden rounded-3xl border border-clinical-white/14 bg-dark-surface/75 p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Everyday Wellness Journal</span>
                </span>
                <span className="font-mono text-[11px] text-clinical-white/50">
                  8 Categories · 16 Guides
                </span>
              </div>

              {/* Subtle organic wellness SVG geometry */}
              <svg
                viewBox="0 0 360 150"
                fill="none"
                aria-hidden="true"
                className="mt-4 w-full"
              >
                <circle
                  cx="180"
                  cy="75"
                  r="64"
                  stroke="rgba(183, 243, 74, 0.22)"
                  strokeWidth="1.25"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="180"
                  cy="75"
                  r="44"
                  fill="rgba(31, 92, 63, 0.35)"
                  stroke="rgba(251, 253, 251, 0.2)"
                  strokeWidth="1.25"
                />
                {/* Open book & sprout leaf motif */}
                <path
                  d="M 142 88 Q 162 76 180 88 Q 198 76 218 88 V 58 Q 198 48 180 58 Q 162 48 142 58 Z"
                  stroke="#FBFDFB"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  fill="rgba(13, 34, 24, 0.55)"
                />
                <path d="M 180 58 V 88" stroke="#B7F34A" strokeWidth="1.5" />
                <path
                  d="M 180 50 C 180 38 191 32 198 34 C 197 44 189 50 180 50 Z"
                  fill="#B7F34A"
                />
                <path
                  d="M 180 52 C 180 42 170 36 163 38 C 164 47 172 52 180 52 Z"
                  fill="#56B881"
                />
                <circle cx="88" cy="48" r="3.5" fill="#B7F34A" />
                <circle cx="272" cy="102" r="3.5" fill="#E9A93B" />
              </svg>

              {/* Small Daily Health Insight */}
              <div className="mt-3 rounded-2xl border border-lime/25 bg-forest-night/85 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                    <Sparkles className="h-3 w-3" />
                    <span>Daily Health Insight</span>
                  </span>
                  <span className="font-mono text-[10px] text-clinical-white/50">
                    General tip
                  </span>
                </div>
                <p className="font-display text-base font-medium text-clinical-white">
                  {featuredInsight.title}
                </p>
                <p className="text-xs leading-relaxed text-clinical-white/74">
                  {featuredInsight.summary}
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('daily-insights')}
                  className="nc-focus-ring-dark inline-flex min-h-[34px] items-center gap-1 font-mono text-[11px] text-lime hover:underline cursor-pointer"
                >
                  <span>Explore more insights</span>
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
