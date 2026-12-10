import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DashboardNavigation } from '../components/dashboard/DashboardNavigation'
import { LongTermProgress } from '../components/dashboard/LongTermProgress'
import { TodayOverview } from '../components/dashboard/TodayOverview'
import { WeeklyOverview } from '../components/dashboard/WeeklyOverview'
import { useGlobalUser } from '../hooks/useGlobalUser'
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference'
import { formatHealthNumber, formatLocaleDate } from '../i18n/localeFormatting'
import {
  calculateWeeklyAnalytics,
  calculateWeightTrend,
  computePersonalMilestones,
  generateExplicitSampleDemoData,
  generateWeeklyInsights,
  getLocalDateKey,
  summarizeDayMetrics,
} from '../utils/dashboardAnalytics'
import { kgToLbs, mlToFlOz } from '../utils/unitConversions'

export function DashboardPage() {
  const { t, i18n } = useTranslation(['dashboard', 'common'])
  const prefersReduced = useReducedMotionPreference()
  const {
    globalUserProfile,
    countryContext,
    measurementPreferences,
    recommendationContext,
    workoutHistory,
    dashboardOptIn,
    setDashboardOptIn,
    dashboardTracking,
    addMealLogEntry,
    removeMealLogEntry,
    setWaterGoalMl,
    addWaterEntry,
    removeWaterEntry,
    saveSleepEntry,
    addWeightEntry,
    updateWeightEntry,
    removeWeightEntry,
    setShowWeightTracker,
    resetDashboardTracking,
  } = useGlobalUser()

  const [activeTab, setActiveTab] = useState('today')
  const [isSamplePreview, setIsSamplePreview] = useState(false)

  const todayKey = useMemo(() => getLocalDateKey(new Date()), [])
  const sampleData = useMemo(
    () => (isSamplePreview ? generateExplicitSampleDemoData(new Date()) : null),
    [isSamplePreview],
  )

  const activeMealEntries = sampleData
    ? sampleData.mealEntries
    : dashboardTracking.mealEntries
  const activeWaterEntries = sampleData
    ? sampleData.waterEntries
    : dashboardTracking.waterEntries
  const activeWaterGoalMl = sampleData
    ? sampleData.waterGoalMl
    : dashboardTracking.waterGoalMl
  const activeSleepEntries = sampleData
    ? sampleData.sleepEntries
    : dashboardTracking.sleepEntries
  const activeWorkoutHistory = sampleData
    ? sampleData.workoutHistory
    : workoutHistory
  const activeWeightEntries = sampleData
    ? sampleData.weightEntries
    : dashboardTracking.weightEntries

  const energyProfile = recommendationContext?.energyProfile || null
  const targetCalories = energyProfile?.goalTarget?.midpoint || null
  const measurementSystem = measurementPreferences?.system || 'metric'
  const countryCode = countryContext?.countryCode || 'US'
  const isImperial = measurementSystem === 'imperial'

  const dayMetrics = useMemo(
    () =>
      summarizeDayMetrics({
        dateKey: todayKey,
        mealEntries: activeMealEntries,
        waterEntries: activeWaterEntries,
        sleepEntries: activeSleepEntries,
        workoutHistory: activeWorkoutHistory,
      }),
    [
      todayKey,
      activeMealEntries,
      activeWaterEntries,
      activeSleepEntries,
      activeWorkoutHistory,
    ],
  )

  const weeklyAnalytics = useMemo(
    () =>
      calculateWeeklyAnalytics({
        mealEntries: activeMealEntries,
        waterEntries: activeWaterEntries,
        sleepEntries: activeSleepEntries,
        workoutHistory: activeWorkoutHistory,
        targetCalories,
        waterGoalMl: activeWaterGoalMl,
      }),
    [
      activeMealEntries,
      activeWaterEntries,
      activeSleepEntries,
        activeWorkoutHistory,
      targetCalories,
      activeWaterGoalMl,
    ],
  )

  const milestones = useMemo(
    () =>
      computePersonalMilestones({
        mealEntries: activeMealEntries,
        waterEntries: activeWaterEntries,
        sleepEntries: activeSleepEntries,
        workoutHistory: activeWorkoutHistory,
      }),
    [
      activeMealEntries,
      activeWaterEntries,
      activeSleepEntries,
      activeWorkoutHistory,
    ],
  )

  const insights = useMemo(
    () =>
      generateWeeklyInsights({
        weeklyAnalytics,
        waterEntries: activeWaterEntries,
      }),
    [weeklyAnalytics, activeWaterEntries],
  )

  // Strictly REAL data only for downloadable PDF export (never mix Sample Data)
  const hasRealData =
    dashboardTracking.mealEntries.length > 0 ||
    dashboardTracking.waterEntries.length > 0 ||
    dashboardTracking.sleepEntries.length > 0 ||
    workoutHistory.length > 0 ||
    dashboardTracking.weightEntries.length > 0

  const realReportModel = useMemo(() => {
    const realWeekly = calculateWeeklyAnalytics({
      mealEntries: dashboardTracking.mealEntries,
      waterEntries: dashboardTracking.waterEntries,
      sleepEntries: dashboardTracking.sleepEntries,
      workoutHistory,
      targetCalories,
      waterGoalMl: dashboardTracking.waterGoalMl,
    })
    const realWeight = calculateWeightTrend(dashboardTracking.weightEntries)
    const realInsights = generateWeeklyInsights({
      weeklyAnalytics: realWeekly,
      waterEntries: dashboardTracking.waterEntries,
    })

    const formatW = (ml) =>
      isImperial
        ? `${formatHealthNumber(mlToFlOz(ml, 1), { lang: i18n.language })} fl oz`
        : `${formatHealthNumber(ml, { lang: i18n.language })} ml`

    const formatWt = (kg) =>
      kg == null
        ? '—'
        : isImperial
          ? `${formatHealthNumber(Math.round(kgToLbs(kg) * 10) / 10, { lang: i18n.language })} lbs`
          : `${formatHealthNumber(kg, { lang: i18n.language })} kg`

    const sections = [
      {
        heading: t('dashboard:week.calorieTrend'),
        rows: [
          `${t('dashboard:today.estimatedTarget')}: ${
            targetCalories ? `${Math.round(targetCalories)} kcal` : '—'
          }`,
          `${t('dashboard:week.avgIntake')}: ${
            realWeekly.averageCalories != null
              ? `${realWeekly.averageCalories} kcal (${realWeekly.recordedMealDaysCount} logged days)`
              : t('dashboard:week.notRecorded')
          }`,
          `Macros Avg (P / C / F / Fibre): ${
            realWeekly.avgProtein ?? '—'
          }g / ${realWeekly.avgCarbs ?? '—'}g / ${realWeekly.avgFat ?? '—'}g / ${
            realWeekly.avgFibre ?? '—'
          }g`,
        ],
      },
      {
        heading: `${t('dashboard:today.waterTitle')} & ${t('dashboard:today.sleepTitle')}`,
        rows: [
          `${t('dashboard:week.waterTrend')}: ${
            realWeekly.averageWaterMl != null
              ? formatW(realWeekly.averageWaterMl)
              : t('dashboard:week.notRecorded')
          } (${realWeekly.waterGoalDaysHit}/7 goal days hit)`,
          `${t('dashboard:week.sleepTrend')}: ${
            realWeekly.averageSleepHours != null
              ? `${realWeekly.averageSleepHours} hrs (${realWeekly.recordedSleepDaysCount} days)`
              : t('dashboard:week.notRecorded')
          }`,
        ],
      },
      {
        heading: t('dashboard:progress.fitnessProgress'),
        rows: [
          `${t('dashboard:week.totalSessions')}: ${workoutHistory.length} total (${realWeekly.totalWorkouts} in last 7 days)`,
          `${t('dashboard:week.totalExerciseTime')}: ${realWeekly.totalWorkoutMinutes} min (last 7 days)`,
        ],
      },
    ]

    if (dashboardTracking.showWeightTracker && realWeight.hasEntries) {
      sections.push({
        heading: t('dashboard:progress.weightTitle'),
        rows: [
          `${t('dashboard:progress.currentWeight')}: ${formatWt(realWeight.currentWeightKg)}`,
          ...realWeight.series
            .slice(-5)
            .map((w) => `${w.dateKey}: ${formatWt(w.weightKg)}`),
        ],
      })
    }

    if (realInsights.length > 0) {
      sections.push({
        heading: t('dashboard:progress.insightsTitle'),
        rows: realInsights.map((ins) => `${ins.type}: ${JSON.stringify(ins)}`),
      })
    }

    const profileParts = [
      globalUserProfile?.name || 'NutriCare User',
      countryContext?.countryName,
      globalUserProfile?.goal,
    ].filter(Boolean)

    return {
      title: t('dashboard:report.title'),
      dateStamp: todayKey,
      generatedDateLabel: `${t('dashboard:report.generatedOn')}: ${formatLocaleDate(
        new Date(),
        { lang: i18n.language, countryCode },
      )}`,
      dateRangeLabel: t('dashboard:report.dateRange'),
      profileLine: profileParts.join(' · '),
      sections,
      disclaimer: t('dashboard:report.disclaimer'),
      lang: i18n.language,
    }
  }, [
    dashboardTracking,
    workoutHistory,
    targetCalories,
    isImperial,
    i18n.language,
    t,
    globalUserProfile,
    countryContext,
    todayKey,
    countryCode,
  ])

  const fadeProps = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.22 },
      }

  return (
    <div className="min-h-screen bg-forest-night text-clinical-white">
      <DashboardNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        dashboardOptIn={dashboardOptIn}
        onToggleOptIn={setDashboardOptIn}
        onDeleteAllTracking={() => {
          resetDashboardTracking()
          setIsSamplePreview(false)
        }}
        isSamplePreview={isSamplePreview}
        onToggleSamplePreview={() => setIsSamplePreview((v) => !v)}
        reportModel={realReportModel}
        hasRealData={hasRealData}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {activeTab === 'today' && (
            <motion.div key="tab-today" {...fadeProps}>
              <TodayOverview
                dayMetrics={dayMetrics}
                energyProfile={energyProfile}
                waterGoalMl={activeWaterGoalMl}
                measurementSystem={measurementSystem}
                onAddQuickMeal={addMealLogEntry}
                onRemoveMeal={removeMealLogEntry}
                onSetWaterGoalMl={setWaterGoalMl}
                onAddWaterMl={addWaterEntry}
                onRemoveWaterEntry={removeWaterEntry}
                onSaveSleep={saveSleepEntry}
                isSamplePreview={isSamplePreview}
              />
            </motion.div>
          )}

          {activeTab === 'week' && (
            <motion.div key="tab-week" {...fadeProps}>
              <WeeklyOverview
                weeklyAnalytics={weeklyAnalytics}
                measurementSystem={measurementSystem}
                countryCode={countryCode}
                isSamplePreview={isSamplePreview}
              />
            </motion.div>
          )}

          {activeTab === 'progress' && (
            <motion.div key="tab-progress" {...fadeProps}>
              <LongTermProgress
                insights={insights}
                milestones={milestones}
                weeklyAnalytics={weeklyAnalytics}
                weightEntries={activeWeightEntries}
                showWeightTracker={dashboardTracking.showWeightTracker}
                workoutHistory={activeWorkoutHistory}
                measurementSystem={measurementSystem}
                countryCode={countryCode}
                onToggleShowWeight={setShowWeightTracker}
                onAddWeight={addWeightEntry}
                onUpdateWeight={updateWeightEntry}
                onRemoveWeight={removeWeightEntry}
                isSamplePreview={isSamplePreview}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Educational & Privacy Safety Footer */}
        <footer className="mt-10 rounded-3xl border border-clinical-white/10 bg-dark-surface/70 p-5 text-xs leading-relaxed text-sage-mist/80">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
            <p>{t('dashboard:report.disclaimer')}</p>
          </div>
        </footer>
      </main>
    </div>
  )
}
