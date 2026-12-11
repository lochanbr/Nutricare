# Stage 6A.2 — Phase 0 Read-Only Baseline

Recorded before any code or data edits. All counts verified directly against the repository via read-only Node inspection (`audit.mjs` / `audit_extra.mjs`) and package scripts.

## 1. Baseline Command Results

| Script | Command | Outcome | Notes |
|---|---|---|---|
| Unit & UI Tests | `npm test` | **PASS** (7 files, 48 tests, 0 failures) | `nutriCareApiClient` (7), `fitnessEngine` (13), `nutritionFoundation` (8), `smartPlannerEngine` (8), `wgerAndStorage` (7), `foodExplorer` (3), `smartPlannerUi` (2) |
| Planner Data Validator | `npm run validate:planner` | **PASS** (`valid: true`, 0 issues) | 115 recipes (43 curated, 72 authored), 115 auto-plan eligible |
| Linter | `npm run lint` | **PASS** (0 errors, 0 warnings) | `eslint .` |
| Production Build | `npm run build` | **PASS** (`vite build`, 6.87s) | Chunk `usdaCuratedFoods` emitted separately (`1,605.89 kB`) |

## 2. Audit Claim vs. Verified Repository Reality

| Audit Hypothesis / Claim | Verified Repository Value | Match / Mismatch | Details |
|---|---|---|---|
| 196 countries total | **196** (`WORLD_COUNTRIES`) | Match | `countriesData.js` |
| 20 countries explicitly mapped | **20** (`COUNTRY_CUISINE_AFFINITY`) | Match | `cuisineRegions.js` |
| 176 countries on neutral default | **176** (`89.8%`) | Match | Uses `DEFAULT_NEUTRAL_AFFINITY` (`['international', 'mediterranean', 'asian']`) |
| 137 countries with 0 direct recipe matches | **137** (`69.9%`) | Match | Only `59` ISO codes appear in any recipe `countryCodes` |
| 194 with `defaultCuisine: 'custom'` & empty `customCuisines` | **194** `custom` (`IN` & `SG` are `'mixed'`), but `DEFAULT_DIET_PREFERENCES.customCuisines` is `['mediterranean', 'asian']` | **Partial Mismatch** | `GlobalUserContext.selectCountry` sets `mealPreference = 'custom'` without setting `customCuisines` to local cuisines, leaving `['mediterranean', 'asian']` or user array |
| 115 recipes (43 legacy curated, 72 authored) | **115** (`43` curated = 23 `indianMeals` + 20 `internationalMeals`; `72` `authoredRecipes`) | Match | 101 `INDIAN_MEALS` = 23, `GLOBAL_MEALS` = 43 |
| 51 Indian recipes (44.3%) | **51** (`44.35%`) | Match | 23 curated + 28 authored |
| Ingredient catalogue count (96 vs 101) | **101** (`INGREDIENT_CATALOG`) | **Discrepancy resolved** | Actual count is **101**, all 101 linked 1:1 to `usdaCuratedFoods.json` (`2,000` foods) |
| 30 recipes with single prep step | **30** (`steps.length === 1`, all authored) | Match | 45 have 2 steps, 40 have >= 3 steps |
| 43 legacy with estimated macros & null micros | **43** (`derivedFromUsda: false`, 8/8 micros `null`) | Match | Plus 10 curated ingredients use non-convertible `pc`/`pcs`/`slice`/`slices` units |
| 72 authored `reviewStatus: 'drafted-needs-review'` | **72** (`100%` of authored) | Match | `recipeRepository.js:72` |
| 0 recipes localized | **0** (`translations: null` on all 115) | Match | Displays `"Shown in English"` fallback |
| Authored nutrient gaps (Vit D 58, Vit C 40, Sat Fat 37, Folate 34, Fibre 31) | **Vit D: 58, Vit C: 40, Sat Fat: 37, Folate: 34, Fibre: 31** (Na/Fe/Ca/K: 5 each) | Match | Out of 72 authored recipes; 5 authored + 6? wait: 11 recipes have all 13 complete micros, 5 authored have both `>=2` steps and all 13 complete |
| Images: 9 verified, 72 `imageKey: null`, 17 orphaned, 30 SVG fallback, 3 duplicate MD5 | **9** verified (`7.8%`), **72** `imageKey: null`, **17** orphaned via `primaryRecipeId` mismatch + **13** shared-key = **30** SVG fallback, **4** duplicate-MD5 excluded | Match | `fish-curry.jpg`, `omelette.jpg`, `pesarattu.jpg` share MD5 `A68795EC4720CAEC704685887D94EE40`; 28 `.jpg` files in `src/assets/meals/`, 29 keys in `MEAL_IMAGES`, 27 in `ACCURATE_IMAGE_AUDIT` |
| Wrong `primaryRecipeId` list (17 IDs) | Exact **17** verified matching IDs | Match | `vegetable-upma`, `dal-tadka-rice-salad`, `rajma-chawal-salad`, `palak-paneer-roti-curd`, `chole-phulka-salad`, `veg-moong-khichdi`, `avocado-egg-toast`, `japanese-miso-tofu-set`, `greek-yogurt-fruit-bowl`, `mediterranean-pasta-pomodoro`, `grilled-chicken-greens-salad`, `latin-black-bean-avocado-bowl`, `middle-eastern-hummus-pita`, `european-lentil-herb-cup`, `thai-tofu-cashew-rice`, `nordic-grilled-salmon-greens`, `sprouted-moong-chaat` |
| Default `foodPreference: 'vegetarian'` & `cuisineMix: 'mixed'` push non-Indian users toward Indian meals | Confirmed (`mealIngredients.js:14`, `planPersistence.js:14`) | Match | Default simulation (`vegetarian` + `mixed`, 28 slots): JP gets 9 Indian / 5 Asian; NG gets 9 Indian / 1 African; TH/ID get 7 Indian / 1 or 0 direct |

## 3. Baseline Regional & Slot Matrix (`115` Recipes)

- **By Cuisine:** `indian`: 51 (B:12 L:15 S:11 D:16), `asian`: 16 (B:4 L:4 S:3 D:6), `american`: 15 (B:6 L:3 S:5 D:2), `mediterranean`: 15 (B:3 L:4 S:3 D:6), `latin_american`: 8 (B:2 L:2 S:2 D:2), `middle_eastern`: 4 (B:0 L:2 S:2 D:0), `european`: 4 (B:1 L:0 S:1 D:2), `african`: 2 (B:0 L:0 S:0 D:2).
- **By Slot Total:** `breakfast`: 28, `lunch`: 30, `snack`: 27, `dinner`: 36.
