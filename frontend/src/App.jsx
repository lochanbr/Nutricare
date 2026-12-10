import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GlobalUserProvider } from './context/GlobalUserContext'
import { HealthJourneyProvider } from './context/HealthJourneyContext'
import { BodySignalsPage } from './pages/BodySignalsPage'
import { DashboardPage } from './pages/DashboardPage'
import { DietPlannerPage } from './pages/DietPlannerPage'
import { FitnessPage } from './pages/FitnessPage'
import { HomePage } from './pages/HomePage'
import { InformationCentrePage } from './pages/InformationCentrePage'
import { JourneyPage } from './pages/JourneyPage'
import { LabelLensPage } from './pages/LabelLensPage'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <GlobalUserProvider>
        <HealthJourneyProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/label-lens" element={<LabelLensPage />} />
              <Route path="/body-signals" element={<BodySignalsPage />} />
              <Route path="/information-centre" element={<InformationCentrePage />} />
              <Route path="/diet-planner" element={<DietPlannerPage />} />
              <Route path="/fitness" element={<FitnessPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </HealthJourneyProvider>
      </GlobalUserProvider>
    </MotionConfig>
  )
}
