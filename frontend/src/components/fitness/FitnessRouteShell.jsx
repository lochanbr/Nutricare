import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { FitnessProvider } from '../../context/FitnessContext'

export function FitnessRouteShell() {
  return (
    <FitnessProvider>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-forest-night font-mono text-xs text-lime">
            Loading NutriCare Fitness…
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </FitnessProvider>
  )
}
