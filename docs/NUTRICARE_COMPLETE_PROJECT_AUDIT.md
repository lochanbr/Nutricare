# NUTRICARE — COMPLETE PROJECT ARCHITECTURE AND DOCUMENTATION AUDIT

**Audit Date:** 2026-12-11  
**Audit Scope:** Full-repository read-only inspection (Frontend, Backend, Data, Security, Testing, Deployment, Roadmap)  
**Repository Root:** `Nutricare/`

---

## 1. Executive Audit Overview

NutriCare is a global, multilingual health, nutrition, and fitness web application engineered as a decoupled **React 19 + Vite 8** Single-Page Application (`frontend/`) paired with a **stateless FastAPI** backend (`backend/`) integrating the **Google Gemini SDK (`google-genai`)**. Multi-service deployment routing is configured at the root via `vercel.json`.

### Key Verified Highlights
- **Frontend:** 17 routed pages/views across Home, Global Health Journey (`/journey`), Smart Diet Planner (`/diet-planner/*`), Fitness & Personal Gym Trainer (`/fitness/*`), Body Signals (`/body-signals`), Information Centre (`/information-centre`), and Progress Dashboard (`/dashboard`), localized across **6 languages** (`en`, `kn`, `hi`, `ta`, `te`, `ml`).
- **Nutrition Data & Diet Planning:** `2,000` locally bundled, normalized USDA FoodData Central foods (`1,595` SR Legacy + `405` Foundation) lazy-loaded and cached in IndexedDB; `171` unified recipes (`43` curated legacy + `72` authored + `56` global expansion) mapped across `196` countries (`59` explicit + `137` UN M49 sub-regional profiles, `0` neutral fallbacks) using a deterministic Constraint Satisfaction / scoring planner (`nutricare-csp-1.1.0`).
- **Fitness & Exercise Engine:** Multi-source exercise repository combining `30` local exercises, curated warm-ups/cool-downs, live `wger` API v2 integration (with `wgerSnapshot.json` offline fallback), and `fedbSnapshot.json` (`free-exercise-db`), paired with a 4-tier visual resolver (Three.js `.glb` 3D viewer, verified photos, interactive muscle body map, text fallback).
- **Backend & AI Status:** FastAPI core (`GET /api/health`) and general Gemini endpoints (`POST /api/ai/generate`, `POST /api/ai/structured`) are implemented, tested, and verified. Feature-specific Diet AI (Stages **6B–6H**) and Database persistence (**Stage 7**) are intentionally deferred and **not yet implemented**.
- **Removed Feature Note:** **Label Lens** (`/label-lens`) was removed from routes, navigation, and components per earlier product decision (`Select-String` finds zero active references in `frontend/src/`). Nutrition label reading is currently covered solely as an educational article in Information Centre (`reading-food-labels-calmly`).

---

## 2. Complete Repository Structure

### 2.1 Root Directory Layout

| Path | Responsibility | Status |
|---|---|---|
| `frontend/` | React 19 + Vite 8 + Tailwind CSS v4 frontend application | Active |
| `backend/` | FastAPI + Pydantic Settings + Google Gemini SDK stateless API service | Active |
| `vercel.json` | Vercel multi-service config routing `/api/(.*)` $\to$ `backend` and `/(.*)` $\to$ `frontend` | Active |
| `.gitignore` | Ignores `.env`, `.env.*`, `.venv/`, `__pycache__/`, `node_modules/`, `dist/`, build artifacts while preserving `*.env.example` | Active |
| `.venv/` | Python $\ge 3.11$ virtual environment for backend runtime & `pytest` | Local dev env |
| `package.json`, `package-lock.json`, `node_modules/` | Root workspace package lock (`lucide-react` / tooling) | Active |
| `docs/NUTRICARE_COMPLETE_PROJECT_AUDIT.md` | This comprehensive architecture & audit report | Audit output |

### 2.2 Frontend Directory Architecture (`frontend/`)

- **Configuration & Tooling:**
  - `frontend/package.json` — Scripts: `dev` (`vite`), `build` (`vite build`), `lint` (`eslint .`), `preview`, `test` (`vitest run`), `snapshot:exercises`, `etl:usda`, `validate:planner`.
  - `frontend/vite.config.js` — Vite configuration with `@tailwindcss/vite`, `@vitejs/plugin-react`, React dedupe/aliases, and dev proxy `/api` $\to$ `BACKEND_API_TARGET || 'http://127.0.0.1:8000'`.
  - `frontend/.env.example` — Documents non-secret public `VITE_API_BASE_URL=/api` and optional `BACKEND_API_TARGET`.
  - `frontend/index.html` — Mounts `#root`, loads Google Fonts (`Fraunces`, `Manrope`, `DM Mono`, plus `Noto Sans` Devanagari, Kannada, Malayalam, Tamil, Telugu).
  - `frontend/scripts/validatePlannerData.mjs` — Strict CLI data integrity gate (`--strict`) verifying 171 recipes, 110 USDA catalog links, image MD5s, and 196-country mappings.
  - `frontend/docs/stage-6a2-baseline.md` — Recorded Phase 0 read-only baseline metrics for Stage 6A.2.

- **Entry & Routing (`frontend/src/`):**
  - `main.jsx` — Initializes i18next (`./i18n`), styles (`./index.css`), and mounts `<App />`.
  - `App.jsx` — Wraps app in `<MotionConfig reducedMotion="user">`, `<GlobalUserProvider>`, `<HealthJourneyProvider>`, and `<BrowserRouter>`, defining all eager and lazy-loaded (`React.lazy` + `Suspense`) routes.

- **Context & State Stores (`frontend/src/context/`, `frontend/src/hooks/`):**
  - `GlobalUserContext.jsx` & `globalUserStore.js` — Opt-in shared user profile (`age`, `countryCode`, `stateRegion`, `heightCm`, `weightKg`, `activityLevel`, `goal`, `measurementSystem`), derived `energyProfile`, `dietPreferences`, `fitnessPreferences`, `workoutHistory`, and `dashboardTracking` persisted under `localStorage` keys (`nutricare_global_profile_v1`, `nutricare_fitness_progress_v1`, `nutricare_dashboard_tracking_v1`).
  - `HealthJourneyContext.jsx` & `healthJourneyStore.js` — Step-by-step `/journey` wizard state synced with `GlobalUserContext`.
  - `SmartPlannerContext.jsx` & `smartPlannerStore.js` — Active context for the redesigned Smart Weekly Nutrition Planner (`/diet-planner/*`), managing 7-day plan generation, day/slot locks, completed meals, replacement modal state, grocery checklist, and `planPersistence.js` storage.
  - `FitnessContext.jsx` — Active context for `/fitness/*`, orchestrating `exerciseRepository.js`, `workoutGenerator.js`, `safetyEngine.js`, and session timers/logs.
  - Hooks: `useGlobalUser.js`, `useHealthJourney.js`, `useSmartPlanner.js`, `useScrollState.js`, `useReducedMotionPreference.js`.

