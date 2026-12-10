import { ScanSearch } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ImageUploadPanel } from './ImageUploadPanel'
import { IngredientExplorer } from './IngredientExplorer'
import { LabelComparison } from './LabelComparison'
import { LabelSummary } from './LabelSummary'
import { ManualNutritionForm } from './ManualNutritionForm'
import { NutritionBreakdown } from './NutritionBreakdown'
import { NutritionInsights } from './NutritionInsights'
import { SampleLabelPanel } from './SampleLabelPanel'
import { ServingSizeExplorer } from './ServingSizeExplorer'

export function LabelInputWorkspace({
  activeTab,
  onChangeTab,
  imagePreview,
  onSelectImage,
  onRemoveImage,
  activeLabel,
  activeNormalized,
  onSelectSample,
  manualForm,
  manualValidation,
  showManualErrors,
  onChangeManualField,
  onChangeManualNutrient,
  onSubmitManual,
  onClearManual,
  onResetAnalysis,
}) {
  const { t } = useTranslation('health')
  const translatedTabs = [
    { id: 'upload', label: t('labelLens.tabs.upload') },
    { id: 'sample', label: t('labelLens.tabs.sample') },
    { id: 'manual', label: t('labelLens.tabs.manual') },
  ]
  return (
    <section
      id="label-workspace"
      className="scroll-mt-16 bg-night/95 py-12 text-clinical-white sm:py-16"
    >
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT SIDE — LABEL INPUT */}
          <div className="lg:col-span-5 rounded-3xl border border-clinical-white/12 bg-dark-surface/80 p-5 sm:p-6 space-y-5 lg:sticky lg:top-20">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
                Label Input
              </span>
              <h2 className="mt-1 font-display text-2xl font-medium text-clinical-white">
                Choose how to start
              </h2>
            </div>

            {/* Segmented Tab Control */}
            <div
              role="tablist"
              aria-label="Label input method"
              className="grid grid-cols-1 gap-1.5 rounded-2xl border border-clinical-white/12 bg-forest-night/80 p-1.5 sm:grid-cols-3"
            >
              {translatedTabs.map((tab) => {
                const isSelected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onChangeTab(tab.id)}
                    className={`nc-focus-ring-dark min-h-[44px] rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-lime text-forest-night'
                        : 'text-clinical-white/75 hover:text-clinical-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {activeTab === 'upload' && (
              <ImageUploadPanel
                imagePreview={imagePreview}
                onSelectImage={onSelectImage}
                onRemoveImage={onRemoveImage}
                onSwitchToManual={() => onChangeTab('manual')}
                onLoadSample={() => {
                  onSelectSample()
                  onChangeTab('sample')
                }}
              />
            )}

            {activeTab === 'sample' && (
              <SampleLabelPanel
                activeLabelId={activeLabel?.id}
                onSelectSample={onSelectSample}
              />
            )}

            {activeTab === 'manual' && (
              <ManualNutritionForm
                form={manualForm}
                validation={manualValidation}
                showErrors={showManualErrors}
                imagePreview={imagePreview}
                onChangeField={onChangeManualField}
                onChangeNutrient={onChangeManualNutrient}
                onSubmit={onSubmitManual}
                onClear={onClearManual}
              />
            )}
          </div>

          {/* RIGHT SIDE — NUTRITION INSIGHTS */}
          <div className="lg:col-span-7 space-y-6">
            {activeLabel && activeNormalized ? (
              <>
                <LabelSummary
                  label={activeLabel}
                  normalized={activeNormalized}
                  onEditInputs={() => onChangeTab('manual')}
                  onReset={onResetAnalysis}
                />

                <NutritionBreakdown
                  label={activeLabel}
                  normalized={activeNormalized}
                />

                <ServingSizeExplorer
                  label={activeLabel}
                  normalized={activeNormalized}
                />

                <IngredientExplorer
                  ingredientsText={activeLabel.ingredientsText}
                  allergens={activeLabel.allergens}
                />

                <NutritionInsights
                  label={activeLabel}
                  normalized={activeNormalized}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-clinical-white/12 bg-dark-surface/60 px-6 py-16 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-clinical-white/14 bg-forest-night text-lime">
                  <ScanSearch className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-medium text-clinical-white">
                  Ready when you are
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-clinical-white/70">
                  Load our illustrative sample product or enter values from your package on the left to explore nutrition cards, serving scaling, and ingredients.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSample()
                      onChangeTab('sample')
                    }}
                    className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-forest-night hover:bg-clinical-white cursor-pointer"
                  >
                    Load Sample Label
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTab('manual')}
                    className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full border border-clinical-white/20 px-5 py-2.5 text-sm font-medium text-clinical-white hover:border-lime/55 hover:text-lime cursor-pointer"
                  >
                    Enter Manually
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-width Supporting Feature: Label Comparison */}
        <LabelComparison
          activeLabel={activeLabel}
          activeNormalized={activeNormalized}
        />
      </div>
    </section>
  )
}
