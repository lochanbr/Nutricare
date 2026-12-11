// @vitest-environment jsdom
globalThis.IS_REACT_ACT_ENVIRONMENT = true
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '../../i18n'
import { WORLD_COUNTRIES } from '../../data/countriesData.js'
import { DEFAULT_DIET_PREFERENCES } from '../../data/mealIngredients.js'
import { MEAL_IMAGES } from '../../data/mealImages.js'
import curatedUsdaDataset from '../../data/nutrition/usdaCuratedFoods.json'
import {
  getCountryCuisineAffinity,
  resolveCountryCuisineAffinity,
} from '../../data/planner/cuisineRegions.js'
import {
  ACCURATE_IMAGE_AUDIT,
  getImageAuditRecord,
} from '../../data/planner/imageManifest.js'
import { INGREDIENT_CATALOG } from '../../data/planner/ingredientCatalog.js'
import {
  getLocalizedRecipeContent,
  getRecipeTranslationCoverage,
  SUPPORTED_RECIPE_LOCALES,
} from '../../data/planner/recipeTranslations.js'
import { GlobalUserProvider } from '../../context/GlobalUserContext.jsx'
import { GLOBAL_PROFILE_STORAGE_KEY } from '../../context/globalUserStore.js'
import { useGlobalUser } from '../../hooks/useGlobalUser.js'
import { resolveMealImage } from './imageResolver.js'
import {
  validateCountryCoverage,
  validateImageSystemIntegrity,
  validateRecipeCollection,
} from './plannerValidators.js'
import { DeterministicPlanGenerator } from './planningEngine.js'
import { getAllUnifiedRecipes, setRecipeRepositoryUsdaMap } from './recipeRepository.js'
import { getRankedReplacements } from './replacementEngine.js'
import { computePlannerNutritionTargets } from './targetAdapter.js'
import { computeEnergyProfile } from '../../utils/calorieCalculations.js'
import { validateEnergyInputs } from '../../utils/healthValidation.js'
import { MealPhoto } from '../../components/diet-planner/redesign/MealPhoto.jsx'
import { PlannerRecipeSheet } from '../../components/diet-planner/redesign/PlannerRecipeSheet.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => mockNavigate,
}))

vi.mock('lucide-react', () => {
  const icons = [
    'AlertTriangle',
    'Apple',
    'ArrowUpRight',
    'Beef',
    'Carrot',
    'Clock',
    'Coffee',
    'Droplets',
    'Egg',
    'Fish',
    'Globe2',
    'Info',
    'Moon',
    'Nut',
    'ShieldAlert',
    'Sparkles',
    'Sprout',
    'Sun',
    'Utensils',
    'Wheat',
    'X',
  ]
  const map = {}
  for (const name of icons) {
    map[name] = function MockIcon(props) {
      return <span data-icon={name} {...props} />
    }
  }
  return map
})

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const LOCALES_ROOT = path.resolve(__dirname, '../../i18n/locales')
const ASSETS_MEALS_DIR = path.resolve(__dirname, '../../assets/meals')

let allRecipes = []
let usdaByFdcId = null

function makeProfileTargets(countryCode, stateRegion = '', overrides = {}) {
  const profile = {
    name: 'Global User',
    age: '30',
    countryCode,
    stateRegion,
    heightUnit: 'cm',
    heightCm: '170',
    weightUnit: 'kg',
    weightKg: '68',
    activityLevel: 'moderately_active',
    goal: 'maintain',
    formulaRef: 'average',
    measurementSystem: 'metric',
    ...overrides,
  }
  const validation = validateEnergyInputs(profile)
  const energyProfile = validation.canCalculate
    ? computeEnergyProfile({
        age: validation.normalized.age,
        heightCm: validation.normalized.heightCm,
        weightKg: validation.normalized.weightKg,
        formulaRef: profile.formulaRef,
        activityLevel: profile.activityLevel,
        goal: profile.goal,
      })
    : null
  const targets = computePlannerNutritionTargets({
    globalUserProfile: profile,
    recommendationContext: { profileValidation: validation, energyProfile },
    plannerSettings: {},
  })
  return { profile, targets }
}

