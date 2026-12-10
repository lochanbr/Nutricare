import { Suspense, lazy } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GlobalUserProvider } from './context/GlobalUserContext'
import { HealthJourneyProvider } from './context/HealthJourneyContext'
import { BodySignalsPage } from './pages/BodySignalsPage'
import { DashboardPage } from './pages/DashboardPage'
import { HomePage } from './pages/HomePage'

const DietPlannerPage = lazy(() =>
  import('./pages/DietPlannerPage').then((m) => ({ default: m.DietPlannerPage })),
)
const DietOverviewTab = lazy(() =>
  import('./components/diet-planner/redesign/tabs/OverviewTab').then((m) => ({
    default: m.OverviewTab,
  })),
)
const DietWeeklyPlanTab = lazy(() =>
  import('./components/diet-planner/redesign/tabs/WeeklyPlanTab').then((m) => ({
    default: m.WeeklyPlanTab,
  })),
)
const DietRecipeExplorerTab = lazy(() =>
  import('./components/diet-planner/redesign/tabs/RecipeExplorerTab').then((m) => ({
    default: m.RecipeExplorerTab,
  })),
)
const DietGroceryPlannerTab = lazy(() =>
  import('./components/diet-planner/redesign/tabs/GroceryPlannerTab').then((m) => ({
    default: m.GroceryPlannerTab,
  })),
)
const DietExplorerTabWrapper = lazy(() =>
  import('./components/diet-planner/redesign/tabs/ExplorerTabWrapper').then((m) => ({
    default: m.ExplorerTabWrapper,
  })),
)
import { InformationCentrePage } from './pages/InformationCentrePage'
import { JourneyPage } from './pages/JourneyPage'

const FitnessRouteShell = lazy(() =>
  import('./components/fitness/FitnessRouteShell').then((m) => ({
    default: m.FitnessRouteShell,
  })),
)
const FitnessHomePage = lazy(() =>
  import('./pages/fitness/FitnessHomePage').then((m) => ({ default: m.FitnessHomePage })),
)
const PersonalTrainerPage = lazy(() =>
  import('./pages/fitness/PersonalTrainerPage').then((m) => ({ default: m.PersonalTrainerPage })),
)
const WeeklyPlanPage = lazy(() =>
  import('./pages/fitness/WeeklyPlanPage').then((m) => ({ default: m.WeeklyPlanPage })),
)
const ExerciseLibraryPage = lazy(() =>
  import('./pages/fitness/ExerciseLibraryPage').then((m) => ({ default: m.ExerciseLibraryPage })),
)
const ExerciseDetailPage = lazy(() =>
  import('./pages/fitness/ExerciseDetailPage').then((m) => ({ default: m.ExerciseDetailPage })),
)
const WorkoutSessionPage = lazy(() =>
  import('./pages/fitness/WorkoutSessionPage').then((m) => ({ default: m.WorkoutSessionPage })),
)
const FitnessProgressPage = lazy(() =>
  import('./pages/fitness/FitnessProgressPage').then((m) => ({ default: m.FitnessProgressPage })),
)
const SourcesLicencesPage = lazy(() =>
  import('./pages/fitness/SourcesLicencesPage').then((m) => ({ default: m.SourcesLicencesPage })),
)

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <GlobalUserProvider>
        <HealthJourneyProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/body-signals" element={<BodySignalsPage />} />
              <Route path="/information-centre" element={<InformationCentrePage />} />
              <Route
                path="/diet-planner"
                element={
                  <Suspense
                    fallback={
                      <div className="flex min-h-screen items-center justify-center bg-paper font-mono text-xs text-forest-night">
                        Loading NutriCare Planner…
                      </div>
                    }
                  >
                    <DietPlannerPage />
                  </Suspense>
                }
              >
                <Route index element={<DietOverviewTab />} />
                <Route path="week" element={<DietWeeklyPlanTab />} />
                <Route path="recipes" element={<DietRecipeExplorerTab />} />
                <Route path="grocery" element={<DietGroceryPlannerTab />} />
                <Route path="explorer" element={<DietExplorerTabWrapper />} />
              </Route>
              <Route
                path="/fitness"
                element={
                  <Suspense
                    fallback={
                      <div className="flex min-h-screen items-center justify-center bg-forest-night font-mono text-xs text-lime">
                        Loading NutriCare Fitness…
                      </div>
                    }
                  >
                    <FitnessRouteShell />
                  </Suspense>
                }
              >
                <Route index element={<FitnessHomePage />} />
                <Route path="trainer" element={<PersonalTrainerPage />} />
                <Route path="plan" element={<WeeklyPlanPage />} />
                <Route path="library" element={<ExerciseLibraryPage />} />
                <Route path="exercise/:id" element={<ExerciseDetailPage />} />
                <Route path="session/:workoutId" element={<WorkoutSessionPage />} />
                <Route path="progress" element={<FitnessProgressPage />} />
                <Route path="sources" element={<SourcesLicencesPage />} />
              </Route>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </HealthJourneyProvider>
      </GlobalUserProvider>
    </MotionConfig>
  )
}
