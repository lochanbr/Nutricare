import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Compass,
  Menu,
  ScanSearch,
  ShieldAlert,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/common/Logo'
import { DailyMealPlan } from '../components/diet-planner/DailyMealPlan'
import { DietaryPreferenceSelector } from '../components/diet-planner/DietaryPreferenceSelector'
import { GroceryChecklist } from '../components/diet-planner/GroceryChecklist'
import { MealSwapModal } from '../components/diet-planner/MealSwapModal'
import { NutritionProfile } from '../components/diet-planner/NutritionProfile'
import { NutritionSummary } from '../components/diet-planner/NutritionSummary'
import { RecipeDetail } from '../components/diet-planner/RecipeDetail'
import { RegionalFoodExplorer } from '../components/diet-planner/RegionalFoodExplorer'
import { StudentBudgetMode } from '../components/diet-planner/StudentBudgetMode'
import { WeeklyMealPlanner } from '../components/diet-planner/WeeklyMealPlanner'
import { LanguageSelector } from '../components/navigation/LanguageSelector'
import { EMPTY_ENERGY_INPUTS } from '../data/energyCalculatorData'
import { INDIAN_MEALS } from '../data/indianMeals'
import {
  DAYS_OF_WEEK,
  DEFAULT_DIET_PREFERENCES,
  MEAL_SLOTS,
  PLANNER_STORAGE_KEY,
} from '../data/mealIngredients'
import { useHealthJourney } from '../hooks/useHealthJourney'
import { computeEnergyProfile } from '../utils/calorieCalculations'
import { generateGroceryList } from '../utils/groceryListGenerator'
import { validateEnergyInputs } from '../utils/healthValidation'
import {
  generateWeeklyPlan,
  getSmartSwapAlternatives,
} from '../utils/mealFiltering'
import { calculateDailyTotals } from '../utils/mealNutritionCalculations'

