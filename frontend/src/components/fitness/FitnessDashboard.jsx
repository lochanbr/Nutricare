import { useState } from 'react'
import { CheckCircle2, Clock, Edit3, Play, ShieldAlert, Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  DURATION_OPTIONS,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_OPTIONS,
  LOCATION_OPTIONS,
  OBJECTIVE_OPTIONS,
  TRAINING_DAYS_OPTIONS,
} from '../../data/exercisesData'
import { FITNESS_IMAGES } from '../../data/fitnessImages'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { isYouthFitnessSafeguardActive, resolveFitnessObjective } from '../../utils/fitnessPlannerUtils'
import { cmToFeetInches, kgToLbs } from '../../utils/unitConversions'
import { EnglishFallbackNotice } from '../common/EnglishFallbackNotice'

export function FitnessDashboard({
  weeklySchedule,
  todaySession,
  todayEstimatedMinutes,
  todayCompletedCount,
  onStartTodayWorkout,
}) {
  const { t } = useTranslation(['fitness', 'common'])
  const {
    globalUserProfile,
    countryContext,
    measurementPreferences,
    recommendationContext,
    fitnessPreferences,
    setFitnessPreferences,
  } = useGlobalUser()

  const [editingProfile, setEditingProfile] = useState(false)

  const validation = recommendationContext.profileValidation
  const youthSafeguard = isYouthFitnessSafeguardActive(validation)
  const effectiveObjective = resolveFitnessObjective(
    fitnessPreferences,
    globalUserProfile.goal,
  )
  const objectiveLabel =
    OBJECTIVE_OPTIONS.find((o) => o.id === effectiveObjective)?.label ||
    'General fitness'

  const toggleEquipment = (eqId) => {
    const existing = fitnessPreferences.equipment || ['no_equipment']
    let next = existing.includes(eqId)
      ? existing.filter((x) => x !== eqId)
      : [...existing, eqId]
    if (next.length === 0) next = ['no_equipment']
    setFitnessPreferences((prev) => ({ ...prev, equipment: next }))
  }

  return (
    <section
      aria-labelledby="fitness-hero-heading"
      className="border-b border-clinical-white/10 bg-forest-night py-10 text-clinical-white sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Hero Grid */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
              {t('fitness:eyebrow')}
              {countryContext.isCountrySelected ? ` · ${countryContext.flag} ${countryContext.countryName}` : ''}
            </p>
            <h1
              id="fitness-hero-heading"
              className="font-display text-[2.35rem] leading-[1.08] font-semibold tracking-[-0.025em] text-clinical-white sm:text-[3.3rem]"
            >
              {t('fitness:titlePrefix')}{' '}
              <span className="italic font-medium text-lime">
                {t('fitness:titleHighlight')}
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-clinical-white/78 sm:text-lg">
              {t('fitness:subtitle')}
            </p>
            <EnglishFallbackNotice darkSurface compact />

            {/* Quick Recommendation Strip */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-1">
              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                  <Target className="h-3.5 w-3.5" />
                  <span>{t('fitness:dashboard.objective')}</span>
                </span>
                <p className="mt-1 text-sm font-medium text-clinical-white">
                  {objectiveLabel}
                </p>
              </div>

              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{t('fitness:dashboard.todaySession')}</span>
                </span>
                <p className="mt-1 text-sm font-medium text-clinical-white truncate">
                  {todaySession?.title || 'Balanced Routine'} (~{todayEstimatedMinutes} {t('common:units.min')})
                </p>
              </div>

              <div className="rounded-2xl border border-clinical-white/12 bg-dark-surface/85 p-3.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-lime">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t('fitness:dashboard.completionStatus')}</span>
                </span>
                <p className="mt-1 text-sm font-medium text-clinical-white">
                  {todayCompletedCount > 0
                    ? `${todayCompletedCount} ${t('diet:dailyPlate.completedSuffix')}`
                    : t('fitness:dashboard.ready')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartTodayWorkout}
                className="nc-focus-ring-dark inline-flex min-h-[48px] items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-forest-night hover:bg-clinical-white transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>{t('fitness:dashboard.startToday')}</span>
              </button>

              <button
                type="button"
                onClick={() => setEditingProfile((prev) => !prev)}
                className="nc-focus-ring-dark inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-clinical-white/22 bg-dark-surface px-5 py-3 text-xs font-semibold text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
              >
                <Edit3 className="h-4 w-4" />
                <span>{editingProfile ? t('fitness:dashboard.hidePreferences') : t('fitness:dashboard.customizeProfile')}</span>
              </button>
            </div>
          </div>

          {/* Right Editorial Fitness Image */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-clinical-white/14 bg-dark-surface">
              <img
                src={FITNESS_IMAGES.hero.src}
                alt={FITNESS_IMAGES.hero.alt}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="border-t border-clinical-white/12 bg-forest-night/90 px-4 py-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-lime">
                  Weekly Overview · {fitnessPreferences.trainingDaysPerWeek} Active Days
                </p>
                <div className="mt-2 flex gap-1.5 overflow-x-auto">
                  {weeklySchedule.map((item) => (
                    <span
                      key={item.day}
                      className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] ${
                        item.isRestOrRecovery
                          ? 'bg-dark-surface text-clinical-white/60'
                          : 'bg-leaf text-clinical-white'
                      }`}
                    >
                      {item.day.slice(0, 3)}: {item.isRestOrRecovery ? 'Rest' : 'Train'}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Youth Safeguard Notice if Under 18 */}
        {youthSafeguard && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-turmeric/45 bg-turmeric/15 p-4 text-xs leading-relaxed text-clinical-white">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-turmeric" />
            <p>
              <strong>Youth Safety Mode Active:</strong> Because your Global Profile indicates age under 18, NutriCare filters out heavy barbell lifting and calorie-burn estimates, offering only beginner-friendly, joint-safe movement habits. Speak with a qualified coach, parent, or physician before starting structured training.
            </p>
          </div>
        )}

        {/* Synced Profile Strip + Inline Fitness Preferences Editor */}
        <div className="rounded-3xl border border-clinical-white/14 bg-dark-surface/80 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-clinical-white/80">
              <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
                Global Profile Synced:
              </span>
              {validation.canCalculate ? (
                <span className="font-mono">
                  {globalUserProfile.name?.trim() ? `${globalUserProfile.name} · ` : ''}
                  {validation.normalized.age} yrs ·{' '}
                  {measurementPreferences.system === 'imperial'
                    ? (() => {
                        const ftIn = cmToFeetInches(validation.normalized.heightCm)
                        return `${ftIn.feet}ft ${ftIn.inches}in · ${Math.round(kgToLbs(validation.normalized.weightKg))} lbs`
                      })()
                    : `${Math.round(validation.normalized.heightCm)} cm · ${Math.round(validation.normalized.weightKg)} kg`}
                </span>
              ) : (
                <span>
                  Global metrics not set yet —{' '}
                  <Link to="/journey" className="text-lime underline">
                    complete My Health Journey
                  </Link>{' '}
                  or configure fitness below.
                </span>
              )}
              {countryContext.isCountrySelected && (
                <span className="font-mono text-clinical-white/65">
                  {countryContext.flag} {countryContext.countryName}
                  {globalUserProfile.stateRegion?.trim() ? ` (${globalUserProfile.stateRegion.trim()})` : ''}
                </span>
              )}
            </div>

            <span className="font-mono text-[11px] text-lime">
              {fitnessPreferences.experience.toUpperCase()} · {fitnessPreferences.location.toUpperCase()} · {fitnessPreferences.durationMinutes} MIN
            </span>
          </div>

          {editingProfile && (
            <div className="grid grid-cols-1 gap-5 border-t border-clinical-white/12 pt-5 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-lime">
                    Fitness Experience
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {EXPERIENCE_OPTIONS.map((opt) => {
                      const active = fitnessPreferences.experience === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setFitnessPreferences((prev) => ({
                              ...prev,
                              experience: opt.id,
                            }))
                          }
                          className={`nc-focus-ring-dark min-h-[48px] rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-lime bg-lime text-forest-night'
                              : 'border-clinical-white/14 bg-forest-night text-clinical-white hover:border-lime/50'
                          }`}
                        >
                          <span className="block text-xs font-semibold">{opt.label}</span>
                          <span className={`block text-[10px] ${active ? 'text-forest-night/80' : 'text-clinical-white/60'}`}>
                            {opt.detail}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-lime">
                    Available Equipment
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {EQUIPMENT_OPTIONS.map((eq) => {
                      const active = (fitnessPreferences.equipment || []).includes(eq.id)
                      return (
                        <button
                          key={eq.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleEquipment(eq.id)}
                          className={`nc-focus-ring-dark min-h-[42px] rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                            active
                              ? 'border-lime bg-lime text-forest-night font-semibold'
                              : 'border-clinical-white/18 bg-forest-night text-clinical-white/85 hover:border-lime/50'
                          }`}
                        >
                          {eq.label}
                        </button>
                      )
                    })}
                  </div>
                  <input
                    type="text"
                    aria-label="Custom equipment selection"
                    placeholder="Custom equipment note (e.g. pull-up bar, kettlebell, mat)"
                    value={fitnessPreferences.customEquipment || ''}
                    onChange={(e) =>
                      setFitnessPreferences((prev) => ({
                        ...prev,
                        customEquipment: e.target.value,
                      }))
                    }
                    className="nc-focus-ring-dark mt-2.5 min-h-[42px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white placeholder:text-clinical-white/45"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fit-location"
                    className="block font-mono text-[11px] uppercase tracking-wider text-lime"
                  >
                    Preferred Workout Location
                  </label>
                  <select
                    id="fit-location"
                    value={fitnessPreferences.location}
                    onChange={(e) =>
                      setFitnessPreferences((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                    className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
                  >
                    {LOCATION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fit-duration"
                    className="block font-mono text-[11px] uppercase tracking-wider text-lime"
                  >
                    Available Workout Duration
                  </label>
                  <select
                    id="fit-duration"
                    value={fitnessPreferences.durationMinutes}
                    onChange={(e) =>
                      setFitnessPreferences((prev) => ({
                        ...prev,
                        durationMinutes: e.target.value,
                      }))
                    }
                    className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
                  >
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fit-objective"
                    className="block font-mono text-[11px] uppercase tracking-wider text-lime"
                  >
                    Fitness Objective
                  </label>
                  <select
                    id="fit-objective"
                    value={fitnessPreferences.objective}
                    onChange={(e) =>
                      setFitnessPreferences((prev) => ({
                        ...prev,
                        objective: e.target.value,
                      }))
                    }
                    className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
                  >
                    {OBJECTIVE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fit-days"
                    className="block font-mono text-[11px] uppercase tracking-wider text-lime"
                  >
                    Gym Schedule Days / Week
                  </label>
                  <select
                    id="fit-days"
                    value={fitnessPreferences.trainingDaysPerWeek}
                    onChange={(e) =>
                      setFitnessPreferences((prev) => ({
                        ...prev,
                        trainingDaysPerWeek: Number(e.target.value),
                      }))
                    }
                    className="nc-focus-ring-dark mt-1.5 min-h-[44px] w-full rounded-xl border border-clinical-white/18 bg-forest-night px-3 text-xs text-clinical-white"
                  >
                    {TRAINING_DAYS_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
