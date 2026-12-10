import { BookOpen, ShieldCheck } from 'lucide-react'
import { EDUCATIONAL_REFERENCES } from '../../data/bodySignalsData'

const SYNERGY_PAIRS = [
  {
    id: 'iron-vitc',
    left: 'Plant Iron',
    right: 'Vitamin C',
    meal: 'Masoor dal or palak + fresh lemon juice',
    note: 'Vitamin C converts plant iron into a more easily absorbed form in the gut.',
  },
  {
    id: 'calcium-vitd',
    left: 'Calcium',
    right: 'Vitamin D',
    meal: 'Ragi roti + curd + sensible outdoor daylight',
    note: 'Vitamin D helps intestinal cells absorb calcium for ongoing bone maintenance.',
  },
  {
    id: 'folate-b12',
    left: 'Folate',
    right: 'Vitamin B12',
    meal: 'Spinach sabzi + homemade curd or eggs',
    note: 'Both B vitamins collaborate closely during red blood cell formation and nerve upkeep.',
  },
  {
    id: 'protein-zinc',
    left: 'Protein',
    right: 'Zinc',
    meal: 'Sprouted moong + roasted groundnuts & sesame',
    note: 'Soaking and sprouting pulses pairs amino acids with accessible zinc for skin and tissue renewal.',
  },
]

const FOOD_COVERAGE = [
  {
    food: 'Ragi (Finger Millet)',
    nutrients: 'Calcium · Iron · Fibre',
    supports: ['Bones & joints', 'Blood & circulation'],
    strength: 86,
  },
  {
    food: 'Spinach & Leafy Greens',
    nutrients: 'Iron · Folate · Vitamin A',
    supports: ['Eyes', 'Blood & circulation', 'Skin'],
    strength: 92,
  },
  {
    food: 'Lentils & Chickpeas',
    nutrients: 'Protein · Iron · Zinc · Folate',
    supports: ['Muscles', 'Hair & nails', 'Energy'],
    strength: 95,
  },
  {
    food: 'Milk & Curd (Dahi)',
    nutrients: 'Calcium · B12 · Protein · Zinc',
    supports: ['Bones & joints', 'Mouth & gums', 'Muscles'],
    strength: 90,
  },
  {
    food: 'Groundnuts & Sesame',
    nutrients: 'Protein · Zinc · Calcium · Folate',
    supports: ['Skin', 'Nails', 'Bones & joints'],
    strength: 82,
  },
  {
    food: 'Amla, Guava & Papaya',
    nutrients: 'Vitamin C · Vitamin A · Folate',
    supports: ['Skin', 'Eyes', 'Mouth & gums'],
    strength: 84,
  },
]

export function UnderstandConnectionSection() {
  return (
    <section
      aria-labelledby="bs-understand-heading"
      className="bg-paper text-forest-night border-t border-forest-night/10 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Heading */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-leaf">
            Educational Foundation
          </p>
          <h2
            id="bs-understand-heading"
            className="mt-2 font-display text-3xl font-medium tracking-tight text-forest-night sm:text-4xl"
          >
            Understand the connection.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-forest-night/78">
            Nutrients rarely act in isolation. Everyday meals combine vitamins, minerals, and protein in quiet partnerships—and many body signals can arise from sleep, stress, environment, or medical factors unrelated to food.
          </p>
        </div>

        {/* Nutrient Relationship Diagram + Food-Source Visualization */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Nutrient Synergy Diagram */}
          <div className="lg:col-span-6 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 space-y-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-leaf">
                Nutrient Relationship Diagram
              </span>
              <h3 className="mt-1 font-display text-xl font-medium text-forest-night">
                How nutrients work together on your plate
              </h3>
            </div>

            <div className="space-y-3">
              {SYNERGY_PAIRS.map((pair) => (
                <div
                  key={pair.id}
                  className="rounded-2xl border border-forest-night/10 bg-paper/70 p-4 space-y-2"
                >
                  {/* Visual connector pill pair */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-leaf px-3 py-1 font-mono text-xs font-medium text-clinical-white">
                      {pair.left}
                    </span>
                    <svg
                      width="36"
                      height="14"
                      viewBox="0 0 36 14"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <path
                        d="M 2 7 H 34"
                        stroke="#1F5C3F"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <circle cx="18" cy="7" r="3" fill="#B7F34A" stroke="#1F5C3F" strokeWidth="1.2" />
                    </svg>
                    <span className="rounded-full border border-leaf/35 bg-mint px-3 py-1 font-mono text-xs font-medium text-leaf">
                      {pair.right}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] text-leaf">
                    Example: {pair.meal}
                  </p>
                  <p className="text-xs leading-relaxed text-forest-night/75">
                    {pair.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Indian Pantry Food-Source Visualization */}
          <div className="lg:col-span-6 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-7 space-y-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-leaf">
                Food-Source Visualization
              </span>
              <h3 className="mt-1 font-display text-xl font-medium text-forest-night">
                How everyday Indian staples cover multiple systems
              </h3>
            </div>

            <div className="space-y-3.5">
              {FOOD_COVERAGE.map((row) => (
                <div
                  key={row.food}
                  className="rounded-2xl border border-forest-night/10 bg-paper/55 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-forest-night">
                      {row.food}
                    </span>
                    <span className="font-mono text-[11px] text-leaf">
                      {row.nutrients}
                    </span>
                  </div>

                  {/* Proportional coverage bar (illustrative breadth across body systems) */}
                  <div
                    aria-hidden="true"
                    className="h-2 w-full overflow-hidden rounded-full bg-sage-mist"
                  >
                    <div
                      style={{ width: `${row.strength}%` }}
                      className="h-full rounded-full bg-leaf"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {row.supports.map((sys) => (
                      <span
                        key={sys}
                        className="rounded-full bg-sage-mist/80 px-2.5 py-0.5 font-mono text-[10px] text-forest-night/80"
                      >
                        {sys}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Healthcare Safety Disclaimer & Credible References */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-3xl border border-forest-night/14 bg-sage-mist/70 p-5 sm:p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-leaf">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <h3 className="font-display text-lg font-medium text-forest-night">
                Educational Guidance Only
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-forest-night/80">
              Body Signals is an educational nutrition explorer, not a medical diagnostic system. Physical signs are nonspecific and can reflect sleep, stress, environment, genetics, or health conditions unrelated to diet.
            </p>
            <p className="text-xs leading-relaxed text-forest-night/75">
              This tool has not been individually reviewed by a clinician and does not recommend supplement dosages or treatments. Consult a qualified doctor or registered dietitian for personal evaluation or lab testing.
            </p>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-forest-night/12 bg-clinical-white p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-leaf">
              <BookOpen className="h-4 w-4 shrink-0" />
              <h3 className="font-mono text-xs uppercase tracking-wider">
                Educational References
              </h3>
            </div>
            <ul className="space-y-2.5 text-xs">
              {EDUCATIONAL_REFERENCES.map((ref) => (
                <li
                  key={ref.title}
                  className="border-b border-forest-night/8 pb-2 last:border-none last:pb-0"
                >
                  <span className="block font-semibold text-forest-night">
                    {ref.title}
                  </span>
                  <span className="mt-0.5 block text-forest-night/72">
                    {ref.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
