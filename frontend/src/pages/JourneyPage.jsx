import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ORGANIC_EASE } from '../components/animations/motionTokens'
import { AboutYouStep } from '../components/journey/AboutYouStep'
import { EnergyResultsStep } from '../components/journey/EnergyResultsStep'
import { GoalsStep } from '../components/journey/GoalsStep'
import { JourneyHeader } from '../components/journey/JourneyHeader'
import { JourneyNavigation } from '../components/journey/JourneyNavigation'
import { JourneyProgress } from '../components/journey/JourneyProgress'
import { LifestyleStep } from '../components/journey/LifestyleStep'
import {
  EMPTY_ENERGY_INPUTS,
  ENERGY_STORAGE_KEY,
} from '../data/energyCalculatorData'
import { useHealthJourney } from '../hooks/useHealthJourney'
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference'
import { computeEnergyProfile } from '../utils/calorieCalculations'
import { validateEnergyInputs } from '../utils/healthValidation'

function loadOptedInInputs() {
  try {
    const raw = window.localStorage.getItem(ENERGY_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.rememberOnDevice === true && parsed?.inputs) {
      return {
        rememberOnDevice: true,
        inputs: { ...EMPTY_ENERGY_INPUTS, ...parsed.inputs },
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

export function JourneyPage() {
  const { energyGoal, setEnergyGoal, journeyInputs, setJourneyInputs } =
    useHealthJourney()
  const prefersReduced = useReducedMotionPreference()

  const initialSaved = useMemo(() => loadOptedInInputs(), [])
  const [rememberOnDevice, setRememberOnDevice] = useState(
    Boolean(initialSaved?.rememberOnDevice),
  )
  const [inputs, setInputs] = useState(() => {
    if (journeyInputs) return journeyInputs
    if (initialSaved?.inputs) return initialSaved.inputs
    return EMPTY_ENERGY_INPUTS
  })

  const [currentStep, setCurrentStep] = useState(1)
  const [maxReachableStep, setMaxReachableStep] = useState(1)
  const [showStep1Errors, setShowStep1Errors] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [currentStep])

  const effectiveInputs = useMemo(
    () => ({ ...inputs, goal: energyGoal }),
    [inputs, energyGoal],
  )

  // Save to localStorage ONLY when user explicitly opts in
  useEffect(() => {
    try {
      if (rememberOnDevice) {
        window.localStorage.setItem(
          ENERGY_STORAGE_KEY,
          JSON.stringify({ rememberOnDevice: true, inputs: effectiveInputs }),
        )
      } else {
        window.localStorage.removeItem(ENERGY_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [rememberOnDevice, effectiveInputs])

  const validation = useMemo(
    () => validateEnergyInputs(effectiveInputs),
    [effectiveInputs],
  )

  const profile = useMemo(() => {
    if (!validation.canCalculate) return null
    return computeEnergyProfile({
      age: validation.normalized.age,
      heightCm: validation.normalized.heightCm,
      weightKg: validation.normalized.weightKg,
      formulaRef: effectiveInputs.formulaRef,
      activityLevel: effectiveInputs.activityLevel,
      goal: effectiveInputs.goal,
    })
  }, [
    validation,
    effectiveInputs.formulaRef,
    effectiveInputs.activityLevel,
    effectiveInputs.goal,
  ])

  const handleFieldChange = (field, value) => {
    if (field === 'goal') {
      setEnergyGoal(value)
      setJourneyInputs({ ...effectiveInputs, goal: value })
      return
    }
    const next = { ...effectiveInputs, [field]: value }
    setInputs(next)
    setJourneyInputs(next)
  }

  const handleUpdateFields = (patch) => {
    if (patch.goal) {
      setEnergyGoal(patch.goal)
    }
    const next = { ...effectiveInputs, ...patch }
    setInputs(next)
    setJourneyInputs(next)
  }

  const handleContinue = () => {
    if (currentStep === 1) {
      if (!validation.isValid || validation.isUnderAge) {
        setShowStep1Errors(true)
        return
      }
      // If underweight and coming from a Hero 'lose-weight' chip, default safely to 'maintain'
      if (validation.isUnderweight && energyGoal === 'lose') {
        setEnergyGoal('maintain')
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
    setRememberOnDevice(false)
    setShowStep1Errors(false)
    setEnergyGoal('maintain')
    setInputs(EMPTY_ENERGY_INPUTS)
    setJourneyInputs(null)
    setCurrentStep(1)
    setMaxReachableStep(1)
    try {
      window.localStorage.removeItem(ENERGY_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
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
                  inputs={effectiveInputs}
                  validation={validation}
                  showValidationErrors={showStep1Errors}
                  rememberOnDevice={rememberOnDevice}
                  onToggleRemember={setRememberOnDevice}
                  onChangeField={handleFieldChange}
                  onUpdateFields={handleUpdateFields}
                />
              )}

              {currentStep === 2 && (
                <LifestyleStep
                  value={effectiveInputs.activityLevel}
                  onChange={(val) => handleFieldChange('activityLevel', val)}
                  normalized={validation.normalized}
                  formulaRef={effectiveInputs.formulaRef}
                />
              )}

              {currentStep === 3 && (
                <GoalsStep
                  value={effectiveInputs.goal}
                  onChange={(val) => handleFieldChange('goal', val)}
                  isUnderweight={validation.isUnderweight}
                />
              )}

              {currentStep === 4 && (
                <EnergyResultsStep
                  profile={profile}
                  validation={validation}
                  goal={effectiveInputs.goal}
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