- **Active vs. Superseded / Legacy Frontend Modules:**
  - **Active Page Components (`src/pages/`):** `HomePage.jsx`, `JourneyPage.jsx`, `BodySignalsPage.jsx`, `InformationCentrePage.jsx`, `DashboardPage.jsx`, `DietPlannerPage.jsx`, and `fitness/{FitnessHomePage, PersonalTrainerPage, WeeklyPlanPage, ExerciseLibraryPage, ExerciseDetailPage, WorkoutSessionPage, FitnessProgressPage, SourcesLicencesPage}.jsx`.
  - **Active Feature UI (`src/components/`):**
    - `navigation/`: `Navbar.jsx`, `ToolsDropdown.jsx`, `LanguageSelector.jsx`, `MobileMenu.jsx`
    - `common/`: `Button.jsx`, `CountrySelector.jsx`, `EnglishFallbackNotice.jsx`, `GlobalContextStrip.jsx`, `GoalChip.jsx`, `Logo.jsx`, `PlateAnnotation.jsx`
    - `journey/`: `AboutYouStep.jsx`, `LifestyleStep.jsx`, `GoalsStep.jsx`, `EnergyResultsStep.jsx`, `JourneyHeader.jsx`, `JourneyProgress.jsx`, `JourneyNavigation.jsx`
    - `diet-planner/redesign/`: `PlannerRouteShell.jsx`, `PlannerErrorBoundary.jsx`, `MealPhoto.jsx`, `MealSlotCard.jsx`, `PlannerRecipeSheet.jsx`, `MealReplacementSheet.jsx`, `PlannerSettingsDrawer.jsx`, and `tabs/{OverviewTab, WeeklyPlanTab, RecipeExplorerTab, GroceryPlannerTab, ExplorerTabWrapper}.jsx`
    - `diet-planner/food-explorer/`: `FoodExplorerSection.jsx`, `NutritionDetailDrawer.jsx`, `FoodComparisonPanel.jsx`, `foodCategoryVisuals.js`
    - `body-signals/`, `info-centre/`, `fitness/`, `dashboard/`, `animations/`
  - **Superseded / Legacy UI (`src/components/`, `src/sections/`):**
    - `components/diet-planner/{BudgetSelector, DailyMealPlan, DietaryPreferenceSelector, GlobalCuisineExplorer, GroceryChecklist, MealCard, MealSwapModal, NutritionProfile, NutritionSummary, RecipeDetail, WeeklyMealPlanner}.jsx` — Pre-redesign Diet Planner components superseded by `components/diet-planner/redesign/*` (only `usdaDietIntegration.js` references an earlier integration contract).
    - `sections/EnergyRing/` and `sections/Journey/JourneyPreviewSection.jsx` — Homepage embedded sections superseded when Journey moved to dedicated `/journey` and Homepage was streamlined to `Navbar` + `HeroSection` (`HomePage.jsx`).

- **Static Assets & Media (`frontend/src/assets/`):**
  - `assets/hero-thali.jpg`, `assets/hero.png`, `assets/fitness/*.jpg` (5 local fitness photos), `assets/models/RiggedFigure.glb` (3D anatomical figure for Fitness `Exercise3DViewer.jsx`), `assets/meals/*.jpg` (26 visually audited Wikimedia Commons food photos after deleting 2 byte-identical MD5 duplicates `fish-curry.jpg` and `omelette.jpg`).

### 2.3 Backend Directory Architecture (`backend/`)

- `backend/pyproject.toml` — Python $\ge 3.11$ package metadata (`fastapi>=0.115.0,<1.0.0`, `uvicorn[standard]`, `google-genai>=1.0.0,<2.0.0`, `pydantic-settings>=2.6.0,<3.0.0`, `httpx>=0.27.0,<1.0.0`, dev: `pytest`, `pytest-asyncio`).
- `backend/.env.example` / `backend/.env` — Holds `GEMINI_API_KEY`, `GEMINI_DEFAULT_MODEL`, `GEMINI_TIMEOUT_SECONDS`, `CORS_ORIGINS`, `APP_ENV`, `LOG_LEVEL`.
- `backend/app/main.py` — `create_app()` factory, `lifespan()` context manager, `CORSMiddleware`, HTTP request-ID + latency logging middleware, exception handler registration, router mounting (`health_router`, `ai_router`).
- `backend/app/core/config.py` — `Settings(BaseSettings)` + `@lru_cache get_settings()`; parses `CORS_ORIGINS` strictly (rejecting `*`), wraps `GEMINI_API_KEY` in `SecretStr`.
- `backend/app/core/logging.py` — `configure_logging()`, `RequestContextFilter`, `redact_sensitive_text()` scrubbing Google API key patterns (`AIza...`), bearer tokens, and `api_key=` values.
- `backend/app/core/exceptions.py` — `ErrorResponse`, `AppError`, `ConfigurationError`, `ExternalServiceError`, `register_exception_handlers()` guaranteeing sanitized JSON error envelopes without stack traces.
- `backend/app/api/deps.py` — `get_gemini_service()` FastAPI dependency reading `request.app.state.gemini_service`.
- `backend/app/api/routes/health.py` — `GET /api/health` liveness endpoint.
- `backend/app/api/routes/ai.py` — `POST /api/ai/generate` and `POST /api/ai/structured`.
- `backend/app/schemas/health.py` & `backend/app/schemas/ai.py` — Strictly bounded Pydantic v2 schemas (`extra="forbid"`, prompt length `1–2000`, `max_output_tokens` `64–1024`).
- `backend/app/services/gemini_service.py` — `GeminiService` singleton async wrapper over `genai.Client`, managing initialization, timeout (`asyncio.wait_for`), SDK error mapping, and `aclose()` shutdown.
- `backend/tests/` — `conftest.py`, `test_config.py`, `test_health.py`, `test_middleware_and_errors.py`, `test_gemini_and_ai_routes.py`.

---

## 3. Frontend Architecture & Routing

### 3.1 Boot & Navigation Flow
1. `frontend/index.html` loads font stylesheets and executes `src/main.jsx`.
2. `src/main.jsx` initializes `i18next` (`src/i18n/index.js`) synchronously with bundled JSON translation namespaces (`common`, `home`, `journey`, `diet`, `health`, `fitness`, `dashboard`) across 6 languages.
3. `src/App.jsx` mounts `<GlobalUserProvider>`, `<HealthJourneyProvider>`, and `<BrowserRouter>`.
4. Heavy sub-applications (`/diet-planner/*` and `/fitness/*`) use `React.lazy()` code splitting so the initial homepage bundle does not ship the `1,605.89 kB` (`160.82 kB` gzip) `usdaCuratedFoods.json` dataset or Three.js 3D viewer (`646.82 kB`).
5. Unknown routes fall back via `<Route path="*" element={<Navigate to="/" replace />} />`.

### 3.2 Complete Route Table

