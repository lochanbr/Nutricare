import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ORGANIC_EASE } from '../components/animations/motionTokens'
import { AboutYouStep } from '../components/journey/AboutYouStep'
import { EnergyResultsStep } from '../components/journey/EnergyResultsStep'
import { GoalsStep } from '../components/journey/GoalsStep'
import { JourneyHeader } from '../components/journey/JourneyHeader'
import { JourneyNavigation } from '../components/journey/JourneyNavigation'
import { JourneyProgress } from '../components/journey/JourneyProgress'
import { LifestyleStep } from '../components/journey/LifestyleStep'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference'

export function JourneyPage() {
  const {
    globalUserProfile,
    updateGlobalProfile,
    recommendationContext,
    rememberOnDevice,
    setRememberOnDevice,
    resetGlobalProfile,
  } = useGlobalUser()
  const prefersReduced = useReducedMotionPreference()

  const [currentStep, setCurrentStep] = useState(1)
  const [maxReachableStep, setMaxReachableStep] = useState(1)
  const [showStep1Errors, setShowStep1Errors] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [currentStep])

  const validation = recommendationContext.profileValidation
  const profile = recommendationContext.energyProfile

  const handleFieldChange = (field, value) => {
    updateGlobalProfile({ [field]: value })
  }

  const handleContinue = () => {
    if (currentStep === 1) {
      if (
        !validation.isValid ||
        validation.isUnderAge ||
        !globalUserProfile.countryCode
      ) {
        setShowStep1Errors(true)
        return
      }
      if (validation.isUnderweight && globalUserProfile.goal === 'lose') {
        updateGlobalProfile({ goal: 'maintain' })
      }
    }

    if (currentStep === 3 && validation.blocksWeightLoss) {
      return
    }

    const nextStep = Math.min(4, currentStep + 1)
    setCurrentStep(nextStep)
    setMaxReachableStep((prev) => Math.max(prev, nextStep))
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1))
  }

  const handleResetJourney = () => {
    setShowStep1Errors(false)
    resetGlobalProfile()
    setCurrentStep(1)
    setMaxReachableStep(1)
  }

  const canContinue =
    currentStep === 1
      ? !validation.isUnderAge
      : currentStep === 3
        ? !validation.blocksWeightLoss
        : true

  return (
    <div className="min-h-screen bg-forest-night text-clinical-white flex flex-col">
      <JourneyHeader onReset={handleResetJourney} />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-6 pb-8 sm:px-6 sm:pt-10 sm:pb-14 lg:px-8">
        <JourneyProgress
          currentStep={currentStep}
          maxReachableStep={maxReachableStep}
          onSelectStep={(stepId) => setCurrentStep(stepId)}
        />

        <div className="mt-8 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            >
              {currentStep === 1 && (
                <AboutYouStep
                  inputs={globalUserProfile}
                  validation={validation}
                  showValidationErrors={showStep1Errors}
                  rememberOnDevice={rememberOnDevice}
                  onToggleRemember={setRememberOnDevice}
                  onChangeField={handleFieldChange}
                  onUpdateFields={updateGlobalProfile}
                />
              )}

              {currentStep === 2 && (
                <LifestyleStep
                  value={globalUserProfile.activityLevel}
                  onChange={(val) => handleFieldChange('activityLevel', val)}
                  normalized={validation.normalized}
                  formulaRef={globalUserProfile.formulaRef}
                />
              )}

              {currentStep === 3 && (
                <GoalsStep
                  value={globalUserProfile.goal}
                  onChange={(val) => handleFieldChange('goal', val)}
                  isUnderweight={validation.isUnderweight}
                />
              )}

              {currentStep === 4 && (
                <EnergyResultsStep
                  profile={profile}
                  validation={validation}
                  goal={globalUserProfile.goal}
                  rememberOnDevice={rememberOnDevice}
                  onToggleRemember={setRememberOnDevice}
                  onSelectMaintain={() => handleFieldChange('goal', 'maintain')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <JourneyNavigation
          currentStep={currentStep}
          canContinue={canContinue}
          onBack={handleBack}
          onContinue={handleContinue}
          onRestart={handleResetJourney}
        />
      </main>
    </div>
  )
}
