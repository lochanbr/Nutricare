import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { HABIT_COMPARISONS } from '../../data/infoCentreData'

export function HabitsComparisonSection() {
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    HABIT_COMPARISONS[0].id,
  )
  const [acceptedChallenges, setAcceptedChallenges] = useState({})

  const active =
    HABIT_COMPARISONS.find((item) => item.id === selectedCategoryId) ||
    HABIT_COMPARISONS[0]

  const isChallengeAccepted = Boolean(acceptedChallenges[active.id])

  const toggleChallenge = (id) => {
    setAcceptedChallenges((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <section
      id="habits-comparison"
      aria-labelledby="ic-habits-heading"
      className="scroll-mt-16 border-t border-forest-night/10 bg-sage-mist/65 py-14 text-forest-night sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-leaf">
            Habits Comparison
          </p>
          <h2
            id="ic-habits-heading"
            className="mt-2 font-display text-3xl font-medium tracking-tight text-forest-night sm:text-4xl"
          >
            Good habits vs. patterns that drain you.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-forest-night/76">
            Everyday health rarely changes overnight. Compare common routines side by side and pick one realistic shift—without guilt or all-or-nothing rules.
          </p>
        </div>

        {/* 6 Category Tabs */}
        <div
          role="tablist"
          aria-label="Habit categories"
          className="flex flex-wrap gap-2"
        >
          {HABIT_COMPARISONS.map((cat) => {
            const isSelected = cat.id === active.id
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`nc-focus-ring min-h-[44px] rounded-full border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-leaf bg-leaf text-clinical-white'
                    : 'border-forest-night/14 bg-clinical-white text-forest-night/82 hover:border-leaf/45'
                }`}
              >
                {cat.title}
              </button>
            )
          })}
        </div>

        {/* Contrasting Comparison Panel */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Less Helpful Pattern */}
          <div className="lg:col-span-6 rounded-3xl border border-forest-night/14 bg-paper p-5 sm:p-7 space-y-3">
            <span className="inline-block rounded-full border border-chilli/35 bg-chilli/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-chilli">
              Less helpful everyday pattern
            </span>
            <h3 className="font-display text-xl font-medium text-forest-night sm:text-2xl">
              {active.lessHelpful.label}
            </h3>
            <p className="text-sm leading-relaxed text-forest-night/78">
              <strong className="font-semibold text-forest-night">
                Possible effect:
              </strong>{' '}
              {active.lessHelpful.effect}
            </p>
          </div>

          {/* Supportive Habit */}
          <div className="lg:col-span-6 rounded-3xl border border-leaf/35 bg-clinical-white p-5 sm:p-7 space-y-3">
            <span className="inline-block rounded-full bg-lime/65 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-forest-night font-medium">
              Supportive everyday habit
            </span>
            <h3 className="font-display text-xl font-medium text-forest-night sm:text-2xl">
              {active.supportive.label}
            </h3>
            <p className="text-sm leading-relaxed text-forest-night/82">
              <strong className="font-semibold text-forest-night">
                Possible effect:
              </strong>{' '}
              {active.supportive.effect}
            </p>
          </div>
        </div>

        {/* Realistic Alternative & Small Actionable Challenge */}
        <div className="grid grid-cols-1 gap-5 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-leaf">
              Realistic Alternative
            </span>
            <p className="text-sm leading-relaxed text-forest-night/85 sm:text-base">
              {active.alternative}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-leaf/25 bg-mint/55 p-4 space-y-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-leaf">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Small Actionable Challenge</span>
            </div>
            <p className="text-xs leading-relaxed text-forest-night/85">
              {active.challenge}
            </p>
            <button
              type="button"
              aria-pressed={isChallengeAccepted}
              onClick={() => toggleChallenge(active.id)}
              className={`nc-focus-ring inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                isChallengeAccepted
                  ? 'border-leaf bg-leaf text-clinical-white'
                  : 'border-leaf/40 bg-clinical-white text-leaf hover:bg-leaf hover:text-clinical-white'
              }`}
            >
              {isChallengeAccepted && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
              <span>
                {isChallengeAccepted ? 'Trying this today' : 'Try this small step'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