| Route | Page / Shell Component | Main Child Components | Purpose |
|---|---|---|---|
| `/` | `HomePage` | `Navbar`, `HeroSection`, `AnnotatedPlate` | Editorial landing page introducing NutriCare and linking to core tools |
| `/journey` | `JourneyPage` | `JourneyHeader`, `JourneyProgress`, `AboutYouStep`, `LifestyleStep`, `GoalsStep`, `EnergyResultsStep` | 4-step personal calibration (identity, country, measurements, BMR/TDEE/macros) |
| `/diet-planner` | `DietPlannerPage` (`PlannerRouteShell`) | `OverviewTab`, `PlannerSettingsDrawer`, `PlannerErrorBoundary` | Smart Diet Planner overview, daily macro summary, settings, and quick actions |
| `/diet-planner/week` | `DietPlannerPage` | `WeeklyPlanTab`, `MealSlotCard`, `PlannerRecipeSheet`, `MealReplacementSheet` | 7-day × 4-slot deterministic meal plan viewer, locks, completion sync, swaps |
| `/diet-planner/recipes` | `DietPlannerPage` | `RecipeExplorerTab`, `MealPhoto`, `PlannerRecipeSheet` | Filterable/searchable 171-recipe explorer with Show More pagination & full recipe modal |
| `/diet-planner/grocery` | `DietPlannerPage` | `GroceryPlannerTab` | Consolidated 7-day shopping list grouped by category with unit conversion & checkoffs |
| `/diet-planner/explorer` | `DietPlannerPage` | `ExplorerTabWrapper`, `FoodExplorerSection`, `NutritionDetailDrawer`, `FoodComparisonPanel` | Search/inspect/compare all 2,000 USDA foods with 13 canonical nutrients & custom grams |
| `/fitness` | `FitnessRouteShell` | `FitnessHomePage`, `FitnessLayout` | Personalized fitness landing dashboard and quick start |
| `/fitness/trainer` | `FitnessRouteShell` | `PersonalTrainerPage` | Goal/equipment/level-adapted weekly split & trainer view |
| `/fitness/plan` | `FitnessRouteShell` | `WeeklyPlanPage` | 7-day deterministic workout schedule viewer |
| `/fitness/library` | `FitnessRouteShell` | `ExerciseLibraryPage`, `VisualRenderer` | Searchable multi-source exercise catalog (`local`, `wger`, `fedb`) |
| `/fitness/exercise/:id` | `FitnessRouteShell` | `ExerciseDetailPage`, `Exercise3DViewer`, `MuscleBodyMap` | Individual exercise instructions, 4-tier visuals, safety notes, alternatives |
| `/fitness/session/:workoutId` | `FitnessRouteShell` | `WorkoutSessionPage`, `RestTimer` | Guided live workout session with rest timer, swap/easier controls, and completion log |
| `/fitness/progress` | `FitnessRouteShell` | `FitnessProgressPage` | Recorded workout history & export/reset controls |
| `/fitness/sources` | `FitnessRouteShell` | `SourcesLicencesPage`, `CreditsDisclosure` | Attribution & licensing disclosures (`wger`, `free-exercise-db`, Wikimedia, NutriCare) |
| `/body-signals` | `BodySignalsPage` | `BodyMapIllustration`, `BodyAreaSelectorList`, `NutrientExplorationPanel`, `ExploreByNutrientView`, `NutrientDetailModal` | Interactive educational body-to-nutrient & food source explorer |
| `/information-centre` | `InformationCentrePage` | `InfoCentreHero`, `KnowledgeLibrarySection`, `ArticleDetailModal`, `MythVsFactSection`, `HabitsComparisonSection`, `KnowYourNutrientsSection`, `CommonConditionsSection` | Searchable health articles, Myth vs Fact quiz, Habits comparison, nutrient & condition guides |
| `/dashboard` | `DashboardPage` | `DashboardNavigation`, `TodayOverview`, `WeeklyOverview`, `LongTermProgress`, `ProgressReportGenerator` | Daily/weekly/long-term analytics for completed meals, water, sleep, weight, workouts, plus PDF export |

---

## 4. Detailed Feature Audit

### Feature 1: Homepage (`/`)
- **Implementation:** `frontend/src/pages/HomePage.jsx`, `frontend/src/sections/Hero/HeroSection.jsx`, `frontend/src/sections/Hero/AnnotatedPlate.jsx`, `frontend/src/components/navigation/Navbar.jsx`.
- **Experience:** Uses a streamlined warm-paper editorial hero pairing `Fraunces` display typography with `hero-thali.jpg` (`AnnotatedPlate` interactive nutrient callouts) and primary CTAs navigating to `/journey` and `/diet-planner`. Embedded Energy Ring and Journey sections were moved off the homepage to keep initial load light and focused.

### Feature 2: Global Health Journey (`/journey`)
- **Implementation:** `JourneyPage.jsx`, `HealthJourneyContext.jsx`, `GlobalUserContext.jsx`, `src/utils/calorieCalculations.js`, `src/utils/healthValidation.js`, `src/utils/unitConversions.js`, `src/components/common/CountrySelector.jsx`.
- **Collected Profile Fields:** `name`, `age`, `countryCode` (required, searchable across 196 countries in `WORLD_COUNTRIES`, **never IP-guessed**), optional `stateRegion`, `height` (`cm` or `ft/in`), `weight` (`kg` or `lbs`), `activityLevel`, `goal` (`lose`, `maintain`, `gain`), `formulaRef` (`female`, `male`, `average`), and `measurementSystem` (`metric` / `imperial`).
- **Formulas (`calorieCalculations.js`):**
  - **Mifflin-St Jeor BMR:**
    - Female formula: `10 * weightKg + 6.25 * heightCm - 5 * age - 161`
    - Male formula: `10 * weightKg + 6.25 * heightCm - 5 * age + 5`
    - Average reference: `(femaleBmr + maleBmr) / 2`
  - **TDEE:** `BMR * activityMultiplier` (`sedentary: 1.2`, `lightly_active: 1.375`, `moderately_active: 1.55`, `very_active: 1.725`, `extra_active: 1.9`).
  - **Goal Calorie Ranges (`GOAL_ADJUSTMENTS`):** `lose` (`-500` to `-300` kcal, midpoint `-400`, clamped to `CONSERVATIVE_FLOOR_KCAL = 1200`), `maintain` (`-100` to `+100`), `gain` (`+200` to `+300`, midpoint `+250`).
  - **Default Macro Split (`DEFAULT_MACRO_RATIOS`):** `25%` protein (`4 kcal/g`), `45%` carbs (`4 kcal/g`), `30%` fats (`9 kcal/g`).
- **Safety & Validation (`healthValidation.js`):** Adult calculation restricted to ages `18–120` (users `< 18` see under-18 notice and deficit is blocked); bounds `heightCm` (`100–250`), `weightKg` (`25–300`); flags underweight BMI (`< 18.5`) to discourage weight-loss deficits.

### Feature 3: Label Lens (Removed / Not Implemented)
- **Current Status:** **Removed from the application.** No `/label-lens` route, OCR pipeline, barcode scanner, or sample packaged-label parser exists in `frontend/src/` or `backend/`.
- **Available Alternative:** `frontend/src/data/infoCentreData.js` includes the educational article `"How to Read Serving Sizes and Added Sugars on Packaged Foods"` (`id: 'reading-food-labels-calmly'`).

### Feature 4: Body Signals (`/body-signals`)
- **Implementation:** `BodySignalsPage.jsx`, `BodyMapIllustration.jsx`, `BodyAreaSelectorList.jsx`, `NutrientExplorationPanel.jsx`, `ExploreByNutrientView.jsx`, `NutrientDetailModal.jsx`, `data/bodySignalsData.js`.
- **Capabilities:** Interactive front-facing SVG silhouette with **10 selectable body areas** (`BODY_AREAS`) and **10 core nutrients** (`NUTRIENTS`: Iron, Vitamin B12, Vitamin D, Calcium, Vitamin C, Vitamin A, Zinc, Protein, Folate, Omega-3), accessible list selector, dietary filters (`vegetarian`, `vegan`, `budget`, `indian`, `easy`), food pairings, and non-diagnostic educational disclaimers explaining nonspecific signs and when to consult a clinician.
- **Limitation:** Food source recommendations in `bodySignalsData.js` remain primarily India-oriented pantry staples and are not dynamically localized per `countryCode`.

### Feature 5: Information Centre (`/information-centre`)
- **Implementation:** `InformationCentrePage.jsx`, `utils/infoCentreSearch.js`, `data/infoCentreData.js`, and 7 `components/info-centre/*` components.
- **Content Counts:** **8** knowledge categories, **16** educational articles (with reading time, key points, practical recommendations, ICMR-NIN / WHO references, and last reviewed date), **8** interactive `Myth vs Fact` cards, **6** `Good Habits vs Bad Habits` visual comparisons, nutrient cards, and common-condition educational overviews.

### Feature 6: Smart Diet Planner (`/diet-planner/*`)
The Smart Weekly Nutrition Planner is NutriCare's most extensive deterministic nutrition subsystem:

