import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '../common/Button'

export function JourneyNavigation({
  currentStep,
  canContinue,
  onBack,
  onContinue,
  onRestart,
}) {
  const { t } = useTranslation(['journey', 'common'])
  const isFirstStep = currentStep === 1
  const isLastStep = currentStep === 4

  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-8 border-t border-clinical-white/12 bg-forest-night/95 px-4 py-3.5 backdrop-blur-md sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0 sm:backdrop-blur-none">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={isFirstStep}
          onClick={onBack}
          className="nc-focus-ring-dark inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-clinical-white/18 bg-dark-surface/85 px-5 py-3 text-sm font-medium text-clinical-white transition-colors hover:border-clinical-white/35 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('common:actions.back')}</span>
        </button>

        {isLastStep ? (
          <Button
            variant="primaryDark"
            size="md"
            onClick={onRestart}
            className="flex-1 sm:flex-initial"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t('journey:energy.restart')}</span>
          </Button>
        ) : (
          <Button
            variant="primaryDark"
            size="md"
            disabled={!canContinue}
            onClick={onContinue}
            className="flex-1 sm:flex-initial"
          >
            <span>{t('common:actions.continue')}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