function loadSavedPlannerPrefs() {
  try {
    const raw = window.localStorage.getItem(PLANNER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.rememberOnDevice === true && parsed?.preferences) {
      return {
        rememberOnDevice: true,
        preferences: { ...DEFAULT_DIET_PREFERENCES, ...parsed.preferences },
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

function mergeGroceryWithCustomAndChecks(nextPlan, previousGroceryItems) {
  const generated = generateGroceryList(nextPlan)
  const prevById = new Map(previousGroceryItems.map((i) => [i.id, i]))
  const customItems = previousGroceryItems.filter((i) => i.isCustom)

  const merged = generated.map((item) => {
    const prev = prevById.get(item.id)
    return prev ? { ...item, purchased: prev.purchased } : item
  })

  return [...merged, ...customItems]
}

export function DietPlannerPage() {
  const { energyGoal, setEnergyGoal, journeyInputs, setJourneyInputs } =
    useHealthJourney()

  const initialSavedPrefs = useMemo(() => loadSavedPlannerPrefs(), [])
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [rememberOnDevice, setRememberOnDevice] = useState(
    Boolean(initialSavedPrefs?.rememberOnDevice),
  )

  const [preferences, setPreferences] = useState(
    () => initialSavedPrefs?.preferences || DEFAULT_DIET_PREFERENCES,
  )

  const [localProfileInputs, setLocalProfileInputs] = useState(
    () => journeyInputs || { ...EMPTY_ENERGY_INPUTS, goal: energyGoal },
  )

  const activeProfileInputs = useMemo(
    () => ({
      ...(journeyInputs || localProfileInputs),
      goal: energyGoal,
    }),
    [journeyInputs, localProfileInputs, energyGoal],
  )

  const profileValidation = useMemo(
    () => validateEnergyInputs(activeProfileInputs),
    [activeProfileInputs],
  )

  const energyProfile = useMemo(() => {
    if (!profileValidation.canCalculate) return null
    return computeEnergyProfile({
      age: profileValidation.normalized.age,
      heightCm: profileValidation.normalized.heightCm,
      weightKg: profileValidation.normalized.weightKg,
      formulaRef: activeProfileInputs.formulaRef,
      activityLevel: activeProfileInputs.activityLevel,
      goal: activeProfileInputs.goal,
    })
  }, [
    profileValidation,
    activeProfileInputs.formulaRef,
    activeProfileInputs.activityLevel,
    activeProfileInputs.goal,
  ])

  const hasJourneyData = Boolean(
    journeyInputs && profileValidation.canCalculate,
  )

  const [activeDay, setActiveDay] = useState(DAYS_OF_WEEK[0])
  const [weeklyPlan, setWeeklyPlan] = useState(() =>
    generateWeeklyPlan(
      INDIAN_MEALS,
      initialSavedPrefs?.preferences || DEFAULT_DIET_PREFERENCES,
    ),
  )
  const [groceryItems, setGroceryItems] = useState(() =>
    generateGroceryList(
      generateWeeklyPlan(
        INDIAN_MEALS,
        initialSavedPrefs?.preferences || DEFAULT_DIET_PREFERENCES,
      ),
    ),
  )

  const [swapContext, setSwapContext] = useState(null)
  const [recipeMeal, setRecipeMeal] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  // Opt-in local persistence only
  useEffect(() => {
    try {
      if (rememberOnDevice) {
        window.localStorage.setItem(
          PLANNER_STORAGE_KEY,
          JSON.stringify({ rememberOnDevice: true, preferences }),
        )
      } else {
        window.localStorage.removeItem(PLANNER_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [rememberOnDevice, preferences])

  const applyNewPreferences = (nextPrefs) => {
    setPreferences(nextPrefs)
    const nextPlan = generateWeeklyPlan(INDIAN_MEALS, nextPrefs)
    setWeeklyPlan(nextPlan)
    setGroceryItems((prev) => mergeGroceryWithCustomAndChecks(nextPlan, prev))
  }

  const handleChangePref = (field, value) => {
    applyNewPreferences({ ...preferences, [field]: value })
  }

  const handleToggleRestriction = (restrictionId) => {
    const exists = preferences.restrictions.includes(restrictionId)
    const nextRestrictions = exists
      ? preferences.restrictions.filter((id) => id !== restrictionId)
      : [...preferences.restrictions, restrictionId]
    applyNewPreferences({ ...preferences, restrictions: nextRestrictions })
  }

  const handleUpdateProfileInputs = (patch) => {
    if (patch.goal) {
      setEnergyGoal(patch.goal)
    }
    const nextProfile = { ...activeProfileInputs, ...patch }
    setLocalProfileInputs(nextProfile)
    setJourneyInputs(nextProfile)
  }

  const handleOpenSwapModal = (day, slotId, meal) => {
    const slotObj = MEAL_SLOTS.find((s) => s.id === slotId)
    setSwapContext({
      day,
      slotId,
      slotLabel: slotObj?.label || slotId,
      originalMeal: meal,
    })
  }

  const swapAlternatives = useMemo(() => {
    if (!swapContext?.originalMeal) return []
    return getSmartSwapAlternatives(
      swapContext.originalMeal,
      INDIAN_MEALS,
      preferences,
    )
  }, [swapContext, preferences])

  const handleConfirmSwap = (replacementMeal) => {
    if (!swapContext || !replacementMeal) return
    const { day, slotId } = swapContext
    const nextPlan = {
      ...weeklyPlan,
      [day]: {
        ...weeklyPlan[day],
        [slotId]: replacementMeal,
      },
    }
    setWeeklyPlan(nextPlan)
    setGroceryItems((prev) => mergeGroceryWithCustomAndChecks(nextPlan, prev))
    setSwapContext(null)
  }

  const handleResetAll = () => {
    setRememberOnDevice(false)
    setPreferences(DEFAULT_DIET_PREFERENCES)
    const freshPlan = generateWeeklyPlan(INDIAN_MEALS, DEFAULT_DIET_PREFERENCES)
    setWeeklyPlan(freshPlan)
    setGroceryItems(generateGroceryList(freshPlan))
    setActiveDay(DAYS_OF_WEEK[0])
    try {
      window.localStorage.removeItem(PLANNER_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  const activeDayTotals = calculateDailyTotals(weeklyPlan[activeDay])

  return (
    <div className="min-h-screen bg-paper text-forest-night">
      {/* Responsive Header */}
      <header className="sticky top-0 z-40 border-b border-clinical-white/10 bg-forest-night/92 text-clinical-white backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              aria-label="NutriCare Home"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center rounded-full px-1"
            >
              <Logo darkSurface />
            </Link>

            <Link
              to="/"
              className="nc-focus-ring-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/14 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white/85 hover:border-lime/50 hover:text-lime transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/information-centre"
              className="nc-focus-ring-dark hidden xl:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Info Centre</span>
            </Link>

            <Link
              to="/body-signals"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Body Signals</span>
            </Link>

            <Link
              to="/label-lens"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>Label Lens</span>
            </Link>

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>My Health Journey</span>
            </Link>

            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-clinical-white/18 text-clinical-white hover:border-lime/55 cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-clinical-white/10 bg-dark-surface px-4 py-4 space-y-2">
            <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Back to Home
            </Link>
            <Link to="/journey" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              My Health Journey
            </Link>
            <Link to="/label-lens" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Label Lens
            </Link>
            <Link to="/body-signals" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Body Signals
            </Link>
            <Link to="/information-centre" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              Info Centre
            </Link>
          </div>
        )}
      </header>

      <main>
        {/* Editorial Hero Band */}
        <section className="border-b border-clinical-white/10 bg-forest-night py-10 text-clinical-white sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
                SMART DIET PLANNER · PERSONALIZED MEAL COMPANION
              </p>
              <h1 className="mt-3 font-display text-[2.35rem] leading-[1.08] font-semibold tracking-[-0.025em] text-clinical-white sm:text-[3.3rem]">
                Eat better. Live better.{' '}
                <span className="italic font-medium text-lime">
                  One plate at a time.
                </span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-clinical-white/78 sm:text-lg">
                Discover meals that work with your goals, preferences and everyday lifestyle.
              </p>
            </div>

            <NutritionProfile
              profileInputs={activeProfileInputs}
              validation={profileValidation}
              energyProfile={energyProfile}
              hasJourneyData={hasJourneyData}
              onUpdateProfileInputs={handleUpdateProfileInputs}
            />
          </div>
        </section>

        {/* Main Planner Workspace */}
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <DietaryPreferenceSelector
            preferences={preferences}
            rememberOnDevice={rememberOnDevice}
            onToggleRemember={setRememberOnDevice}
            onChangePref={handleChangePref}
            onToggleRestriction={handleToggleRestriction}
            onResetAll={handleResetAll}
          />

          <DailyMealPlan
            activeDay={activeDay}
            dayMeals={weeklyPlan[activeDay]}
            energyProfile={energyProfile}
            canShowTarget={profileValidation.canCalculate}
            onSwapMeal={handleOpenSwapModal}
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
          />

          <NutritionSummary
            activeDay={activeDay}
            dayMeals={weeklyPlan[activeDay]}
            energyProfile={energyProfile}
            canShowTarget={profileValidation.canCalculate}
          />

          <WeeklyMealPlanner
            weeklyPlan={weeklyPlan}
            activeDay={activeDay}
            onSelectDay={setActiveDay}
            onSwapMeal={handleOpenSwapModal}
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
          />

          <StudentBudgetMode
            studentMode={preferences.studentMode}
            dailyBudgetInr={preferences.dailyBudgetInr}
            preferences={preferences}
            currentDayCostInr={activeDayTotals.estimatedCostInr}
            onToggleStudentMode={() =>
              handleChangePref('studentMode', !preferences.studentMode)
            }
            onChangeDailyBudget={(val) =>
              setPreferences((prev) => ({ ...prev, dailyBudgetInr: val }))
            }
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
          />

          <RegionalFoodExplorer
            preferences={preferences}
            onSelectRegionForPlan={(region) =>
              handleChangePref('mealPreference', region)
            }
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
          />

          <GroceryChecklist
            items={groceryItems}
            onTogglePurchased={(id) =>
              setGroceryItems((prev) =>
                prev.map((item) =>
                  item.id === id ? { ...item, purchased: !item.purchased } : item,
                ),
              )
            }
            onUpdateQuantity={(id, qty) =>
              setGroceryItems((prev) =>
                prev.map((item) =>
                  item.id === id ? { ...item, quantity: qty } : item,
                ),
              )
            }
            onRemoveItem={(id) =>
              setGroceryItems((prev) => prev.filter((item) => item.id !== id))
            }
            onAddCustomItem={(newItem) =>
              setGroceryItems((prev) => [
                ...prev,
                {
                  id: `custom-${Date.now()}`,
                  ...newItem,
                  purchased: false,
                  isCustom: true,
                },
              ])
            }
            onResetChecklist={() =>
              setGroceryItems(generateGroceryList(weeklyPlan))
            }
          />

          {/* Health Safety & Nutrition Source Disclaimer */}
          <footer className="rounded-3xl border border-forest-night/14 bg-sage-mist/70 p-5 sm:p-6 flex items-start gap-3 text-xs leading-relaxed text-forest-night/80">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
            <div className="space-y-1">
              <p className="font-semibold text-forest-night">
                Nutrition Estimates &amp; Health Safety Notice
              </p>
              <p>
                Meal nutrition figures are calculated estimates based on ICMR-NIN Indian Food Composition Tables and USDA FoodData Central standard ingredient values; real values vary with serving size and cooking methods. This meal planner is educational and not a substitute for professional dietetic care—especially during pregnancy, breastfeeding, adolescence (under 18), or medical conditions requiring individualized nutrition plans.
              </p>
            </div>
          </footer>
        </div>
      </main>

      {/* Modals */}
      <MealSwapModal
        key={swapContext ? `${swapContext.day}-${swapContext.slotId}-${swapContext.originalMeal?.id}` : 'closed'}
        swapContext={swapContext}
        alternatives={swapAlternatives}
        onConfirmSwap={handleConfirmSwap}
        onClose={() => setSwapContext(null)}
      />

      <RecipeDetail
        meal={recipeMeal}
        onClose={() => setRecipeMeal(null)}
      />
    </div>
  )
}