1. **Catalogue & Data Sources:**
   - **171 unified auto-plan-eligible recipes** aggregated in `services/planner/recipeRepository.js`:
     - `43` curated legacy meals (`curatedMealsAdapter.js` wrapping `indianMeals.js` and `globalMeals.js`; `reviewStatus: 'curated-original'`).
     - `72` authored recipes (`data/planner/authoredRecipes.js`).
     - `56` global expansion recipes (`data/planner/globalExpansionRecipes.js`: `16` African, `10` Middle Eastern, `10` European, `11` East/SE Asian, `4` Latin American, `3` Mediterranean, `2` American).
   - **Cuisine Distribution (`171` total):** `indian` `51` (`29.8%`, reduced from `44.3%`), `asian` `27`, `african` `18`, `mediterranean` `18`, `american` `17`, `middle_eastern` `14`, `european` `14`, `latin_american` `12`.
   - **Slot Distribution:** Breakfast `44`, Lunch `45`, Snack `37`, Dinner `51`; every recipe has $\ge 2$ preparation steps (`0` single-step recipes) and positive prep/cook times.
   - **USDA Ingredient Catalog (`ingredientCatalog.js`):** `110` standardized ingredients mapped 1:1 to `fdcId` records in `usdaCuratedFoods.json` (`2,000` foods total). Unambiguous whole-unit counts (`Whole eggs` 50 g FDC `171287`, `Banana` 118 g FDC `173944`, `Lemon` 48 g yield FDC `167747`) convert cleanly in `curatedMealsAdapter.js`; subjective `"slice"`/`"slices"` counts remain unconverted rather than guessed.
   - **Food & Nutrient Explorer (`/diet-planner/explorer`):** Lazy-loads `usdaCuratedFoods.json` (`nutritionDataLoader.js`), caches in IndexedDB (`nutritionCache.js`), supports debounced search (`foodSearchRepository.js`), 13 canonical nutrients with live gram/portion recalculation (`portionCalculator.js`), and up to 3-food side-by-side comparison (`FoodComparisonPanel.jsx`).

2. **Global Country & Cuisine Affinity (`cuisineRegions.js`):**
   - Resolves all **196** `WORLD_COUNTRIES` via 3 layers (`getCountryCuisineAffinity`):
     - Layer 1 (`explicit`): **59** countries with tailored primary/secondary cuisine weights.
     - Layer 2 (`regional`): **137** countries mapped via **22 UN M49 sub-regional profiles** (`UN_M49_REGION_PROFILES`).
     - Layer 3 (`fallback`): `DEFAULT_NEUTRAL_AFFINITY` — hit by **`0` countries**.
   - **101** countries match recipes via explicit `countryCodes`; **196/196 (`100%`)** match recipes via their primary regional cuisine affinity.

3. **Step-by-Step Recommendation & Planning Algorithm (`planningEngine.js`, `nutricare-csp-1.1.0`):**
   - **Step 1 — Safety Target Adaptation (`targetAdapter.js`):** Reads `GlobalUserContext` BMR/TDEE, applies `1200 kcal` floor, caps aggressive deficits, and forces maintenance/growth calories for users `< 18` or with `pregnancy`/`medical_caution` flags.
   - **Step 2 — Hard Filtering BEFORE Scoring (`allergenDerivation.js`):** Evaluates `evaluateRecipeHardEligibility` from actual ingredients + explicit flags (diet tier `balanced`/`vegetarian`/`vegan`/`eggetarian`/`pescatarian`/`non_vegetarian`, allergens such as peanut, tree nut, dairy, egg, soy, gluten, sesame, fish, shellfish, intolerances, religious/under-18/caution rules). **No cuisine affinity or preference can override a hard filter.**
   - **Step 3 — Preference Provenance (`GlobalUserContext.jsx`, `planPersistence.js`):** Neutral defaults (`foodPreference: 'balanced'`, `mealPreference: 'mixed'`) adapt cleanly on country switch **only when `source === 'default'`**, preserving explicit `'user'` selections and backward-compatible legacy saved profiles.
   - **Step 4 — Deterministic Seeded CSP Allocation (`DeterministicPlanGenerator.generate`):** Uses Mulberry32 PRNG (`seed`), enforces zero duplicate recipes across the 28-slot week (Monday–Sunday × 4 slots), preserves locked/completed slots, scores eligible candidates via `PLANNER_SCORE_WEIGHTS` (caloric slot fit, protein bonus, explicit cuisine boosts/penalties, `local`/`mixed`/`international` affinity weights, `nonLocalWeeklySoftCap: 2`, consecutive-day cuisine/method spacing, same-day rice/egg limits, soft prep-time cap), runs progressive constraint relaxation only for soft rules if pools tighten, executes `fitDayPortions` portion scaling (`0.7x–1.5x`) plus scored calorie-repair swaps to land within $\pm 5\%$ / $\pm 10\%$ daily calorie targets.
   - **Step 5 — Replacement & Grocery Consolidation (`replacementEngine.js`, `groceryConsolidator.js`):** Ranked swap suggestions enforce hard eligibility and exclude current week items; Grocery Planner aggregates gram/ml ingredient totals across active plan days (with metric/imperial conversion and persisted checklist state).

4. **Nutrition Provenance & Missing Data Policy:**
   - Every recipe carries explicit `nutritionProvenance`: `usda-derived` (`22`), `other-sourced` (`24`), `estimated` (`19`), `incomplete` (`106`), plus `nutritionCitation`.
   - `127/171` recipes (`74.3%`) have all 13 canonical nutrients as measured numbers; the `43` legacy curated recipes retain `null` for 8 micronutrients (`saturatedFatG` through `folateUg`) and `1` authored recipe has `vitaminDUg: null`. Missing values render as `"Not available"` in `PlannerRecipeSheet.jsx` and are **never coerced to `0`**.

5. **Food Images & Fallback System (`imageManifest.js`, `imageResolver.js`, `MealPhoto.jsx`):**
   - `21` recipes have 1:1 visually verified local Wikimedia Commons photos (with stored licence and pixel dimensions in `ACCURATE_IMAGE_AUDIT`).
   - `6` visually mismatched or non-recipe assets (`avocado_toast`, `bean_avocado_bowl`, `japanese_miso_tofu`, `hummus_pita`, `yogurt_fruit`, `balanced_thali`) and `2` MD5 duplicates (`fish-curry.jpg`, `omelette.jpg`) were removed/excluded; `jollof_bowl` was remapped to chicken `nc-exp-af-jollof-chicken-peas`.
   - `150` recipes without verified photos render clean category-aware SVG/icon `"Illustrative"` placeholders (`MealPhoto.jsx` resets `failedSrc` when `recipe.id`/`src` changes and switches cleanly on `onError`).

### Feature 7: Fitness Planner & Personal Gym Trainer (`/fitness/*`)
- **Implementation:** `FitnessContext.jsx`, `services/fitness/{exerciseRepository, wgerApi, fedbLoader, exerciseNormaliser, fitnessCache}.js`, `utils/fitness/{workoutGenerator, safetyEngine, visualResolver, poseAnimations, poseRetargeter, fitnessStorage, htmlSanitizer}.js`, `pages/fitness/*`, `components/fitness/*`.
- **Exercise Catalogue:** Merges `30` local exercises (`exercisesData.js`), curated warm-ups/cool-downs (`curatedWarmupCooldown.js`), `wger` API v2 (`wgerApi.js` with `wgerSnapshot.json` offline fallback), and `fedbSnapshot.json` (`free-exercise-db`) — `412` total catalog records reported in test output (`VISUAL_TIER_AUDIT`).
- **Planning & Safety:** `safetyEngine.js` gates injuries, pregnancy/postpartum, older adults ($\ge 65$), returning-inactive, and `< 18` profiles **before** deterministic split/duration generation in `workoutGenerator.js` (respecting `no_equipment`, `dumbbells`, `resistance_bands`, `barbell`, `full_gym`).
- **4-Tier Visual System (`visualResolver.js`):** Tier 1 articulated Three.js `.glb` 3D animations (`Exercise3DViewer.jsx` + `RiggedFigure.glb`), Tier 2 verified `wger`/`local` photos (`htmlSanitizer.js` sanitizes external HTML), Tier 3 SVG `MuscleBodyMap.jsx`, Tier 4 honest `"No verified demonstration available yet"` fallback.
- **Session Tracking:** Live `WorkoutSessionPage.jsx` with `RestTimer.jsx`, swap/easier alternatives, refresh-safe state (`fitnessStorage.js`), and history logging to `GlobalUserContext`.

