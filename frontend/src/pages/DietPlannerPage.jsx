import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Compass,
  Dumbbell,
  Menu,
  ScanSearch,
  ShieldAlert,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { EnglishFallbackNotice } from '../components/common/EnglishFallbackNotice'
import { Logo } from '../components/common/Logo'
import { BudgetSelector } from '../components/diet-planner/BudgetSelector'
import { DailyMealPlan } from '../components/diet-planner/DailyMealPlan'
import { DietaryPreferenceSelector } from '../components/diet-planner/DietaryPreferenceSelector'
import { GlobalCuisineExplorer } from '../components/diet-planner/GlobalCuisineExplorer'
import { GroceryChecklist } from '../components/diet-planner/GroceryChecklist'
import { MealSwapModal } from '../components/diet-planner/MealSwapModal'
import { NutritionProfile } from '../components/diet-planner/NutritionProfile'
import { NutritionSummary } from '../components/diet-planner/NutritionSummary'
import { RecipeDetail } from '../components/diet-planner/RecipeDetail'
import { WeeklyMealPlanner } from '../components/diet-planner/WeeklyMealPlanner'
import { LanguageSelector } from '../components/navigation/LanguageSelector'
import { GLOBAL_MEALS } from '../data/globalMeals'
import {
  DAYS_OF_WEEK,
  DEFAULT_DIET_PREFERENCES,
  MEAL_SLOTS,
} from '../data/mealIngredients'
import { useGlobalUser } from '../hooks/useGlobalUser'
import {
  addMealIngredientsToGroceryList,
  generateGroceryList,
} from '../utils/groceryListGenerator'
import {
  copyMealToDay,
  generateWeeklyPlan,
  getActiveSlotIds,
  getSmartSwapAlternatives,
  regenerateDayPlan,
} from '../utils/mealFiltering'
import { calculateWeeklyNutritionSummary } from '../utils/mealNutritionCalculations'

function mergeGroceryWithCustomAndChecks(nextPlan, previousGroceryItems, activeSlotIds) {
  const generated = generateGroceryList(nextPlan, activeSlotIds)
  const prevById = new Map(previousGroceryItems.map((i) => [i.id, i]))
  const customItems = previousGroceryItems.filter((i) => i.isCustom)

  const merged = generated.map((item) => {
    const prev = prevById.get(item.id)
    return prev ? { ...item, purchased: prev.purchased } : item
  })

  return [...merged, ...customItems]
}

