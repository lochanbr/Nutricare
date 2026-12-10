import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { useSmartPlanner } from '../../../../hooks/useSmartPlanner'
import { FoodExplorerSection } from '../../food-explorer/FoodExplorerSection'

export function ExplorerTabWrapper() {
  const { t } = useTranslation(['diet'])
  const [searchParams] = useSearchParams()
  const { addUsdaFoodToLog, addUsdaFoodToGrocery } = useSmartPlanner()

  const initialQuery = searchParams.get('q') || ''

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/diet-planner/week"
          className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-forest-night/16 bg-clinical-white px-4 py-1.5 text-xs font-medium text-forest-night hover:border-leaf hover:text-leaf"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('diet:smartPlanner.nav.backToWeekly')}</span>
        </Link>
      </div>

      <FoodExplorerSection
        key={initialQuery}
        initialQuery={initialQuery}
        onAddToLog={addUsdaFoodToLog}
        onAddToGrocery={addUsdaFoodToGrocery}
      />
    </div>
  )
}