### Feature 8: Multi-Language Support
- **Implementation:** `frontend/src/i18n/index.js`, `localeFormatting.js`, `contentTranslator.js`, `data/translations.js`, `data/planner/recipeTranslations.js`, and 42 JSON files under `src/i18n/locales/{en,kn,hi,ta,te,ml}/{common,home,journey,diet,health,fitness,dashboard}.json`.
- **Supported Languages:** English (`en`, default), Kannada (`kn`), Hindi (`hi`), Tamil (`ta`), Telugu (`te`), Malayalam (`ml`), switched dynamically via `LanguageSelector.jsx` (`localStorage` key `nutricare_language_v1`).
- **Coverage & Fallback:** UI chrome strings are localized across all 6 languages; dynamic/editorial content and recipes fall back cleanly to English with an explicit `<EnglishFallbackNotice />` (`"Shown in English"`). Currently **`10/171` (`5.8%`)** recipes have native non-English names/descriptions and **`1/171` (`0.6%`)** (`idli-sambar`) has translated steps across `kn/hi/ta/te/ml`.

### Feature 9: Progress Dashboard (`/dashboard`)
- **Implementation:** `DashboardPage.jsx`, `utils/dashboardAnalytics.js`, `utils/progressReportPdf.js`, `components/dashboard/*`.
- **Tabs & Trackers:** `Today` (consumed calories from **explicitly logged/completed** meals only, macros, customizable water tracker, sleep tracker, daily workout status), `Week` (`WeeklyCalorieChart`, `SleepTrendChart`, `WorkoutHistory`, rule-based `WeeklyInsights`), and `Progress` (`WeightTracker`, `MilestoneSection`, `LongTermProgress`, optional explicit Sample Demo toggle).
- **PDF Export (`progressReportPdf.js`):** Pure client-side `%PDF-1.4` binary generator using HTML5 Canvas-to-JPEG streams so all 6 Unicode scripts (including Indic scripts) render in downloadable reports containing **only real recorded data**.

---

## 5. Backend Architecture (`backend/`)

### 5.1 Core Design
- **Entrypoint & Lifespan (`backend/app/main.py`):** `create_app()` builds the FastAPI instance (disabling `/docs` and `/redoc` when `APP_ENV == "production"`), binds `lifespan()` to initialize one shared `GeminiService` client on startup and close async/sync SDK transports (`await aclose()`) cleanly on shutdown.
- **Middleware (`backend/app/main.py`):**
  1. `CORSMiddleware` configured strictly from `Settings.cors_origins` (rejects `"*"` wildcard; exposes `X-Request-ID`).
  2. `request_context_middleware` assigns/validates safe `X-Request-ID`, sets `request_id_ctx` `ContextVar`, logs `method`, `path`, `status`, and `duration_ms` without logging headers or bodies, and attaches `X-Request-ID` to every response.
- **Settings (`backend/app/core/config.py`):** `Settings(BaseSettings)` reads `backend/.env`, wraps `GEMINI_API_KEY` in `SecretStr`, validates `GEMINI_TIMEOUT_SECONDS` (`0 < t <= 300`), `APP_ENV`, and `LOG_LEVEL`. Backend can start cleanly even if `GEMINI_API_KEY` is unset (returns `503 CONFIGURATION_ERROR` on AI calls).
- **Error Handling (`backend/app/core/exceptions.py`):** Maps `AppError`, `ConfigurationError`, `ExternalServiceError`, `RequestValidationError`, `StarletteHTTPException`, and unhandled `Exception` to a uniform `ErrorResponse` (`code`, `message`, `retryable`, `request_id`) with zero stack traces leaked.

### 5.2 Implemented API Endpoints

| HTTP Method | Endpoint | Purpose | Request Schema | Response Schema |
|---|---|---|---|---|
| `GET` | `/api/health` | Backend liveness & environment check (no secrets) | None | `HealthResponse` (`status`, `name`, `version`, `environment`) |
| `POST` | `/api/ai/generate` | General server-side Gemini text generation | `TextGenerationRequest` (`prompt` 1–2000 chars, `language`, `system_instruction` $\le 500$, `max_output_tokens` 64–1024) | `TextGenerationResponse` (`text`, `language`, `request_id`) |
| `POST` | `/api/ai/structured` | Schema-constrained JSON generation via Gemini | `StructuredGenerationRequest` (+ `schema_type: "wellness_summary"`) | `StructuredGenerationResponse` (`schema_type`, `language`, `data: StructuredWellnessOutput`, `request_id`) |

**Planned Endpoints NOT Yet Implemented:** Diet-planner-specific AI endpoints (e.g., AI 7-day meal explanation, AI meal replacement rationale, Diet AI structured schemas — Stages **6B–6G**) do **not** exist yet.

---

## 6. Gemini AI Integration

- **SDK & Client Lifecycle (`backend/app/services/gemini_service.py`):** Uses official `google-genai` (`genai.Client` with `types.HttpOptions(timeout=...)`), reusing a single client across requests via `app.state.gemini_service`. Never accepts client-supplied model names or API keys.
- **Configured Environment:** `backend/.env` sets `GEMINI_API_KEY`, `GEMINI_DEFAULT_MODEL`, `GEMINI_TIMEOUT_SECONDS`, `APP_ENV`, and `LOG_LEVEL` (secret values intentionally not inspected/exposed; earlier Stage 4 live smoke verification documented `gemini-3.5-flash-lite`).
- **Async, Structured Output & Limits:** Calls `client.aio.models.generate_content(...)` wrapped in `asyncio.wait_for(..., timeout=settings.gemini_timeout_seconds)`. Structured requests enforce `response_mime_type="application/json"` and `response_schema=StructuredWellnessOutput`, re-validated via Pydantic `model_validate_json()`. Supports all 6 languages (`en`, `kn`, `hi`, `ta`, `te`, `ml`).
- **Upstream Error Mapping:** Maps `401/403` $\to$ `502 AI_UPSTREAM_AUTH_ERROR`, `429` $\to$ `429 AI_RATE_LIMITED` (`retryable: true`), timeouts $\to$ `504 AI_TIMEOUT`, HTTP/transport failures $\to$ `503 AI_UNAVAILABLE`.
- **Frontend Client (`frontend/src/services/api/nutriCareApiClient.js`):** Provides `checkBackendHealth()`, `generateAiText()`, and `generateStructuredAi()` with `AbortController` timeouts (`8s` health, `35s` AI), typed `NutriCareApiError`, single bounded retry on `GET /api/health` only, **zero auto-retries on `POST /api/ai/*`**, and zero logging of prompts or health data. *Currently no Diet Planner or Fitness UI feature invokes `generateAiText()` / `generateStructuredAi()` yet (reserved for Stages 6E–6G).*

---

## 7. External APIs & Datasets Inventory