export function DietPlannerPage() {
  const { t } = useTranslation(['diet', 'common'])
  const {
    globalUserProfile,
    updateGlobalProfile,
    countryContext,
    regionalFoodPreferences,
    setRegionalFoodPreferences,
    recommendationContext,
    rememberOnDevice,
    setRememberOnDevice,
    resetGlobalProfile,
    toggleCompletedMealLog,
  } = useGlobalUser()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const profileValidation = recommendationContext.profileValidation
  const energyProfile = recommendationContext.energyProfile
  const hasJourneyData = recommendationContext.canPersonalizeTargets

  const [activeDay, setActiveDay] = useState(DAYS_OF_WEEK[0])
  const [weeklyPlan, setWeeklyPlan] = useState(() =>
    generateWeeklyPlan(GLOBAL_MEALS, regionalFoodPreferences, countryContext),
  )
  const [groceryItems, setGroceryItems] = useState(() =>
    generateGroceryList(
      generateWeeklyPlan(GLOBAL_MEALS, regionalFoodPreferences, countryContext),
      getActiveSlotIds(regionalFoodPreferences),
    ),
  )

  const [completedSlots, setCompletedSlots] = useState({})
  const [recentlyAddedMeals, setRecentlyAddedMeals] = useState({})
  const [customMealPrices, setCustomMealPrices] = useState({})

  const [swapContext, setSwapContext] = useState(null)
  const [recipeMeal, setRecipeMeal] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const applyNewPreferences = (nextPrefs, nextCountryCtx = countryContext) => {
    setRegionalFoodPreferences(nextPrefs)
    const nextPlan = generateWeeklyPlan(GLOBAL_MEALS, nextPrefs, nextCountryCtx)
    const nextSlots = getActiveSlotIds(nextPrefs)
    setWeeklyPlan(nextPlan)
    setGroceryItems((prev) => mergeGroceryWithCustomAndChecks(nextPlan, prev, nextSlots))
  }

  const handleChangePref = (field, value) => {
    applyNewPreferences({ ...regionalFoodPreferences, [field]: value })
  }

  const handleToggleRestriction = (restrictionId) => {
    const existing = regionalFoodPreferences.restrictions || []
    const nextRestrictions = existing.includes(restrictionId)
      ? existing.filter((id) => id !== restrictionId)
      : [...existing, restrictionId]
    applyNewPreferences({
      ...regionalFoodPreferences,
      restrictions: nextRestrictions,
    })
  }

  const handleToggleIntolerance = (intoleranceId) => {
    const existing = regionalFoodPreferences.intolerances || []
    const nextIntolerances = existing.includes(intoleranceId)
      ? existing.filter((id) => id !== intoleranceId)
      : [...existing, intoleranceId]
    applyNewPreferences({
      ...regionalFoodPreferences,
      intolerances: nextIntolerances,
    })
  }

  const handleToggleCustomCuisine = (cuisineId) => {
    const existing = regionalFoodPreferences.customCuisines || []
    const nextCuisines = existing.includes(cuisineId)
      ? existing.filter((id) => id !== cuisineId)
      : [...existing, cuisineId]
    applyNewPreferences({
      ...regionalFoodPreferences,
      customCuisines: nextCuisines,
    })
  }

  const handleUpdateProfileInputs = (patch) => {
    updateGlobalProfile(patch)
    if (patch.countryCode) {
      const nextPlan = generateWeeklyPlan(GLOBAL_MEALS, regionalFoodPreferences, {
        ...countryContext,
        countryCode: patch.countryCode,
      })
      setWeeklyPlan(nextPlan)
      setGroceryItems((prev) =>
        mergeGroceryWithCustomAndChecks(
          nextPlan,
          prev,
          getActiveSlotIds(regionalFoodPreferences),
        ),
      )
    }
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
      GLOBAL_MEALS,
      regionalFoodPreferences,
      countryContext,
    )
  }, [swapContext, regionalFoodPreferences, countryContext])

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
    setGroceryItems((prev) =>
      mergeGroceryWithCustomAndChecks(
        nextPlan,
        prev,
        getActiveSlotIds(regionalFoodPreferences),
      ),
    )
    setSwapContext(null)
  }

  const handleRegenerateDay = (dayName) => {
    const refreshedDay = regenerateDayPlan(
      GLOBAL_MEALS,
      regionalFoodPreferences,
      weeklyPlan,
      dayName,
      countryContext,
    )
    const nextPlan = {
      ...weeklyPlan,
      [dayName]: refreshedDay,
    }
    setWeeklyPlan(nextPlan)
    setGroceryItems((prev) =>
      mergeGroceryWithCustomAndChecks(
        nextPlan,
        prev,
        getActiveSlotIds(regionalFoodPreferences),
      ),
    )
  }

  const handleCopyMealToDay = (meal, targetDay, slotId) => {
    const nextPlan = copyMealToDay(weeklyPlan, meal, targetDay, slotId)
    setWeeklyPlan(nextPlan)
    setGroceryItems((prev) =>
      mergeGroceryWithCustomAndChecks(
        nextPlan,
        prev,
        getActiveSlotIds(regionalFoodPreferences),
      ),
    )
  }

  const handleToggleCompleted = (day, slotId) => {
    const key = `${day}__${slotId}`
    setCompletedSlots((prev) => ({ ...prev, [key]: !prev[key] }))
    const meal = weeklyPlan?.[day]?.[slotId]
    if (meal) {
      const now = new Date()
      const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      toggleCompletedMealLog({ dateKey, slotId, meal })
    }
  }

  const handleAddMealToGrocery = (meal) => {
    if (!meal) return
    setGroceryItems((prev) => addMealIngredientsToGroceryList(prev, meal))
    setRecentlyAddedMeals((prev) => ({ ...prev, [meal.id]: true }))
  }

  const handleResetAll = () => {
    resetGlobalProfile()
    const freshPlan = generateWeeklyPlan(GLOBAL_MEALS, DEFAULT_DIET_PREFERENCES, null)
    setWeeklyPlan(freshPlan)
    setGroceryItems(
      generateGroceryList(freshPlan, getActiveSlotIds(DEFAULT_DIET_PREFERENCES)),
    )
    setCompletedSlots({})
    setRecentlyAddedMeals({})
    setCustomMealPrices({})
    setActiveDay(DAYS_OF_WEEK[0])
  }

  const activeSlotIds = getActiveSlotIds(regionalFoodPreferences)
  const weeklySummary = calculateWeeklyNutritionSummary(weeklyPlan, {
    activeSlotIds,
    customMealPrices,
  })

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
              <span className="hidden sm:inline">{t('common:nav.backToHome')}</span>
              <span className="sm:hidden">{t('common:nav.home')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector darkSurface />

            <Link
              to="/information-centre"
              className="nc-focus-ring-dark hidden xl:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{t('common:nav.infoCentre')}</span>
            </Link>

            <Link
              to="/body-signals"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{t('common:nav.bodySignals')}</span>
            </Link>

            <Link
              to="/label-lens"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>{t('common:nav.labelLens')}</span>
            </Link>

            <Link
              to="/fitness"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <Dumbbell className="h-3.5 w-3.5" />
              <span>{t('common:nav.fitness')}</span>
            </Link>

            <Link
              to="/dashboard"
              className="nc-focus-ring-dark hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-clinical-white/18 bg-dark-surface/75 px-3 py-2 text-xs font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{t('common:nav.dashboard')}</span>
            </Link>

            <Link
              to="/journey"
              className="nc-focus-ring-dark hidden md:inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-semibold text-forest-night hover:bg-clinical-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('common:nav.journey')}</span>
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
            <Link to="/fitness" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              {t('common:nav.fitness')}
            </Link>
            <Link to="/dashboard" onClick={() => setMobileNavOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-clinical-white hover:bg-forest-night">
              {t('common:nav.dashboard')}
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
                {t('diet:eyebrow')}
              </p>
              <h1 className="mt-3 font-display text-[2.35rem] leading-[1.08] font-semibold tracking-[-0.025em] text-clinical-white sm:text-[3.3rem]">
                {t('diet:titlePrefix')}{' '}
                <span className="italic font-medium text-lime">
                  {t('diet:titleHighlight')}
                </span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-clinical-white/78 sm:text-lg">
                {t('diet:subtitle')}
              </p>
            </div>
            <EnglishFallbackNotice darkSurface />

            <NutritionProfile
              profileInputs={globalUserProfile}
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
            preferences={regionalFoodPreferences}
            rememberOnDevice={rememberOnDevice}
            onToggleRemember={setRememberOnDevice}
            onChangePref={handleChangePref}
            onToggleRestriction={handleToggleRestriction}
            onToggleIntolerance={handleToggleIntolerance}
            onToggleCustomCuisine={handleToggleCustomCuisine}
            onResetAll={handleResetAll}
          />

          <DailyMealPlan
            activeDay={activeDay}
            dayMeals={weeklyPlan[activeDay]}
            preferences={regionalFoodPreferences}
            energyProfile={energyProfile}
            canShowTarget={profileValidation.canCalculate}
            completedSlots={completedSlots}
            recentlyAddedMeals={recentlyAddedMeals}
            customMealPrices={customMealPrices}
            onSwapMeal={handleOpenSwapModal}
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
            onToggleCompleted={handleToggleCompleted}
            onAddToGrocery={handleAddMealToGrocery}
          />

          <NutritionSummary
            activeDay={activeDay}
            dayMeals={weeklyPlan[activeDay]}
            preferences={regionalFoodPreferences}
            energyProfile={energyProfile}
            canShowTarget={profileValidation.canCalculate}
          />

          <WeeklyMealPlanner
            weeklyPlan={weeklyPlan}
            activeDay={activeDay}
            preferences={regionalFoodPreferences}
            customMealPrices={customMealPrices}
            onSelectDay={setActiveDay}
            onSwapMeal={handleOpenSwapModal}
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
            onRegenerateDay={handleRegenerateDay}
            onCopyMealToDay={handleCopyMealToDay}
          />

          <BudgetSelector
            preferences={regionalFoodPreferences}
            dayMeals={weeklyPlan[activeDay]}
            customMealPrices={customMealPrices}
            onChangeBudget={(tier) => handleChangePref('budget', tier)}
            onChangeCustomMealPrice={(mealId, value) =>
              setCustomMealPrices((prev) => ({ ...prev, [mealId]: value }))
            }
            onResetCustomPrices={() => setCustomMealPrices({})}
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
          />

          <GlobalCuisineExplorer
            preferences={regionalFoodPreferences}
            onSelectCuisineForPlan={(cuisineId) =>
              handleChangePref('mealPreference', cuisineId)
            }
            onOpenRecipe={(meal) => setRecipeMeal(meal)}
          />

          <GroceryChecklist
            items={groceryItems}
            weeklySummary={weeklySummary}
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
              setGroceryItems(generateGroceryList(weeklyPlan, activeSlotIds))
            }
          />

          {/* Health Safety & Nutrition Source Disclaimer */}
          <footer className="rounded-3xl border border-forest-night/14 bg-sage-mist/70 p-5 sm:p-6 flex items-start gap-3 text-xs leading-relaxed text-forest-night/80">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
            <div className="space-y-1">
              <p className="font-semibold text-forest-night">
                Global Nutrition Estimates &amp; Health Safety Notice
              </p>
              <p>
                Meal nutrition figures are calculated estimates derived from USDA FoodData Central and ICMR-NIN Indian Food Composition Tables; real values vary with serving sizes, local ingredients, and cooking methods. Illustrative costs are never converted via invented exchange rates. This meal planner is educational and not a substitute for individualized dietetic care—especially during pregnancy, breastfeeding, eating disorders, adolescence (under 18), underweight BMI, or medical conditions.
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
        customLocalPrice={recipeMeal ? customMealPrices[recipeMeal.id] : undefined}
        onClose={() => setRecipeMeal(null)}
      />
    </div>
  )
}
