import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react'
import { NUTRIENT_FIELDS } from '../../utils/labelValidation'

export function ManualNutritionForm({
  form,
  validation,
  showErrors,
  imagePreview,
  onChangeField,
  onChangeNutrient,
  onSubmit,
  onClear,
}) {
  const { errors, nutrientErrors, warnings } = validation

  const inputClass =
    'nc-focus-ring-dark min-h-[44px] w-full rounded-xl border bg-forest-night/80 px-3 py-2 font-mono text-sm text-clinical-white placeholder:text-clinical-white/35 transition-colors'

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      noValidate
      className="space-y-6"
    >
      {/* Reference uploaded photo thumbnail if user uploaded one first */}
      {imagePreview && (
        <div className="flex items-center gap-3 rounded-2xl border border-clinical-white/12 bg-forest-night/60 p-3">
          <img
            src={imagePreview.url}
            alt="Reference food label"
            className="h-14 w-14 rounded-lg object-cover border border-clinical-white/15 shrink-0"
          />
          <div className="min-w-0 text-xs">
            <p className="font-medium text-clinical-white truncate">
              Reference image: {imagePreview.name}
            </p>
            <p className="text-clinical-white/60">
              Read the nutrition panel from your photo and type the values below.
            </p>
          </div>
        </div>
      )}

      {/* PRODUCT INFORMATION */}
      <div className="space-y-3.5">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
          Product Information
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="ll-product-name"
              className="block text-xs font-medium text-clinical-white/80"
            >
              Product name <span className="text-lime">*</span>
            </label>
            <input
              id="ll-product-name"
              type="text"
              placeholder="e.g. Roasted Ragi Crackers"
              value={form.productName}
              onChange={(e) => onChangeField('productName', e.target.value)}
              className={`mt-1.5 ${inputClass} font-sans ${
                showErrors && errors.productName
                  ? 'border-chilli/80'
                  : 'border-clinical-white/15 focus:border-lime/70'
              }`}
            />
            {showErrors && errors.productName && (
              <p role="alert" className="mt-1 text-xs text-chilli">
                {errors.productName}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="ll-brand-name"
              className="block text-xs font-medium text-clinical-white/80"
            >
              Brand name <span className="text-clinical-white/45">(optional)</span>
            </label>
            <input
              id="ll-brand-name"
              type="text"
              placeholder="e.g. Home Kitchen / Brand"
              value={form.brandName}
              onChange={(e) => onChangeField('brandName', e.target.value)}
              className={`mt-1.5 ${inputClass} font-sans border-clinical-white/15 focus:border-lime/70`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ll-serving-size"
                className="text-xs font-medium text-clinical-white/80"
              >
                Serving size <span className="text-lime">*</span>
              </label>
              <div
                role="group"
                aria-label="Serving unit"
                className="inline-flex rounded-full border border-clinical-white/15 bg-night/70 p-0.5"
              >
                {['g', 'ml'].map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    aria-pressed={form.servingUnit === unit}
                    onClick={() => onChangeField('servingUnit', unit)}
                    className={`min-h-[28px] rounded-full px-2.5 font-mono text-[11px] cursor-pointer ${
                      form.servingUnit === unit
                        ? 'bg-lime text-forest-night font-medium'
                        : 'text-clinical-white/70'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="ll-serving-size"
              type="number"
              inputMode="decimal"
              min="0.1"
              step="0.1"
              placeholder="e.g. 40"
              value={form.servingSize}
              onChange={(e) => onChangeField('servingSize', e.target.value)}
              className={`mt-1.5 ${inputClass} ${
                showErrors && errors.servingSize
                  ? 'border-chilli/80'
                  : 'border-clinical-white/15 focus:border-lime/70'
              }`}
            />
            {showErrors && errors.servingSize && (
              <p role="alert" className="mt-1 text-xs text-chilli">
                {errors.servingSize}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ll-servings-pack"
              className="block text-xs font-medium text-clinical-white/80"
            >
              Servings per pack <span className="text-clinical-white/45">(optional)</span>
            </label>
            <input
              id="ll-servings-pack"
              type="number"
              inputMode="decimal"
              min="0.5"
              step="0.5"
              placeholder="e.g. 5"
              value={form.servingsPerPackage}
              onChange={(e) => onChangeField('servingsPerPackage', e.target.value)}
              className={`mt-2 ${inputClass} ${
                showErrors && errors.servingsPerPackage
                  ? 'border-chilli/80'
                  : 'border-clinical-white/15 focus:border-lime/70'
              }`}
            />
            {showErrors && errors.servingsPerPackage && (
              <p role="alert" className="mt-1 text-xs text-chilli">
                {errors.servingsPerPackage}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* NUTRITION BASIS & VALUES */}
      <div className="space-y-3.5 border-t border-clinical-white/10 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
            Nutrition Information
          </h3>

          <div
            role="radiogroup"
            aria-label="Entered values basis"
            className="inline-flex rounded-full border border-clinical-white/15 bg-night/70 p-0.5"
          >
            {[
              { id: 'per_serving', label: 'Per serving' },
              { id: 'per_100', label: `Per 100 ${form.servingUnit}` },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={form.basis === option.id}
                onClick={() => onChangeField('basis', option.id)}
                className={`min-h-[34px] rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  form.basis === option.id
                    ? 'bg-lime text-forest-night font-medium'
                    : 'text-clinical-white/75 hover:text-clinical-white'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-clinical-white/58">
          Leave a field blank if it is not printed on your package — blank entries stay marked as unavailable rather than 0.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {NUTRIENT_FIELDS.map((field) => {
            const err = nutrientErrors[field.key]
            return (
              <div key={field.key}>
                <label
                  htmlFor={`ll-nutrient-${field.key}`}
                  className="block text-xs text-clinical-white/80"
                >
                  {field.label}{' '}
                  <span className="font-mono text-[10px] text-clinical-white/50">
                    ({field.unit})
                  </span>
                </label>
                <input
                  id={`ll-nutrient-${field.key}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  placeholder="—"
                  value={form.nutrients[field.key]}
                  onChange={(e) => onChangeNutrient(field.key, e.target.value)}
                  className={`mt-1 ${inputClass} ${
                    err
                      ? 'border-chilli/80'
                      : 'border-clinical-white/15 focus:border-lime/70'
                  }`}
                />
                {err && (
                  <p role="alert" className="mt-1 text-[11px] text-chilli">
                    {err}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        {showErrors && errors.nutrientsGeneral && (
          <p role="alert" className="text-xs text-chilli">
            {errors.nutrientsGeneral}
          </p>
        )}

        {warnings.length > 0 && (
          <div className="space-y-1 rounded-xl border border-turmeric/40 bg-turmeric/10 p-3 text-xs text-clinical-white/85">
            {warnings.map((warn) => (
              <p key={warn} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-turmeric" />
                <span>{warn}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      {/* INGREDIENTS & ALLERGENS */}
      <div className="space-y-3.5 border-t border-clinical-white/10 pt-4">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-lime">
          Ingredients &amp; Allergens
        </h3>

        <div>
          <label
            htmlFor="ll-ingredients"
            className="block text-xs font-medium text-clinical-white/80"
          >
            Ingredient list{' '}
            <span className="text-clinical-white/45">(comma-separated)</span>
          </label>
          <textarea
            id="ll-ingredients"
            rows={3}
            placeholder="e.g. Rolled oats, Roasted almonds, Date syrup, Sea salt"
            value={form.ingredientsText}
            onChange={(e) => onChangeField('ingredientsText', e.target.value)}
            className="nc-focus-ring-dark mt-1.5 w-full rounded-xl border border-clinical-white/15 bg-forest-night/80 px-3 py-2.5 text-sm text-clinical-white placeholder:text-clinical-white/35 focus:border-lime/70"
          />
        </div>

        <div>
          <label
            htmlFor="ll-allergens"
            className="block text-xs font-medium text-clinical-white/80"
          >
            Allergen information{' '}
            <span className="text-clinical-white/45">(optional)</span>
          </label>
          <input
            id="ll-allergens"
            type="text"
            placeholder="e.g. Contains almonds and soy"
            value={form.allergens}
            onChange={(e) => onChangeField('allergens', e.target.value)}
            className={`mt-1.5 ${inputClass} font-sans border-clinical-white/15 focus:border-lime/70`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          className="nc-focus-ring-dark inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 text-sm font-semibold text-forest-night hover:bg-clinical-white transition-colors cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Analyze Label</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          className="nc-focus-ring-dark inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-clinical-white/18 px-4 py-3 font-mono text-xs text-clinical-white/80 hover:border-lime/55 hover:text-lime transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>
    </form>
  )
}
