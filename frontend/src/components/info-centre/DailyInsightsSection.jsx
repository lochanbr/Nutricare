import { useState } from 'react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { DAILY_HEALTH_INSIGHTS } from '../../data/infoCentreData'

export function DailyInsightsSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [showAll, setShowAll] = useState(false)

  const current = DAILY_HEALTH_INSIGHTS[activeIndex]

  const goPrev = () => {
    setActiveIndex(
      (prev) =>
        (prev - 1 + DAILY_HEALTH_INSIGHTS.length) % DAILY_HEALTH_INSIGHTS.length,
    )
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % DAILY_HEALTH_INSIGHTS.length)
  }

  return (
    <section
      id="daily-insights"
      aria-labelledby="ic-insights-heading"
      className="scroll-mt-16 border-b border-forest-night/10 bg-sage-mist/60 py-10 text-forest-night sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-leaf">
                <Sparkles className="h-3 w-3" />
                <span>Daily Health Insights · {current.category}</span>
              </span>
              <span className="font-mono text-[11px] text-forest-night/55">
                {activeIndex + 1} of {DAILY_HEALTH_INSIGHTS.length} · General educational reminder
              </span>
            </div>

            <h2
              id="ic-insights-heading"
              className="font-display text-2xl font-medium text-forest-night sm:text-[1.75rem]"
            >
              {current.title}
            </h2>
            <p className="text-sm leading-relaxed text-forest-night/78">
              {current.summary}
            </p>
            <p className="font-mono text-[11px] text-forest-night/55">
              Source: {current.source}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous insight"
              onClick={goPrev}
              className="nc-focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest-night/16 bg-paper text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next insight"
              onClick={goNext}
              className="nc-focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest-night/16 bg-paper text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
              className="nc-focus-ring inline-flex min-h-[44px] items-center rounded-full bg-leaf px-4 py-2 font-mono text-xs font-medium text-clinical-white hover:bg-forest-night transition-colors cursor-pointer"
            >
              {showAll ? 'Hide all insights' : 'Explore more insights'}
            </button>
          </div>
        </div>

        {showAll && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DAILY_HEALTH_INSIGHTS.map((insight, index) => (
              <button
                key={insight.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`nc-focus-ring rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                  index === activeIndex
                    ? 'border-leaf bg-mint/60'
                    : 'border-forest-night/12 bg-clinical-white hover:border-leaf/45'
                }`}
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-leaf">
                  {insight.category}
                </span>
                <h3 className="mt-1 font-display text-base font-medium text-forest-night">
                  {insight.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-forest-night/72">
                  {insight.summary}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