| Source / Service | Purpose | Usage Location | Live vs. Local | Key Limitations |
|---|---|---|---|---|
| **USDA FoodData Central** (`usdaCuratedFoods.json`) | Normalized 13-nutrient profiles (`1,595` SR Legacy + `405` Foundation = `2,000` foods) | Food Explorer (`services/nutrition/`) & Diet Planner (`ingredientCatalog.js`) | **Local static JSON** (lazy chunk + IndexedDB cache); remote hook stubbed | Subset of whole foods (not branded packaged database); some nutrients `null` where USDA lacks entries |
| **Google Gemini API** (`google-genai`) | Text & structured wellness summary generation | `backend/app/services/gemini_service.py` | **Live API (backend-only)** via `/api/ai/*` | Rate/quota limits; not yet wired to Diet Planner / Fitness UI |
| **wger API v2** (`https://wger.de/api/v2`) | Public exercise metadata, muscles, equipment, images | `services/fitness/wgerApi.js`, `exerciseRepository.js` | **Live read-only fetch** + `wgerSnapshot.json` offline fallback | Subject to network/CORS; third-party HTML requires sanitization (`htmlSanitizer.js`) |
| **free-exercise-db** (`fedbSnapshot.json`) | Additional exercise descriptions & instructions | `services/fitness/fedbLoader.js` | **Local snapshot JSON** | Offline snapshot; limited media |
| **Wikimedia Commons** | Verified local recipe photographs (`21` active JPGs) | `src/assets/meals/`, `imageManifest.js` | **Bundled local assets** | Covers `21/171` recipes (`12.3%`); `9` priority items queued in `IMAGE_ACQUISITION_BACKLOG` |

---

## 8. Database & Persistence Architecture

- **Database Status:** **No database is implemented** (deferred to **Stage 7**). No user accounts, login/registration, or server-side personal data storage exist.
- **Browser `localStorage`:**
  - `nutricare_global_profile_v1` (`GlobalUserContext`) — Opt-in persistence of profile, `dietPreferences` (with `'default'` vs. `'user'` source tags), `fitnessPreferences`, and `recommendationContext`.
  - `nutricare_fitness_progress_v1` & `fitnessStorage.js` — Workout logs and resumable active workout session state.
  - `nutricare_dashboard_tracking_v1` — Logged meals, water entries, sleep logs, and weight history.
  - `nutricare_smart_planner_v1` (`planPersistence.js`) — Active weekly plan, locks, completed slots, settings, and grocery checkoffs.
  - `nutricare_language_v1` — Selected UI language code.
- **Browser `IndexedDB`:** Used strictly as read-through performance caches (`nutritionCache.js` for the `2,000`-food USDA index; `fitnessCache.js` for `wger` / `fedb` catalog caches).

---

## 9. Security, Privacy & Health Safety

### Verified Safeguards
- **Secret Isolation:** `GEMINI_API_KEY` is stored solely in `.gitignore`-protected `backend/.env`, wrapped in Pydantic `SecretStr`, never exposed in `VITE_*` frontend variables, and scrubbed from Python logs via `redact_sensitive_text()` (`logging.py`).
- **Input & CORS Hardening:** Strict Pydantic `extra="forbid"`, prompt/token caps, explicit `CORS_ORIGINS` allowlist forbidding `"*"`, sanitized `ErrorResponse` envelopes without stack traces, and `X-Request-ID` tracing.
- **XSS Mitigation:** Third-party exercise HTML descriptions pass through `utils/fitness/htmlSanitizer.js`.
- **Health & Dietary Safety Gates:**
  - Under-18 users are blocked from calorie-deficit targets (`targetAdapter.js`, `healthValidation.js`) and advanced workouts (`safetyEngine.js`).
  - `1,200 kcal` floor enforced on weight-loss estimates; pregnancy/medical flags block deficits and gate exercise intensity.
  - `allergenDerivation.js` filters dietary restrictions, allergies, intolerances, and religious rules **before** planner scoring.
  - Non-diagnostic educational disclaimers appear across Energy results, Body Signals, Dashboard PDF exports, and Diet Planner provenance sheets.

### Remaining Security & Clinical Limitations
- **Not Clinically Certified:** Formulas (Mifflin-St Jeor) and recipe/exercise recommendations are educational wellness tools, not medically validated clinical prescriptions.
- **No Auth / Rate-Limiting Middleware on `/api/ai/*`:** Public `/api/ai/generate` and `/api/ai/structured` currently have schema bounds and upstream timeout/error handling, but lack per-user authentication or API rate-limiting middleware (until user accounts/Stage 7).
- **Unencrypted Client Storage:** `localStorage` data resides unencrypted on the user's browser device (mitigated partially by opt-in storage controls and zero server-side PII retention).

---

## 10. Testing & Verification Record

All automated checks below were executed and observed directly during this audit cycle (following completion of Stage 6A.2):

| Suite / Check | Command | Latest Result | Exact Scope & Counts |
|---|---|---|---|
| **Frontend Unit & UI Tests** | `cd frontend; npm test` (`vitest run`) | **PASS** (exit `0`) | **8 files, 55 passed, 0 failed, 0 skipped** (`nutriCareApiClient` 7, `fitnessEngine` 13, `nutritionFoundation` 8, `smartPlannerEngine` 8, `foodExplorer` 3, `wgerAndStorage` 7, `globalStage6a2` 7, `smartPlannerUi` 2) |
| **Backend Tests** | `cd backend; ..\.venv\Scripts\python.exe -m pytest -q` | **PASS** (exit `0`) | **4 files, 30 passed, 0 failed** (1 deprecation warning from `starlette.testclient`/`httpx`), covering config, health, middleware/errors, and mocked Gemini/AI routes |
| **Strict Planner Data Gate** | `cd frontend; node scripts/validatePlannerData.mjs --strict` | **PASS** (exit `0`) | `171` recipes valid, `0` schema/step issues, `21` verified photos + `150` fallbacks, `0` orphans, `0` duplicate MD5s, `196` countries (`0` fallback) |
| **Frontend Linter** | `cd frontend; npm run lint` | **PASS** (exit `0`) | `eslint .` — `0` errors, `0` warnings |
| **Production Build** | `cd frontend; npm run build` | **PASS** (exit `0`) | Built in `1.52s`, `2,944` modules, lazy `usdaCuratedFoods` chunk (`1,605.89 kB` / `160.82 kB` gzip) |
| **Live Chrome Browser Verification (Stage 6A.2)** | Chrome DevTools MCP against `vite` dev server | **NOT VERIFIED** | Blocked by host environment (`Could not find DevToolsActivePort` at `C:\Users\locha\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`); UI behavior covered in `jsdom` tests only |

*(Note: Real live Google Gemini endpoint verification was completed in an earlier stage (`Stage 4`) and is not re-executed here to avoid modifying state or consuming quota; automated backend `pytest` uses mocked client factories.)*

---

## 11. Design & User Experience (`styles/tokens.css`, `index.html`)

NutriCare uses a **Hybrid Experience** design system balancing warm editorial light surfaces with high-contrast dark analytics surfaces:
- **Palette:**
  - Light Surfaces: `--nc-paper` (`#F7F2E8`), `--nc-sage-mist` (`#E4EBDC`), `--nc-clinical-white` (`#FBFDFB`), `--nc-mint` (`#E6F4EC`)
  - Dark Surfaces & Brand Greens: `--nc-leaf` (`#1F5C3F`), `--nc-forest-night` (`#0D2218`), `--nc-night` (`#0A0F0C`), `--nc-dark-surface` (`#121A15`)
  - Accents: `--nc-lime` (`#B7F34A`), `--nc-turmeric` (`#E9A93B`), `--nc-chilli` (`#D65A3A`)
