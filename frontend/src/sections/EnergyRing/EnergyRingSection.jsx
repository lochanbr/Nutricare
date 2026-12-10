import { useEffect, useMemo, useState } from 'react'
import {
  EMPTY_ENERGY_INPUTS,
  ENERGY_STORAGE_KEY,
  SAMPLE_ENERGY_INPUTS,
} from '../../data/energyCalculatorData'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { computeEnergyProfile } from '../../utils/calorieCalculations'
import { validateEnergyInputs } from '../../utils/healthValidation'
import { EnergyRingVisualization } from './EnergyRingVisualization'
import { EnergySafetyNotice } from './EnergySafetyNotice'
import { FormulaExplanation } from './FormulaExplanation'
import { MacroPlate } from './MacroPlate'
import { PersonalCalibration } from './PersonalCalibration'

function loadSavedPreferences() {
  try {
    const raw = window.localStorage.getItem(ENERGY_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.rememberOnDevice === true && parsed.inputs) {
      return {
        rememberOnDevice: true,
        inputs: { ...SAMPLE_ENERGY_INPUTS, ...parsed.inputs },
      }
    }
  } catch {
    // Ignore storage errors in private browsing
  }
  return null
}

export function EnergyRingSection() {
  const { energyGoal, setEnergyGoal } = useHealthJourney()

  const initialSaved = useMemo(() => loadSavedPreferences(), [])
  const [rememberOnDevice, setRememberOnDevice] = useState(
    Boolean(initialSaved?.rememberOnDevice),
  )
  const [inputs, setInputs] = useState(() => {
    if (initialSaved?.inputs) return initialSaved.inputs
    return SAMPLE_ENERGY_INPUTS
  })
  const [isExampleProfile, setIsExampleProfile] = useState(
    !initialSaved?.inputs,
  )

  const effectiveInputs = useMemo(
    () => ({ ...inputs, goal: energyGoal }),
    [inputs, energyGoal],
  )

  // Persist to localStorage ONLY when the user explicitly opts in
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
    setIsExampleProfile(false)
    if (field === 'goal') {
      setEnergyGoal(value)
      return
    }
    setInputs((prev) => ({ ...prev, [field]: value }))
  }

  const handleUpdateFields = (patch) => {
    setIsExampleProfile(false)
    if (patch.goal) {
      setEnergyGoal(patch.goal)
    }
    setInputs((prev) => ({ ...prev, ...patch }))
  }

  const handleReset = () => {
    setRememberOnDevice(false)
    setIsExampleProfile(false)
    setEnergyGoal('maintain')
    setInputs(EMPTY_ENERGY_INPUTS)
    try {
      window.localStorage.removeItem(ENERGY_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  const handleLoadExample = () => {
    setInputs(SAMPLE_ENERGY_INPUTS)
    setIsExampleProfile(true)
  }

  return (
    <section
      id="energy-ring"
      data-surface="dark"
      className="relative bg-forest-night text-clinical-white scroll-mt-16 border-b border-clinical-white/10 pt-0 pb-16 sm:pb-20 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 pt-12 lg:grid-cols-12 lg:gap-10 lg:pt-16">
          {/* LEFT COLUMN: Personal Calibration Inputs */}
          <div className="lg:col-span-6">
            <PersonalCalibration
              inputs={effectiveInputs}
              validation={validation}
              rememberOnDevice={rememberOnDevice}
              onToggleRemember={setRememberOnDevice}
              onChangeField={handleFieldChange}
              onUpdateFields={handleUpdateFields}
              onReset={handleReset}
            />
          </div>

          {/* RIGHT COLUMN: Energy Ring Visualization, Safety & Macro Plate */}
          <div className="lg:col-span-6 space-y-6">
            <EnergyRingVisualization
              profile={profile}
              validation={validation}
              goal={effectiveInputs.goal}
              isExampleProfile={isExampleProfile}
              onLoadExample={handleLoadExample}
            />

            <EnergySafetyNotice
              validation={validation}
              profile={profile}
              goal={effectiveInputs.goal}
              onSelectMaintain={() => handleFieldChange('goal', 'maintain')}
            />

            <MacroPlate
              macros={profile?.macros}
              canCalculate={validation.canCalculate}
            />

            <FormulaExplanation multiplier={profile?.multiplier} />
          </div>
        </div>
      </div>
    </section>
  )
}
