import { useState } from 'react'
import { ArrowUpRight, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { NUTRIENTS } from '../../data/bodySignalsData'
import { EXTRA_MACRO_NUTRIENTS } from '../../data/infoCentreData'

const ALL_12_NUTRIENTS = [
  { id: 'protein', label: 'Protein', source: 'bodySignals' },
  { id: 'carbohydrates', label: 'Carbohydrates', source: 'macro' },
  { id: 'fats', label: 'Fats', source: 'macro' },
  { id: 'fibre', label: 'Fibre', source: 'macro' },
  { id: 'iron', label: 'Iron', source: 'bodySignals' },
  { id: 'calcium', label: 'Calcium', source: 'bodySignals' },
  { id: 'vitamin_a', label: 'Vitamin A', source: 'bodySignals' },
  { id: 'vitamin_b12', label: 'Vitamin B12', source: 'bodySignals' },
  { id: 'vitamin_c', label: 'Vitamin C', source: 'bodySignals' },
  { id: 'vitamin_d', label: 'Vitamin D', source: 'bodySignals' },
  { id: 'zinc', label: 'Zinc', source: 'bodySignals' },
  { id: 'folate', label: 'Folate', source: 'bodySignals' },
]

export function KnowYourNutrientsSection() {
  const [selectedId, setSelectedId] = useState('protein')

  const activeMeta =
    ALL_12_NUTRIENTS.find((n) => n.id === selectedId) || ALL_12_NUTRIENTS[0]

  const isFromBodySignals = activeMeta.source === 'bodySignals'
  const data = isFromBodySignals
    ? NUTRIENTS[activeMeta.id]
    : EXTRA_MACRO_NUTRIENTS[activeMeta.id]

  const showBodySignalsLink =
    isFromBodySignals || Boolean(data?.bodySignalsLinked)

  return (
    <section
      id="know-your-nutrients"
      aria-labelledby="ic-nutrients-heading"
      className="scroll-mt-16 border-t border-forest-night/10 bg-paper py-14 text-forest-night sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-leaf">
            Know Your Nutrients
          </p>
          <h2
            id="ic-nutrients-heading"
            className="mt-2 font-display text-3xl font-medium tracking-tight text-forest-night sm:text-4xl"
          >
            Twelve essential nutrients, clearly explained.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-forest-night/76">
            Explore what each nutrient does, why your body needs it, and everyday Indian food sources—including affordable pantry options.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Nutrient Selector List */}
          <div
            role="listbox"
            aria-label="Select a nutrient"
            className="lg:col-span-4 flex flex-wrap gap-2 lg:grid lg:grid-cols-2"
          >
            {ALL_12_NUTRIENTS.map((item) => {
              const isSelected = item.id === activeMeta.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`nc-focus-ring min-h-[46px] rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-leaf bg-leaf text-clinical-white'
                      : 'border-forest-night/14 bg-clinical-white text-forest-night hover:border-leaf/50'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Nutrient Educational Panel */}
          {data && (
            <article className="lg:col-span-8 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest-night/10 pb-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                    {data.shortRole}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-medium text-forest-night sm:text-3xl">
                    {data.name}
                  </h3>
                </div>

                {showBodySignalsLink && (
                  <Link
                    to="/body-signals"
                    className="nc-focus-ring inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-leaf/35 bg-mint/70 px-4 py-2 font-mono text-xs font-medium text-leaf hover:bg-leaf hover:text-clinical-white transition-colors"
                  >
                    <span>Explore in Body Signals</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-forest-night/10 bg-paper/70 p-4 space-y-1.5">
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                    What it is &amp; Role
                  </h4>
                  <p className="text-xs leading-relaxed text-forest-night/82">
                    {data.whatItIs ? `${data.whatItIs} ` : ''}
                    {data.mainFunction}
                  </p>
                </div>

                <div className="rounded-2xl border border-forest-night/10 bg-paper/70 p-4 space-y-1.5">
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-leaf">
                    Why the body needs it
                  </h4>
                  <p className="text-xs leading-relaxed text-forest-night/82">
                    {isFromBodySignals && data.bodySystems
                      ? `Supports ${data.bodySystems.map((s) => s.label.toLowerCase()).join(', ')}. `
                      : ''}
                    {data.inadequateIntakeInfo}
                  </p>
                </div>
              </div>

              {/* Food Sources */}
              <div className="space-y-3">
                <h4 className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-leaf">
                  <Utensils className="h-3.5 w-3.5" />
                  <span>Common Indian &amp; Affordable Food Sources</span>
                </h4>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {data.foodSources.map((food) => (
                    <div
                      key={food.name}
                      className="rounded-2xl border border-forest-night/10 bg-sage-mist/45 p-3.5"
                    >
                      <span className="block text-sm font-semibold text-forest-night">
                        {food.name}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-forest-night/74">
                        {food.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="border-t border-forest-night/10 pt-3 text-xs leading-relaxed text-forest-night/68">
                <strong className="font-medium text-forest-night">
                  Educational safety note:
                </strong>{' '}
                {data.safetyNotes}
              </p>
            </article>
          )}
        </div>
      </div>
    </section>
  )
}