- **Typography:** `Fraunces` (editorial display headings), `Manrope` (UI/body copy), `DM Mono` (calories, macros, badges, numerical telemetry), plus Indic script fallbacks (`Noto Sans Devanagari`, `Noto Sans Kannada`, `Noto Sans Tamil`, `Noto Sans Telugu`, `Noto Sans Malayalam`).
- **Motion & Accessibility:** Driven by `framer-motion` wrapped in `<MotionConfig reducedMotion="user">` (`App.jsx`) and `useReducedMotionPreference.js`, responsive Tailwind breakpoints, and keyboard-accessible controls/drawers.

---

## 12. Current Development Status & Roadmap

| Module / Stage | Implementation Status | Verified Status | Remaining Work |
|---|---|---|---|
| **Homepage & Navigation** | Completed | Tested (`build`/`lint`) | — |
| **Global Health Journey** | Completed | Unit tested | Live browser E2E re-check |
| **Label Lens** | Removed / Not Implemented | Confirmed absent | Not planned unless re-requested |
| **Body Signals** | Completed | Build/lint clean | Globalize Indian-centric food examples |
| **Information Centre** | Completed | Build/lint clean | — |
| **Fitness Planner & Gym Trainer** | Completed | Unit tested (`20` tests) | Live browser E2E re-check |
| **Multi-Language Support (6 langs)** | Partially Completed | Tested (`UI` 100%; recipes `5.8%`) | Expand vetted non-English recipe translations |
| **Progress Dashboard & PDF Export** | Completed | Build/lint clean | — |
| **Stage 6A & 6A.1** (Diet Audits) | Completed | Verified | — |
| **Stage 6A.2** (Global Catalogue, Country Affinity, Images, Details) | **Completed** (data/code); **Partially Completed** (5.8% recipe translations; 21/171 photos) | **Automated PASS** (`55` FE tests, strict validator, lint, build); **Live Browser NOT VERIFIED** | Enable Chrome remote debugging for live browser check; Part 2 CC-image acquisition (`9`-item backlog) |
| **Stage 6B** (Backend Diet AI Schemas & Validation) | **Planned / Not Implemented** | — | Define Diet AI Pydantic schemas in `backend/app/schemas/` |
| **Stage 6C** (Diet AI Service) | **Planned / Not Implemented** | — | Implement Diet AI prompts/services using `GeminiService` |
| **Stage 6D** (FastAPI Diet AI Endpoints) | **Planned / Not Implemented** | — | Add `/api/ai/diet/*` routers |
| **Stage 6E** (Frontend AI Integration) | **Planned / Not Implemented** | — | Wire `nutriCareApiClient` into Diet Planner UI |
| **Stage 6F** (Seven-Day AI-Assisted Meal Planning) | **Planned / Not Implemented** | — | Optional AI-assisted personalization layered over deterministic safety |
| **Stage 6G** (Recipe Explanations & Replacements) | **Planned / Not Implemented** | — | AI explanations & swap rationales with deterministic fallback |
| **Stage 6H** (Final Testing) | **Planned / Not Implemented** | — | End-to-end QA across frontend, backend, and AI |
| **Stage 7** (Database & Persistence) | **Planned / Not Implemented** | — | Introduce persistent DB & optional user accounts |

---

## 13. Known Limitations

1. **Incomplete Live Browser Verification:** Chrome DevTools MCP failed to attach (`DevToolsActivePort` missing), leaving live viewport rendering (`375px`–`1440px`), real image `naturalWidth` checks, and interactive browser flows **NOT VERIFIED** in Chrome.
2. **Recipe Translation Coverage:** Only `10/171` recipes (`5.8%`) have native `kn/hi/ta/te/ml` names/descriptions and `1/171` (`0.6%`) has translated steps; remaining recipes show `"Shown in English"`.
3. **Partial Direct Country Coverage:** `95/196` countries (`48.5%`) have zero recipes explicitly listing their ISO code in `countryCodes` (handled via UN M49 regional cuisine affinity instead).
4. **Micronutrient Completeness:** `43` legacy curated recipes report `null` (`"Not available"`) for 8 micronutrients due to unconverted household portion labels; `1` authored recipe lacks `vitaminDUg`.
5. **Verified Food Image Coverage:** `21/171` recipes (`12.3%`) have verified photos; `150` render `"Illustrative"` fallbacks while `9` priority items await network CC-image acquisition.
6. **Label Lens Absent:** No `/label-lens`, OCR, or barcode scanning exists in the codebase.
7. **Diet AI & Database Deferred:** Stages `6B–6H` (Diet AI) and Stage `7` (database, authentication, cross-device cloud sync) are not implemented.
8. **Legacy Dead Code Present:** Earlier `components/diet-planner/*.jsx` (non-`redesign/`) and `sections/{EnergyRing, Journey}/` remain in the repo unused by active routes.

---

## 14. Architecture Diagrams

### 14.1 Overall System Architecture

```mermaid
flowchart TD
    User["User Browser (React 19 + Vite 8 SPA)"]
    Vercel["Vercel Edge Routing (vercel.json)"]
    FE["Frontend Static Service (/ -> frontend/dist)"]
    BE["FastAPI Backend (/api/* -> backend/app/main.py)"]
    Gemini["Google Gemini API (google-genai SDK)"]
    Wger["wger REST API v2 (Exercise Catalog)"]
    LocalData["Local Static Bundles (USDA 2000, 171 Recipes, Snapshots)"]
    BrowserStore["Browser Storage (localStorage + IndexedDB)"]

    User --> Vercel
    Vercel -->|"/(.*)"| FE
    Vercel -->|"/api/(.*)"| BE
    FE --> LocalData
    FE --> BrowserStore
    FE -->|"Direct read-only GET + fallback"| Wger
    FE -->|"fetch /api/* (nutriCareApiClient)"| BE
    BE -->|"Async HTTPS + SecretStr key"| Gemini
```

### 14.2 Frontend Component & Service Flow

```mermaid
flowchart LR
    App["App.jsx (Routes + Providers)"]
    GUC["GlobalUserContext (Profile, Units, Tracking)"]
    SPC["SmartPlannerContext (7-Day Plan, Locks, Grocery)"]
    FC["FitnessContext (Workouts, Timers, Logs)"]
    Repo["recipeRepository.js + usdaCuratedFoods.json"]
    Eng["planningEngine.js + allergenDerivation.js"]
    FitEng["exerciseRepository.js + workoutGenerator.js"]
    Dash["DashboardPage + progressReportPdf.js"]

    App --> GUC
    GUC --> SPC
    GUC --> FC
    GUC --> Dash
    Repo --> Eng
    Eng --> SPC
    FitEng --> FC
    SPC -->|"Completed meals"| Dash
    FC -->|"Completed workouts"| Dash
```

### 14.3 React-to-FastAPI-to-Gemini Request Flow

```mermaid
sequenceDiagram
    participant React as React Client (nutriCareApiClient.js)
    participant Proxy as Vite Proxy / Vercel Rewrite (/api/*)
    participant MW as FastAPI Middleware (CORS + Request-ID)
    participant Route as AI Router (/api/ai/generate or /structured)
    participant GS as GeminiService (Async Singleton)
    participant API as Google Gemini API

    React->>Proxy: POST /api/ai/structured (AbortController 35s)
    Proxy->>MW: Forward request + X-Request-ID
    MW->>Route: Validate Pydantic Schema (extra=forbid, 1..2000 chars)
    Route->>GS: generate_structured(prompt, language, schema_type)
    GS->>API: aio.models.generate_content (timeout wait_for)
    API-->>GS: JSON response
    GS-->>Route: Pydantic StructuredWellnessOutput validation
    Route-->>MW: StructuredGenerationResponse + request_id
    MW-->>React: HTTP 200 + X-Request-ID (or sanitized ErrorResponse)
```

### 14.4 Smart Diet Planner Data & Recommendation Flow

