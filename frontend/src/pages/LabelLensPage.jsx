import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Compass, Menu, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { EnglishFallbackNotice } from '../components/common/EnglishFallbackNotice'
import { GlobalContextStrip } from '../components/common/GlobalContextStrip'
import { Logo } from '../components/common/Logo'
import { LabelInputWorkspace } from '../components/label-lens/LabelInputWorkspace'
import { LabelLensHero } from '../components/label-lens/LabelLensHero'
import { LanguageSelector } from '../components/navigation/LanguageSelector'
import {
  EMPTY_MANUAL_FORM,
  SAMPLE_FOOD_LABELS,
} from '../data/sampleFoodLabels'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { normalizeLabelNutrition } from '../utils/labelCalculations'
import { validateLabelForm } from '../utils/labelValidation'
import { scrollToSection } from '../utils/scrollToSection'

function labelToManualForm(label) {
  return {
    productName: label.productName || '',
    brandName: label.brandName || '',
    servingSize: String(label.servingSize ?? ''),
    servingUnit: label.servingUnit || 'g',
    servingsPerPackage:
      label.servingsPerPackage != null ? String(label.servingsPerPackage) : '',
    basis: label.basis || 'per_serving',
    nutrients: Object.fromEntries(
      Object.entries(EMPTY_MANUAL_FORM.nutrients).map(([key]) => [
        key,
        label.nutrients?.[key] !== null && label.nutrients?.[key] !== undefined
          ? String(label.nutrients[key])
          : '',
      ]),
    ),
    ingredientsText: label.ingredientsText || '',
    allergens: label.allergens || '',
  }
}

export function LabelLensPage() {
  const { t } = useTranslation(['health', 'common'])
  const { countryContext } = useGlobalUser()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('sample')
  const [imagePreview, setImagePreview] = useState(null)
  const [activeLabel, setActiveLabel] = useState(SAMPLE_FOOD_LABELS[0])
  const [manualForm, setManualForm] = useState(() =>
    labelToManualForm(SAMPLE_FOOD_LABELS[0]),
  )
  const [showManualErrors, setShowManualErrors] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  // Revoke object URLs cleanly on replace/remove/unmount
  useEffect(() => {
    return () => {
      if (imagePreview?.url) {
        URL.revokeObjectURL(imagePreview.url)
      }
    }
  }, [imagePreview])

  const manualValidation = useMemo(
    () => validateLabelForm(manualForm),
    [manualForm],
  )

  const activeNormalized = useMemo(
    () => normalizeLabelNutrition(activeLabel),
    [activeLabel],
  )

  const handleSelectImage = (file) => {
    const nextUrl = URL.createObjectURL(file)
    setImagePreview({ url: nextUrl, name: file.name })
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
  }

  const handleSelectSample = (sample = SAMPLE_FOOD_LABELS[0]) => {
    setActiveLabel(sample)
    setManualForm(labelToManualForm(sample))
    setShowManualErrors(false)
  }

  const handleChangeManualField = (field, value) => {
    setManualForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleChangeManualNutrient = (key, value) => {
    setManualForm((prev) => ({
      ...prev,
      nutrients: { ...prev.nutrients, [key]: value },
    }))
  }

  const handleSubmitManual = () => {
    setShowManualErrors(true)
    if (!manualValidation.isValid || !manualValidation.normalizedLabel) {
      return
    }
    setActiveLabel(manualValidation.normalizedLabel)
  }

  const handleClearManual = () => {
    setManualForm(EMPTY_MANUAL_FORM)
    setShowManualErrors(false)
  }

  const handleResetAnalysis = () => {
    setActiveLabel(null)
    setManualForm(EMPTY_MANUAL_FORM)
    setShowManualErrors(false)
    setImagePreview(null)
    setActiveTab('sample')
  }

  return (
    <div className="min-h-screen bg-forest-night text-clinical-white">
      {/* Dedicated Responsive Header */}
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              aria-label="NutriCare Home"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full px-1"
            >
              <Logo darkSurface />
            </Link>

            <Link
              to="/"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white/85 hover:border-lime/50 hover:text-lime transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
              <span className="sm:hidden">{t('common:nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('common:nav.journey')}</span>
            </Link>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/18 text-clinical-white hover:border-lime/55 cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-clinical-white/10 bg-dark-surface px-4 py-4 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night"
            >
              Back to Home
            </Link>
            <Link
              to="/journey"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl bg-lime px-3 py-2 text-sm font-semibold text-forest-night"
            >
              Start My Health Journey
            </Link>
          </div>
        )}
      </header>

      <main>
        <GlobalContextStrip
          contextText={`Label convention: ${countryContext.labelConvention}`}
        />
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <EnglishFallbackNotice darkSurface />
        </div>
        <LabelLensHero
          onExploreSample={() => {
            handleSelectSample(SAMPLE_FOOD_LABELS[0])
            setActiveTab('sample')
            scrollToSection('label-workspace')
          }}
          onEnterManually={() => {
            setActiveTab('manual')
            scrollToSection('label-workspace')
          }}
        />

        <LabelInputWorkspace
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          imagePreview={imagePreview}
          onSelectImage={handleSelectImage}
          onRemoveImage={handleRemoveImage}
          activeLabel={activeLabel}
          activeNormalized={activeNormalized}
          onSelectSample={handleSelectSample}
          manualForm={manualForm}
          manualValidation={manualValidation}
          showManualErrors={showManualErrors}
          onChangeManualField={handleChangeManualField}
          onChangeManualNutrient={handleChangeManualNutrient}
          onSubmitManual={handleSubmitManual}
          onClearManual={handleClearManual}
          onResetAnalysis={handleResetAnalysis}
        />
      </main>
    </div>
  )
}
