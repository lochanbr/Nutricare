import { useMemo, useState } from 'react'
import { Check, ChevronRight, Info, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { useFitness } from '../../context/FitnessContext'
import {
  DURATION_PRESETS,
  ENVIRONMENTS,
  EXPERIENCE_LEVELS,
  GOAL_OPTIONS,
  INJURY_AREA_FLAGS,
} from '../../data/fitness/rulesConfig'
import { CANONICAL_MUSCLES, EQUIPMENT_PRESETS } from '../../data/fitness/taxonomies'
import { formatHealthNumber } from '../../i18n/localeFormatting'
import { buildSafetyProfile } from '../../utils/fitness/safetyEngine'

const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

export function PersonalTrainerPage() {
  const { t, i18n } = useTranslation('fitness')
  const navigate = useNavigate()
  const {
    globalUserProfile,
    preferences,
    updatePreferences,
    generateAndPreviewPlan,
    savePlan,
  } = useFitness()

  const [step, setStep] = useState(0) // 0..7 setup steps + preview output below
  const [draftPrefs, setDraftPrefs] = useState(preferences)
  const [seed, setSeed] = useState('nutricare-trainer')
  const [previewPlan, setPreviewPlan] = useState(() =>
    generateAndPreviewPlan(preferences, 'nutricare-trainer'),
  )

  const safetyProfile = useMemo(
    () =>
      buildSafetyProfile({
        age: globalUserProfile?.age || null,
        experienceLevel: draftPrefs.experienceLevel,
        healthFlags: draftPrefs.healthFlags,
        inactiveReturning: draftPrefs.recentlyInactive,
      }),
    [globalUserProfile?.age, draftPrefs],
  )

  const refreshPreview = (nextPrefs, nextSeed = seed) => {
    setDraftPrefs(nextPrefs)
    setPreviewPlan(generateAndPreviewPlan(nextPrefs, nextSeed))
  }

  const toggleInjury = (area) => {
    const cur = draftPrefs.healthFlags?.injuries || []
    const nextInj = cur.includes(area) ? cur.filter((x) => x !== area) : [...cur, area]
    refreshPreview({
      ...draftPrefs,
      healthFlags: { ...draftPrefs.healthFlags, injuries: nextInj },
    })
  }

  const toggleMuscleEmphasis = (muscle) => {
    const cur = draftPrefs.targetMuscleGroups || []
    const next = cur.includes(muscle) ? cur.filter((m) => m !== muscle) : [...cur, muscle]
    refreshPreview({ ...draftPrefs, targetMuscleGroups: next })
  }

  const toggleWeekday = (dayKey) => {
    const cur = draftPrefs.preferredWeekdays || []
    let next = cur.includes(dayKey) ? cur.filter((d) => d !== dayKey) : [...cur, dayKey]
    if (next.length === 0) next = ['mon']
    refreshPreview({
      ...draftPrefs,
      daysPerWeek: Math.min(next.length, safetyProfile.maxDaysPerWeek),
      preferredWeekdays: next.slice(0, safetyProfile.maxDaysPerWeek),
    })
  }

  const handleSaveAsActive = () => {
    updatePreferences(draftPrefs)
    savePlan(previewPlan)
    navigate('/fitness/plan')
  }

  const handleMakeEasier = () => {
    const nextLevel =
      draftPrefs.experienceLevel === 'advanced' ? 'intermediate' : 'beginner'
    refreshPreview({
      ...draftPrefs,
      experienceLevel: nextLevel,
      intensityPreference: 'gentle',
    })
  }

  const handleMakeShorter = () => {
    const nextDur = draftPrefs.sessionDurationMinutes > 20 ? 20 : 15
    refreshPreview({ ...draftPrefs, sessionDurationMinutes: nextDur })
  }

  const stepTitles = [
    t('trainer.steps.goal'),
    t('trainer.steps.experience'),
    t('trainer.steps.environment'),
    t('trainer.steps.equipment'),
    t('trainer.steps.duration'),
    t('trainer.steps.days'),
    t('trainer.steps.muscles'),
    t('trainer.steps.healthFlags'),
  ]

  return (
    <FitnessLayout>
      <section className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
          {t('trainer.eyebrow')}
        </p>
        <h1 className="font-display text-3xl font-semibold text-clinical-white sm:text-4xl">
          {t('trainer.heading')}
        </h1>
        {globalUserProfile?.age && (
          <p className="font-mono text-xs text-sage-mist/80">
            {t('trainer.prefillNotice', {
              age: formatHealthNumber(globalUserProfile.age, { lang: i18n.language }),
            })}
          </p>
        )}
      </section>

      {/* Under-18 or Conservative Mode Notice */}
      {safetyProfile.cautions.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-turmeric/45 bg-turmeric/12 p-4 text-xs leading-relaxed text-clinical-white"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
          <div className="space-y-1">
            {safetyProfile.isUnder18 && <p>{t('safety.youthModeActive')}</p>}
            {safetyProfile.pregnancyPostpartum && <p>{t('safety.pregnancyGuidance')}</p>}
            {(safetyProfile.injuries.length > 0 || safetyProfile.medicalConditions) && (
              <p>{t('safety.conservativeInjuryNote')}</p>
            )}
          </div>
        </div>
      )}

      {/* Interactive Setup Card + Live Preview Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Guided Step Selector */}
        <div className="rounded-3xl border border-clinical-white/14 bg-dark-surface p-5 sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-clinical-white/10 pb-4">
            <span className="font-mono text-xs text-lime">
              {t('trainer.stepCounter', { current: step + 1, total: stepTitles.length })}
            </span>
            <div className="flex gap-1">
              {stepTitles.map((title, idx) => (
                <button
                  key={title}
                  type="button"
                  aria-label={title}
                  onClick={() => setStep(idx)}
                  className={`h-2.5 w-6 cursor-pointer rounded-full transition-colors ${
                    idx === step
                      ? 'bg-lime'
                      : idx < step
                        ? 'bg-lime/45'
                        : 'bg-clinical-white/15'
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 className="mt-5 font-display text-xl font-semibold text-clinical-white">
            {stepTitles[step]}
          </h2>

          <div className="mt-4 space-y-3">
            {step === 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {GOAL_OPTIONS.filter(
                  (g) => !(safetyProfile.disallowWeightLossFraming && g === 'weight_management'),
                ).map((goalKey) => {
                  const selected = draftPrefs.goal === goalKey
                  return (
                    <button
                      key={goalKey}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => refreshPreview({ ...draftPrefs, goal: goalKey })}
                      className={`nc-focus-ring-dark min-h-[48px] cursor-pointer rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        selected
                          ? 'border-lime bg-lime text-forest-night font-semibold'
                          : 'border-clinical-white/15 bg-forest-night/60 text-clinical-white hover:border-lime/55'
                      }`}
                    >
                      {t(`goals.${goalKey}`)}
                    </button>
                  )
                })}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-2.5">
                {EXPERIENCE_LEVELS.map((lvl) => {
                  const disabled = safetyProfile.isUnder18 && lvl !== 'beginner'
                  const selected = draftPrefs.experienceLevel === lvl
                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => refreshPreview({ ...draftPrefs, experienceLevel: lvl })}
                      className={`nc-focus-ring-dark flex min-h-[54px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                        disabled
                          ? 'cursor-not-allowed border-clinical-white/10 opacity-45'
                          : selected
                            ? 'cursor-pointer border-lime bg-lime text-forest-night'
                            : 'cursor-pointer border-clinical-white/15 bg-forest-night/60 text-clinical-white hover:border-lime/55'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">{t(`levels.${lvl}`)}</div>
                        <div
                          className={`text-xs ${
                            selected ? 'text-forest-night/80' : 'text-sage-mist/75'
                          }`}
                        >
                          {t(`levelsHint.${lvl}`)}
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {ENVIRONMENTS.map((env) => {
                  const selected = draftPrefs.environment === env
                  return (
                    <button
                      key={env}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => refreshPreview({ ...draftPrefs, environment: env })}
                      className={`nc-focus-ring-dark min-h-[52px] cursor-pointer rounded-2xl border px-4 py-3 text-sm font-semibold ${
                        selected
                          ? 'border-lime bg-lime text-forest-night'
                          : 'border-clinical-white/15 bg-forest-night/60 text-clinical-white hover:border-lime/55'
                      }`}
                    >
                      {t(`environments.${env}`)}
                    </button>
                  )
                })}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => refreshPreview({ ...draftPrefs, equipment: preset.items })}
                      className="min-h-[40px] cursor-pointer rounded-full border border-lime/35 bg-lime/10 px-3.5 py-1.5 text-xs font-medium text-lime hover:bg-lime/20"
                    >
                      {t(`equipmentPresets.${preset.id}`)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {EQUIPMENT_PRESETS[3].items.map((eq) => {
                    const selected = draftPrefs.equipment.includes(eq)
                    return (
                      <button
                        key={eq}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          const cur = draftPrefs.equipment || []
                          const next = cur.includes(eq)
                            ? cur.filter((item) => item !== eq)
                            : [...cur, eq]
                          refreshPreview({
                            ...draftPrefs,
                            equipment: next.length > 0 ? next : ['no_equipment'],
                          })
                        }}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium ${
                          selected
                            ? 'border-lime bg-lime text-forest-night font-semibold'
                            : 'border-clinical-white/15 bg-forest-night/60 text-clinical-white'
                        }`}
                      >
                        {t(`equipment.${eq}`, { defaultValue: eq })}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="flex flex-wrap gap-2.5">
                {DURATION_PRESETS.map((mins) => {
                  const selected = draftPrefs.sessionDurationMinutes === mins
                  return (
                    <button
                      key={mins}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        refreshPreview({ ...draftPrefs, sessionDurationMinutes: mins })
                      }
                      className={`min-h-[48px] cursor-pointer rounded-2xl border px-4 py-2 font-mono text-sm font-semibold ${
                        selected
                          ? 'border-lime bg-lime text-forest-night'
                          : 'border-clinical-white/15 bg-forest-night/60 text-clinical-white'
                      }`}
                    >
                      {formatHealthNumber(mins, { lang: i18n.language })} {t('units.min')}
                    </button>
                  )
                })}
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3">
                <p className="text-xs text-sage-mist/85">
                  {t('trainer.daysCapHint', {
                    maxDays: formatHealthNumber(safetyProfile.maxDaysPerWeek, {
                      lang: i18n.language,
                    }),
                  })}
                </p>
                <div className="grid grid-cols-7 gap-2">
                  {WEEKDAYS.map((dayKey) => {
                    const selected = draftPrefs.preferredWeekdays?.includes(dayKey)
                    return (
                      <button
                        key={dayKey}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleWeekday(dayKey)}
                        className={`min-h-[48px] cursor-pointer rounded-2xl border font-mono text-xs font-semibold ${
                          selected
                            ? 'border-lime bg-lime text-forest-night'
                            : 'border-clinical-white/15 bg-forest-night/60 text-sage-mist'
                        }`}
                      >
                        {t(`weekdaysShort.${dayKey}`)}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="flex flex-wrap gap-2">
                {Object.keys(CANONICAL_MUSCLES).map((muscleId) => {
                  const selected = draftPrefs.targetMuscleGroups?.includes(muscleId)
                  return (
                    <button
                      key={muscleId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleMuscleEmphasis(muscleId)}
                      className={`min-h-[42px] cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                        selected
                          ? 'border-lime bg-lime text-forest-night font-semibold'
                          : 'border-clinical-white/15 bg-forest-night/60 text-clinical-white'
                      }`}
                    >
                      {t(`muscles.${muscleId}`, { defaultValue: muscleId })}
                    </button>
                  )
                })}
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <p className="text-xs text-sage-mist/80">{t('trainer.healthFlagsPrivacy')}</p>
                <div className="flex flex-wrap gap-2">
                  {INJURY_AREA_FLAGS.map((area) => {
                    const selected = draftPrefs.healthFlags?.injuries?.includes(area)
                    return (
                      <button
                        key={area}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleInjury(area)}
                        className={`min-h-[42px] cursor-pointer rounded-full border px-3.5 py-1.5 text-xs ${
                          selected
                            ? 'border-turmeric bg-turmeric/20 text-turmeric font-semibold'
                            : 'border-clinical-white/15 bg-forest-night/60 text-clinical-white'
                        }`}
                      >
                        {t(`injuries.${area}`)}
                      </button>
                    )
                  })}
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-clinical-white/12 bg-forest-night/50 px-3 py-2 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(draftPrefs.healthFlags?.pregnancyPostpartum)}
                    onChange={(e) =>
                      refreshPreview({
                        ...draftPrefs,
                        healthFlags: {
                          ...draftPrefs.healthFlags,
                          pregnancyPostpartum: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-lime"
                  />
                  <span>{t('trainer.pregnancyToggle')}</span>
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-clinical-white/12 bg-forest-night/50 px-3 py-2 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(draftPrefs.recentlyInactive)}
                    onChange={(e) =>
                      refreshPreview({
                        ...draftPrefs,
                        recentlyInactive: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-lime"
                  />
                  <span>{t('trainer.returningToggle')}</span>
                </label>
              </div>
            )}
          </div>

          {/* Step Back/Next controls */}
          <div className="mt-6 flex items-center justify-between border-t border-clinical-white/10 pt-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="min-h-[44px] cursor-pointer rounded-full border border-clinical-white/20 px-4 py-2 text-xs font-semibold text-clinical-white disabled:opacity-40"
            >
              {t('actions.back')}
            </button>
            <button
              type="button"
              onClick={() =>
                step < stepTitles.length - 1 ? setStep((s) => s + 1) : handleSaveAsActive()
              }
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white"
            >
              <span>
                {step < stepTitles.length - 1 ? t('actions.next') : t('trainer.savePlanCta')}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Live Plan Preview + "Why This Plan" Explainability */}
        <div className="space-y-4 rounded-3xl border border-clinical-white/14 bg-dark-surface p-5 sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-clinical-white">
              {t('trainer.previewHeading')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleMakeEasier}
                className="min-h-[38px] cursor-pointer rounded-full border border-clinical-white/18 px-3 py-1 text-xs text-sage-mist hover:border-lime hover:text-lime"
              >
                {t('trainer.makeEasier')}
              </button>
              <button
                type="button"
                onClick={handleMakeShorter}
                className="min-h-[38px] cursor-pointer rounded-full border border-clinical-white/18 px-3 py-1 text-xs text-sage-mist hover:border-lime hover:text-lime"
              >
                {t('trainer.makeShorter')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextSeed = String(Date.now())
                  setSeed(nextSeed)
                  refreshPreview(draftPrefs, nextSeed)
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border border-clinical-white/18 px-3 py-1 text-xs text-clinical-white hover:border-lime hover:text-lime"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t('trainer.regenerate')}</span>
              </button>
            </div>
          </div>

          {/* Why This Plan panel */}
          <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/65 p-4 text-xs leading-relaxed text-sage-mist">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-lime">
              <Info className="h-3.5 w-3.5" />
              <span>{t('trainer.whyThisPlan')}</span>
            </div>
            <p className="mt-1.5">
              {t('trainer.explainSummary', {
                goal: t(`goals.${previewPlan.explainability.goal}`),
                days: formatHealthNumber(previewPlan.explainability.effectiveDays, {
                  lang: i18n.language,
                }),
                mins: formatHealthNumber(previewPlan.explainability.effectiveMinutes, {
                  lang: i18n.language,
                }),
                level: t(`levels.${previewPlan.explainability.level}`),
              })}
            </p>
            {previewPlan.explainability.capApplied && (
              <p className="mt-1 text-turmeric">{t('trainer.daysCapApplied')}</p>
            )}
          </div>

          {/* Days summary */}
          <ul className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {previewPlan.days.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/55 px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-mono text-xs text-lime">
                    {t(`weekdays.${d.weekdayKey}`)}
                  </span>
                  <div className="font-semibold text-clinical-white">
                    {d.isRestDay
                      ? t('plan.statusRest')
                      : t(`focus.${d.focus}`, { defaultValue: d.focus })}
                  </div>
                </div>
                {!d.isRestDay && (
                  <div className="font-mono text-xs text-sage-mist">
                    {formatHealthNumber(d.items.length, { lang: i18n.language })}{' '}
                    {t('home.exercisesLabel')} · ~
                    {formatHealthNumber(d.estimatedMinutes, { lang: i18n.language })}{' '}
                    {t('units.min')}
                  </div>
                )}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleSaveAsActive}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-forest-night hover:bg-clinical-white"
          >
            <Sparkles className="h-4 w-4" />
            <span>{t('trainer.savePlanCta')}</span>
          </button>
        </div>
      </div>
    </FitnessLayout>
  )
}