```mermaid
flowchart TD
    Prof["GlobalUserProfile (Age, Country, Height, Weight, Goal)"]
    Aff["cuisineRegions.js (59 Explicit + 137 UN M49 Regional)"]
    Targets["targetAdapter.js (BMR/TDEE + Under-18 & 1200 kcal Guards)"]
    Cats["171 Unified Recipes + 110 USDA Catalog Ingredients"]
    Hard["allergenDerivation.js (HARD FILTER: Diet, Allergens, Cautions)"]
    Score["planningEngine.js (Local/Mixed/Intl Weights + Soft Caps + Repair)"]
    Plan["28-Slot Weekly Plan + Replacement + Consolidated Grocery"]

    Prof --> Aff
    Prof --> Targets
    Cats --> Hard
    Hard -->|"Safe eligible pools only"| Score
    Aff --> Score
    Targets --> Score
    Score --> Plan
```

### 14.5 User Journey Through NutriCare

```mermaid
flowchart LR
    Home["/ Homepage"] --> Journey["/journey 4-Step Calibration"]
    Journey --> Diet["/diet-planner Smart Diet Planner"]
    Journey --> Fitness["/fitness Exercise & Gym Trainer"]
    Home --> Body["/body-signals Body Signals"]
    Home --> Info["/information-centre Information Centre"]
    Diet -->|"Log Completed Meals"| Dash["/dashboard Progress & PDF"]
    Fitness -->|"Log Completed Workouts"| Dash
```

---

## 15. Final Consolidated Summary Appendix

### 1. Executive Summary
NutriCare is an operational full-stack wellness platform combining a React 19 + Vite 8 multi-module frontend with a stateless FastAPI + Google Gemini backend (`backend/`). All frontend nutrition, fitness, knowledge, dashboard, and global country-affinity workflows operate deterministically offline/client-side using verified datasets (`2,000` USDA foods, `171` recipes, `412` merged exercises), while backend AI endpoints (`/api/health`, `/api/ai/generate`, `/api/ai/structured`) provide a secure, schema-validated foundation awaiting Stages **6B–6H** (Diet AI) and **Stage 7** (Database).

### 2. Complete Technology Stack
- **Frontend:** React `19.3.1`, Vite `8.4.2`, JavaScript (ES Modules), Tailwind CSS (`@tailwindcss/vite`), Framer Motion, Lucide React, React Router DOM, i18next / react-i18next (`^27.2.11` / `^18.0.3`), Three.js (`^0.187.0`), Vitest (`5.1.2`), `jsdom`, ESLint `10.15.0`.
- **Backend:** Python $\ge 3.11$, FastAPI ($\ge 0.115.0$), Uvicorn, Pydantic Settings ($\ge 2.6.0$), `google-genai` ($\ge 1.0.0$), `httpx`, Pytest & Pytest-Asyncio.
- **Deployment Config:** Vercel Multi-Service (`vercel.json`).

### 3. Complete Feature Inventory
1. **Homepage (`/`)** — Editorial hero and navigation.
2. **Global Health Journey (`/journey`)** — 196-country profile, Mifflin-St Jeor BMR/TDEE, macro/calorie safety rules.
3. **Smart Diet Planner (`/diet-planner/*`)** — 7-day CSP meal planner, swaps, recipes, grocery list, 2,000-food USDA Explorer.
4. **Fitness Planner & Personal Gym Trainer (`/fitness/*`)** — Safety-gated workout generator, 412-exercise library, 4-tier visuals (3D/photo/SVG/text), rest timer, session tracking.
5. **Body Signals (`/body-signals`)** — 10-area anatomical nutrient explorer.
6. **Information Centre (`/information-centre`)** — 16 articles, 8 myths, 6 habit comparisons, nutrient/condition guides.
7. **Multi-Language Support** — 6 languages (`en`, `kn`, `hi`, `ta`, `te`, `ml`) with English fallback notices.
8. **Progress Dashboard (`/dashboard`)** — Logged calorie/macro/water/sleep/weight/workout analytics and client-side Indic-capable PDF export.
9. **Backend Health & Gemini AI APIs** — `/api/health`, `/api/ai/generate`, `/api/ai/structured`.

### 4. Architecture Summary
Single-repo multi-service layout (`frontend/` static SPA + `backend/` serverless/ASGI FastAPI) unified on one origin via `vercel.json` rewrites (`vite.config.js` proxy in development). State is managed via React Contexts persisted opt-in to browser `localStorage` and read-through `IndexedDB` caches, with zero server database.

### 5. External APIs and Datasets
- **USDA FoodData Central** (`usdaCuratedFoods.json`: `2,000` local curated foods)
- **Google Gemini API** (live async backend calls via `google-genai`)
- **wger API v2** (live read-only exercise fetch + local `wgerSnapshot.json` fallback)
- **free-exercise-db** (local `fedbSnapshot.json` snapshot)
- **Wikimedia Commons** (`21` locally bundled, licence-audited recipe images)

### 6. Testing Summary
- **Frontend (`npm test`):** `8` files, **`55/55` passed**.
- **Backend (`pytest -q`):** `4` files, **`30/30` passed**.
- **Data Gate (`validatePlannerData.mjs --strict`):** **PASS** (`171` recipes, `196` countries, `0` issues).
- **Lint & Build (`npm run lint`, `npm run build`):** **PASS** (`0` lint errors, `1.52s` build).
- **Live Chrome Browser Verification:** **NOT VERIFIED** (blocked by missing `DevToolsActivePort`).

### 7. Current Limitations
- Live Chrome verification blocked (`DevToolsActivePort` missing).
- Recipe translations partial (`5.8%` titles/descriptions, `0.6%` steps).
- Food photo coverage `21/171` (`12.3%`); `150` fallback illustrations; `9` backlog items pending.
- `43` legacy curated recipes lack 8 micronutrients (`null`); `95` countries use regional affinity without direct ISO codes.
- Label Lens removed; Diet AI (6B–6H) and Database/Auth (Stage 7) not yet built.

### 8. Future Development Roadmap
- **Immediate:** Re-run Stage 6A.2 live Chrome browser verification + acquire 9 backlog CC images.
- **Stage 6B–6D:** Backend Diet AI Pydantic schemas, Gemini Diet service, and FastAPI endpoints.
- **Stage 6E–6H:** Frontend Diet AI integration, AI-assisted 7-day planning/explanations/swaps, final end-to-end testing.
- **Stage 7:** Persistent database, optional authentication, and cross-device synchronization.

### 9. List of Important Source Files
- **Routing & Context:** `frontend/src/App.jsx`, `frontend/src/context/GlobalUserContext.jsx`, `frontend/src/context/SmartPlannerContext.jsx`, `frontend/src/context/FitnessContext.jsx`
- **Calculations & Planning:** `frontend/src/utils/calorieCalculations.js`, `frontend/src/utils/healthValidation.js`, `frontend/src/services/planner/{planningEngine, allergenDerivation, recipeRepository, replacementEngine, groceryConsolidator, imageResolver, plannerValidators}.js`, `frontend/src/utils/fitness/{workoutGenerator, safetyEngine, visualResolver}.js`
- **Nutrition & Data:** `frontend/src/services/nutrition/{nutritionDataLoader, foodSearchRepository, portionCalculator}.js`, `frontend/src/data/planner/{cuisineRegions, authoredRecipes, globalExpansionRecipes, ingredientCatalog, imageManifest, recipeTranslations}.js`, `frontend/src/data/nutrition/usdaCuratedFoods.json`
- **API & Backend:** `frontend/src/services/api/nutriCareApiClient.js`, `backend/app/main.py`, `backend/app/core/{config, logging, exceptions}.py`, `backend/app/services/gemini_service.py`, `backend/app/schemas/ai.py`, `backend/app/api/routes/{health, ai}.py`, `vercel.json`
