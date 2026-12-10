import { useState } from 'react'
import { Dumbbell, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { TRAINING_DAYS_OPTIONS } from '../../data/exercisesData'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { translateDayName } from '../../i18n/contentTranslator'
import { WorkoutSchedule } from './WorkoutSchedule'

export function GymTrainer({
  weeklySchedule,
  onChangeTrainingDays,
  onRegenerateSchedule,
  onToggleRestDay,
  onOpenExerciseDetails,
  onReplaceScheduleExercise,
  onStartDaySession,
}) {
  const { t } = useTranslation(['fitness', 'common'])
  const { fitnessPreferences } = useGlobalUser()
  const [selectedDay, setSelectedDay] = useState(weeklySchedule[0]?.day || 'Monday')

  const activeDayPlan =
    weeklySchedule.find((d) => d.day === selectedDay) || weeklySchedule[0]

  return (
    <section
      aria-labelledby="fit-trainer-heading"
      className="rounded-3xl border border-clinical-white/14 bg-forest-night p-5 sm:p-7 text-clinical-white space-y-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-lime">
            <Dumbbell className="h-3.5 w-3.5" />
            <span>{t('fitness:trainer.eyebrow')}</span>
          </span>
          <h2
            id="fit-trainer-heading"
            className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl"
          >
            {t('fitness:trainer.heading')}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-clinical-white/74">
            Built around your experience level ({fitnessPreferences.experience}), objective, recovery days, and available equipment—customize any day below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="trainer-days" className="sr-only">
            Weekly training days
          </label>
          <select
            id="trainer-days"
            value={fitnessPreferences.trainingDaysPerWeek}
            onChange={(e) => onChangeTrainingDays(Number(e.target.value))}
            className="nc-focus-ring-dark min-h-[44px] rounded-full border border-clinical-white/20 bg-dark-surface px-4 py-2 font-mono text-xs text-clinical-white"
          >
            {TRAINING_DAYS_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onRegenerateSchedule}
            className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/20 bg-dark-surface px-4 py-2 font-mono text-xs text-clinical-white hover:border-lime hover:text-lime cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('fitness:trainer.rebuildSplit')}</span>
          </button>
        </div>
      </div>

      {/* 7-Day Selector Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {weeklySchedule.map((dayObj) => {
          const isSelected = activeDayPlan?.day === dayObj.day
          return (
            <button
              key={dayObj.day}
              type="button"
              onClick={() => setSelectedDay(dayObj.day)}
              className={`nc-focus-ring-dark flex flex-col items-start rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-lime bg-leaf/45'
                  : 'border-clinical-white/12 bg-dark-surface/75 hover:border-lime/45'
              }`}
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-lime">
                {translateDayName(dayObj.day, t).slice(0, 3)}
              </span>
              <span className="mt-0.5 line-clamp-1 text-xs font-semibold text-clinical-white">
                {dayObj.isRestOrRecovery ? 'Rest / Mobility' : dayObj.title}
              </span>
              <span className="mt-1 font-mono text-[10px] text-clinical-white/60">
                {dayObj.isRestOrRecovery ? 'Recovery' : `~${dayObj.estimatedMinutes} min`}
              </span>
            </button>
          )
        })}
      </div>

      <WorkoutSchedule
        dayPlan={activeDayPlan}
        onToggleRestDay={onToggleRestDay}
        onOpenExerciseDetails={onOpenExerciseDetails}
        onReplaceExercise={onReplaceScheduleExercise}
        onStartDaySession={onStartDaySession}
      />
    </section>
  )
}