function summarizePlanCuisines(plan) {
  const counts = {}
  const slots = []
  for (const dayMap of Object.values(plan.days || {})) {
    for (const slot of Object.values(dayMap || {})) {
      if (!slot?.recipe) continue
      slots.push(slot.recipe)
      counts[slot.recipe.cuisine] = (counts[slot.recipe.cuisine] || 0) + 1
    }
  }
  return { counts, slots }
}

beforeAll(() => {
  usdaByFdcId = new Map()
  for (const food of curatedUsdaDataset.foods) {
    usdaByFdcId.set(food.fdcId, food)
  }
  setRecipeRepositoryUsdaMap(usdaByFdcId)
  allRecipes = getAllUnifiedRecipes()
})

describe('Stage 6A.2 — Global Coverage, Preferences, Scoring, Safety, Recipes, Images & Localization', () => {
  it('1. All 196 countries resolve via explicit or UN M49 regional layers (0 neutral fallback) with non-custom defaults', () => {
    const audit = validateCountryCoverage(WORLD_COUNTRIES, (c, r) =>
      getCountryCuisineAffinity(c, r),
    )
    expect(audit.totalCountries).toBe(196)
    expect(audit.fallbackCount).toBe(0)
    expect(audit.valid).toBe(true)

    for (const code of ['PL', 'VN', 'ET', 'PE', 'FJ', 'JO']) {
      const aff = resolveCountryCuisineAffinity(code)
      expect(['explicit', 'regional']).toContain(aff.layer)
      expect(aff.primaryCuisines.length).toBeGreaterThan(0)
      expect(aff.reason.length).toBeGreaterThan(15)
    }

    // No country defaults to 'custom'
    expect(WORLD_COUNTRIES.every((c) => c.defaultCuisine && c.defaultCuisine !== 'custom')).toBe(
      true,
    )
  })

  it('2. Representative 15 countries get sensible plans in local, international & mixed modes without Indian domination', () => {
    const representative = [
      'IN', 'US', 'GB', 'JP', 'KR', 'IT', 'MX', 'TH', 'AU', 'BR', 'DE', 'NG', 'ZA', 'ID', 'FR',
    ]

    for (const code of representative) {
      const { profile, targets } = makeProfileTargets(code)
      for (const mode of ['local', 'mixed', 'international']) {
        const res = DeterministicPlanGenerator.generate({
          weekStartDate: '2026-12-07',
          profile,
          preferences: { foodPreference: 'balanced', mealPreference: mode, mealsPerDay: 4 },
          settings: {
            cuisineMix: mode === 'local' ? 'mostly_local' : mode === 'international' ? 'mostly_international' : 'mixed',
            cuisineMixSource: 'user',
          },
          targets,
          recipes: allRecipes,
          seed: 42,
        })
        const { counts, slots } = summarizePlanCuisines(res.plan)
        expect(slots).toHaveLength(28)
        expect(new Set(slots.map((r) => r.id)).size).toBe(28)

        // Neutral default non-Indian countries must not receive Indian-dominated plans
        if (code !== 'IN') {
          expect(counts.indian || 0).toBeLessThanOrEqual(5)
          if (mode === 'mixed') {
            expect(counts.indian || 0).toBeLessThanOrEqual(4)
          }
        }
      }
    }

    // Specifically verify Japan, Nigeria, Thailand, Indonesia, Mexico in local & mixed modes
    for (const [code, expectedLocalCuisine] of [
      ['JP', 'asian'],
      ['NG', 'african'],
      ['TH', 'asian'],
      ['ID', 'asian'],
      ['MX', 'latin_american'],
    ]) {
      const { profile, targets } = makeProfileTargets(code)
      const localRes = DeterministicPlanGenerator.generate({
        profile,
        preferences: { foodPreference: 'balanced', mealPreference: 'local', mealsPerDay: 4 },
        settings: { cuisineMix: 'mostly_local', cuisineMixSource: 'user' },
        targets,
        recipes: allRecipes,
        seed: 7,
      })
      const { counts } = summarizePlanCuisines(localRes.plan)
      expect(counts[expectedLocalCuisine] || 0).toBeGreaterThanOrEqual(8)
    }

    // International mode favors non-local cuisines even for India
    const inSetup = makeProfileTargets('IN')
    const inIntl = DeterministicPlanGenerator.generate({
      profile: inSetup.profile,
      preferences: { foodPreference: 'balanced', mealPreference: 'international', mealsPerDay: 4 },
      settings: { cuisineMix: 'mostly_international', cuisineMixSource: 'user' },
      targets: inSetup.targets,
      recipes: allRecipes,
      seed: 42,
    })
    const inIntlCounts = summarizePlanCuisines(inIntl.plan).counts
    expect(inIntlCounts.indian || 0).toBeLessThanOrEqual(4)

    // Replacement engine respects cuisine mode cleanly
    const replacements = getRankedReplacements({
      plan: inIntl.plan,
      dayName: 'Monday',
      slotId: 'dinner',
      recipes: allRecipes,
      targets: inSetup.targets,
      profile: makeProfileTargets('JP').profile,
      preferences: { foodPreference: 'balanced', mealPreference: 'local' },
      settings: { cuisineMix: 'mostly_local', cuisineMixSource: 'user' },
    })
    expect(replacements.slice(0, 3).some((r) => r.recipe.cuisine === 'asian')).toBe(true)
  })

  it('3. Explicit cuisine overrides work (JP->mediterranean, IN->latin_american, US->asian) & saved prefs persist on country change', async () => {
    for (const [code, targetCuisine] of [
      ['JP', 'mediterranean'],
      ['IN', 'latin_american'],
      ['US', 'asian'],
    ]) {
      const { profile, targets } = makeProfileTargets(code)
      const res = DeterministicPlanGenerator.generate({
        profile,
        preferences: { foodPreference: 'balanced', mealPreference: 'mixed' },
        settings: { preferredCuisines: [targetCuisine], preferredCuisinesSource: 'user' },
        targets,
        recipes: allRecipes,
        seed: 42,
      })
      const { counts } = summarizePlanCuisines(res.plan)
      expect(counts[targetCuisine] || 0).toBeGreaterThanOrEqual(8)
    }

    // Backward-compatible localStorage load: saved 'vegetarian' loads unchanged
    window.localStorage.setItem(
      GLOBAL_PROFILE_STORAGE_KEY,
      JSON.stringify({
        rememberOnDevice: true,
        profile: { countryCode: 'JP' },
        foodPreferences: { foodPreference: 'vegetarian', mealPreference: 'international' },
      }),
    )

    let latestCtx
    function Spy() {
      latestCtx = useGlobalUser()
      return null
    }
    const host = document.createElement('div')
    const root = createRoot(host)
    await act(async () => {
      root.render(
        <GlobalUserProvider>
          <Spy />
        </GlobalUserProvider>,
      )
    })

    expect(latestCtx.regionalFoodPreferences.foodPreference).toBe('vegetarian')
    expect(latestCtx.regionalFoodPreferences.foodPreferenceSource).toBe('user')
    expect(latestCtx.regionalFoodPreferences.mealPreference).toBe('international')
    expect(latestCtx.regionalFoodPreferences.mealPreferenceSource).toBe('user')

    // Changing country NEVER overwrites explicit user-chosen preferences
    await act(async () => {
      latestCtx.countryContext.selectCountry('IT')
    })
    expect(latestCtx.globalUserProfile.countryCode).toBe('IT')
    expect(latestCtx.regionalFoodPreferences.foodPreference).toBe('vegetarian')
    expect(latestCtx.regionalFoodPreferences.mealPreference).toBe('international')

    await act(async () => {
      root.unmount()
    })
    window.localStorage.removeItem(GLOBAL_PROFILE_STORAGE_KEY)
    expect(DEFAULT_DIET_PREFERENCES.foodPreference).toBe('balanced')
  })

  it('4. Hard safety filters ALWAYS outrank high-affinity country/cuisine scores across countries', () => {
    const unsafeScenarios = [
      { countryCode: 'NG', preferences: { foodPreference: 'balanced', restrictions: ['peanut-free'] }, assertFn: (r) => expect(r.safety.derivedAllergens).not.toContain('peanut') },
      { countryCode: 'JP', preferences: { foodPreference: 'vegan', restrictions: ['soy-free'] }, assertFn: (r) => { expect(r.safety.compatibleDiets.vegan).toBe(true); expect(r.safety.derivedAllergens).not.toContain('soy') } },
      { countryCode: 'IN', preferences: { foodPreference: 'vegetarian', religiousRestrictions: 'jain' }, assertFn: (r) => { expect(r.safety.compatibleDiets.vegetarian).toBe(true); expect(r.safety.religiousFlags.jainFriendly).toBe(true) } },
      { countryCode: 'AE', preferences: { foodPreference: 'balanced', religiousRestrictions: 'halal' }, assertFn: (r) => expect(r.safety.religiousFlags.halalFriendly).toBe(true) },
      { countryCode: 'IT', preferences: { foodPreference: 'balanced', restrictions: ['lactose-free', 'gluten-free'] }, assertFn: (r) => { expect(r.safety.derivedAllergens).not.toContain('milk'); expect(r.safety.derivedAllergens).not.toContain('wheat_gluten') } },
      { countryCode: 'US', preferences: { foodPreference: 'balanced', intolerances: ['legume-light'] }, assertFn: (r) => expect(r.safety.dietExclusions).not.toContain('legumes') },
    ]

    for (const sc of unsafeScenarios) {
      const { profile, targets } = makeProfileTargets(sc.countryCode)
      const res = DeterministicPlanGenerator.generate({
        profile,
        preferences: { ...sc.preferences, mealPreference: 'local' },
        settings: { cuisineMix: 'mostly_local', cuisineMixSource: 'user' },
        targets,
        recipes: allRecipes,
        seed: 21,
      })
      for (const recipe of summarizePlanCuisines(res.plan).slots) {
        sc.assertFn(recipe)
      }
    }
  })

  it('5. Global catalogue balance, provenance, zero duplicates, and zero single-step recipes pass', () => {
    const schema = validateRecipeCollection(allRecipes, {
      ingredientCatalog: INGREDIENT_CATALOG,
      usdaByFdcId,
    })
    expect(schema.valid).toBe(true)
    expect(schema.singleStepCount).toBe(0)
    expect(schema.provenanceCounts.missing_explicit_field).toBe(0)
    expect(schema.provenanceCounts['usda-derived']).toBeGreaterThan(0)
    expect(schema.provenanceCounts['other-sourced']).toBeGreaterThan(0)
    expect(schema.provenanceCounts.estimated).toBeGreaterThan(0)
    expect(schema.provenanceCounts.incomplete).toBeGreaterThan(0)

    const indianCount = allRecipes.filter((r) => r.cuisine === 'indian').length
    const indianShare = indianCount / allRecipes.length
    expect(indianShare).toBeLessThanOrEqual(0.3)

    // Regional slot coverage minimums
    expect(allRecipes.filter((r) => r.cuisine === 'african').length).toBeGreaterThanOrEqual(16)
    expect(allRecipes.filter((r) => r.cuisine === 'middle_eastern').length).toBeGreaterThanOrEqual(12)
    expect(allRecipes.filter((r) => r.cuisine === 'european').length).toBeGreaterThanOrEqual(12)
    for (const slot of ['breakfast', 'lunch', 'snack', 'dinner']) {
      expect(
        allRecipes.filter((r) => r.cuisine === 'african' && r.slots.includes(slot)).length,
      ).toBeGreaterThanOrEqual(4)
    }
  })

  it('6. Image audit passes cleanly: 0 orphans, 0 MD5 duplicates, fixed jollof alignment & DOM error fallback', async () => {
    const md5ByFilename = {}
    for (const file of fs.readdirSync(ASSETS_MEALS_DIR)) {
      if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue
      const buf = fs.readFileSync(path.join(ASSETS_MEALS_DIR, file))
      md5ByFilename[file] = crypto.createHash('md5').update(buf).digest('hex').toUpperCase()
    }

    const imgReport = validateImageSystemIntegrity({
      recipes: allRecipes,
      imageAuditMap: ACCURATE_IMAGE_AUDIT,
      mealImagesKeys: Object.keys(MEAL_IMAGES),
      resolveImageFn: resolveMealImage,
      md5ByFilename,
      allowedMd5DuplicateGroups: [],
    })

    expect(imgReport.valid).toBe(true)
    expect(imgReport.duplicateMd5Groups).toHaveLength(0)
    expect(imgReport.orphanAuditEntries).toHaveLength(0)
    expect(imgReport.verifiedPhotoCount).toBe(21)

    // Verify jollof photo aligns to chicken jollof and NEVER shows meat photo on vegan beans jollof
    const veganJollof = allRecipes.find((r) => r.id === 'west-african-jollof-beans')
    const chickenJollof = allRecipes.find((r) => r.id === 'nc-exp-af-jollof-chicken-peas')
    expect(getImageAuditRecord(veganJollof)).toBeNull()
    expect(getImageAuditRecord(chickenJollof)).not.toBeNull()

    // Broken image triggers onError fallback cleanly in DOM
    const container = document.createElement('div')
    const root = createRoot(container)
    await act(async () => {
      root.render(<MealPhoto recipe={chickenJollof} alt="Jollof chicken" illustrativeLabel="Illustrative" />)
    })
    const img = container.querySelector('img')
    expect(img).toBeTruthy()
    await act(async () => {
      img.dispatchEvent(new Event('error'))
    })
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain('Illustrative')
    await act(async () => {
      root.unmount()
    })
  })

  describe('7. Recipe detail modal & 6-language localization fallback', () => {
    let container
    let root
    beforeEach(async () => {
      container = document.createElement('div')
      document.body.appendChild(container)
      root = createRoot(container)
      await act(async () => {
        await i18n.changeLanguage('en')
      })
    })
    afterEach(async () => {
      await act(async () => {
        root.unmount()
      })
      container.remove()
      await act(async () => {
        await i18n.changeLanguage('en')
      })
    })

    it('renders provenance, times, country tags, diet badges & localization fallback cleanly', async () => {
      const africanRecipe = allRecipes.find((r) => r.id === 'nc-exp-af-nigerian-peanut-stew-rice')
      await act(async () => {
        root.render(
          <I18nextProvider i18n={i18n}>
            <PlannerRecipeSheet recipe={africanRecipe} onClose={() => {}} />
          </I18nextProvider>,
        )
      })
      expect(container.textContent).toContain('Nigeria')
      expect(container.textContent).toContain('Total')
      expect(container.textContent).toContain('Dietary Suitability')
      expect(container.textContent).toContain('Nutrition Provenance')

      // Switch to Hindi: translated dish renders Hindi, un-translated African dish falls back cleanly to English without raw keys
      await act(async () => {
        await i18n.changeLanguage('hi')
      })
      expect(container.textContent).toContain('West African Groundnut & Chickpea Spinach Stew with Rice')

      const idli = allRecipes.find((r) => r.id === 'idli-sambar')
      const hiIdli = getLocalizedRecipeContent(idli, 'hi')
      expect(hiIdli.isFullyLocalized).toBe(true)
      expect(hiIdli.name).toContain('इडली')

      const coverage = getRecipeTranslationCoverage(allRecipes)
      for (const lang of SUPPORTED_RECIPE_LOCALES) {
        expect(coverage[lang].completeNameDescCount).toBeGreaterThanOrEqual(10)
      }

      // Check diet.json key parity across all 6 languages (zero empty keys)
      const enDiet = JSON.parse(fs.readFileSync(path.join(LOCALES_ROOT, 'en', 'diet.json'), 'utf8'))
      const flatten = (obj, prefix = '') => {
        const out = {}
        for (const [k, v] of Object.entries(obj)) {
          const nextKey = prefix ? `${prefix}.${k}` : k
          if (v && typeof v === 'object') Object.assign(out, flatten(v, nextKey))
          else out[nextKey] = v
        }
        return out
      }
      const enKeys = Object.keys(flatten(enDiet))
      for (const lang of SUPPORTED_RECIPE_LOCALES) {
        const locDiet = JSON.parse(fs.readFileSync(path.join(LOCALES_ROOT, lang, 'diet.json'), 'utf8'))
        const flatLoc = flatten(locDiet)
        for (const key of enKeys) {
          expect(typeof flatLoc[key]).toBe('string')
          expect(flatLoc[key].trim().length).toBeGreaterThan(0)
        }
      }
    })
  })
})
