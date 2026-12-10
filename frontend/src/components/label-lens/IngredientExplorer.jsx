import { useState } from 'react'
import { AlertTriangle, Info } from 'lucide-react'
import { lookupIngredientInfo } from '../../data/ingredientKnowledge'
import { parseIngredientsList } from '../../utils/labelValidation'

export function IngredientExplorer({ ingredientsText, allergens }) {
  const ingredients = parseIngredientsList(ingredientsText)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const safeIndex =
    selectedIndex < ingredients.length ? selectedIndex : 0
  const selectedName = ingredients[safeIndex] || null
  const info = selectedName ? lookupIngredientInfo(selectedName) : null

  return (
    <section
      aria-labelledby="ll-ingredients-heading"
      className="rounded-3xl border border-clinical-white/12 bg-dark-surface/75 p-5 sm:p-6 space-y-5"
    >
      <div>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
          Ingredient Explorer
        </span>
        <h2
          id="ll-ingredients-heading"
          className="mt-1 font-display text-2xl font-medium text-clinical-white"
        >
          Understand what&apos;s in the ingredient list.
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-clinical-white/68">
          Ingredients are normally listed from highest to lowest amount by weight. Tap an ingredient to view educational context.
        </p>
      </div>

      {ingredients.length > 0 ? (
        <div className="space-y-4">
          <div
            role="list"
            aria-label="Ingredient list"
            className="flex flex-wrap gap-2"
          >
            {ingredients.map((item, index) => {
              const isSelected = index === safeIndex
              return (
                <button
                  key={`${item}-${index}`}
                  type="button"
                  role="listitem"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedIndex(index)}
                  className={`nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-lime bg-leaf/45 text-clinical-white font-semibold'
                      : 'border-clinical-white/14 bg-forest-night/65 text-clinical-white/80 hover:border-lime/45'
                  }`}
                >
                  <span className="font-mono text-[10px] text-lime/80">
                    #{index + 1}
                  </span>
                  <span>{item}</span>
                </button>
              )
            })}
          </div>

          {selectedName && (
            <div className="rounded-2xl border border-clinical-white/14 bg-forest-night/80 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-clinical-white">
                  {selectedName}
                </h3>
                {info && (
                  <span className="rounded-full bg-lime/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                    {info.category}
                  </span>
                )}
              </div>

              {info ? (
                <div className="space-y-2 text-xs leading-relaxed text-clinical-white/78">
                  <p>{info.explanation}</p>
                  <p>
                    <strong className="font-medium text-clinical-white">
                      Common purpose:
                    </strong>{' '}
                    {info.purpose}
                  </p>
                  <p>
                    <strong className="font-medium text-clinical-white">
                      Nutritional context:
                    </strong>{' '}
                    {info.context}
                  </p>
                </div>
              ) : (
                <p className="flex items-start gap-2 text-xs leading-relaxed text-clinical-white/70">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-clinical-white/50" />
                  <span>
                    Additional information is not available for this ingredient.
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/50 p-4 text-xs text-clinical-white/65">
          No ingredient list was supplied for this entry. Add comma-separated ingredients in the manual form to explore them here.
        </div>
      )}

      {/* Separate Allergen Box */}
      <div className="rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4 space-y-1.5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-turmeric" />
          <h3 className="font-mono text-xs uppercase tracking-wider text-turmeric">
            Allergen Information
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-clinical-white/88">
          {allergens && allergens.trim()
            ? allergens
            : 'No allergen statement was supplied in this label entry.'}
        </p>
        <p className="text-[11px] leading-relaxed text-clinical-white/65">
          Label Lens only reports allergens explicitly entered or listed in the sample. People with food allergies or intolerances should always verify the physical package and manufacturer allergen statement.
        </p>
      </div>
    </section>
  )
}
