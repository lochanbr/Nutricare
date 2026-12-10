// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

vi.mock('lucide-react', () => {
  const makeIcon = (name) =>
    function MockIcon(props) {
      return <span data-icon={name} {...props} />
    }
  return {
    AlertTriangle: makeIcon('AlertTriangle'),
    Apple: makeIcon('Apple'),
    ArrowUpRight: makeIcon('ArrowUpRight'),
    Beef: makeIcon('Beef'),
    Carrot: makeIcon('Carrot'),
    Check: makeIcon('Check'),
    ChevronLeft: makeIcon('ChevronLeft'),
    ChevronRight: makeIcon('ChevronRight'),
    Database: makeIcon('Database'),
    Droplets: makeIcon('Droplets'),
    Egg: makeIcon('Egg'),
    Eye: makeIcon('Eye'),
    Fish: makeIcon('Fish'),
    Nut: makeIcon('Nut'),
    Plus: makeIcon('Plus'),
    RefreshCw: makeIcon('RefreshCw'),
    RotateCcw: makeIcon('RotateCcw'),
    Scale: makeIcon('Scale'),
    Search: makeIcon('Search'),
    ShoppingBasket: makeIcon('ShoppingBasket'),
    Sparkles: makeIcon('Sparkles'),
    Sprout: makeIcon('Sprout'),
    Trash2: makeIcon('Trash2'),
    Wheat: makeIcon('Wheat'),
    X: makeIcon('X'),
  }
})

vi.mock('../../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: () => false,
}))
import { FoodExplorerSection } from './FoodExplorerSection'
import { NutritionDetailDrawer } from './NutritionDetailDrawer'
import i18n from '../../../i18n'
import { resetNutritionLoaderState } from '../../../services/nutrition/nutritionDataLoader'
import { calculateScaledNutrients } from '../../../services/nutrition/portionCalculator'
import {
  buildUsdaFoodLogEntry,
  mapUsdaCategoryToGroceryCategory,
  mergeUsdaFoodIntoGroceryList,
  upsertUsdaFoodLogEntries,
} from '../../../utils/usdaDietIntegration'
import { GLOBAL_MEALS } from '../../../data/globalMeals'

function setInputValue(input, value) {
  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value',
  ).set
  nativeSetter.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function setSelectValue(select, value) {
  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLSelectElement.prototype,
    'value',
  ).set
  nativeSetter.call(select, value)
  select.dispatchEvent(new Event('change', { bubbles: true }))
}

async function flushSearchDebounce(ms = 320) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms))
  })
}

const SAMPLE_FOOD_NULL_AND_ZERO = {
  id: 'usda:900001',
  fdcId: 900001,
  name: 'Chickpeas (garbanzo beans), mature seeds, cooked, boiled, without salt',
  source: 'usda_sr_legacy',
  dataType: 'SR Legacy',
  dataYear: '2018-04',
  category: 'pulses_legumes',
  rawCategory: 'Legumes and Legume Products',
  prepState: 'cooked',
  nutrientsPer100g: {
    energyKcal: 164,
    proteinG: 8.86,
    carbsG: 27.42,
    fatG: 2.59,
    saturatedFatG: 0.269,
    fibreG: 7.6,
    sodiumMg: 7,
    ironMg: 2.89,
    calciumMg: 49,
    potassiumMg: 291,
    vitaminCMg: 1.3,
    vitaminDUg: 0, // genuine measured zero
    folateUg: null, // unavailable in this test fixture
  },
  portions: [{ id: 'p1', description: '1 cup', gramWeight: 164, amount: 1 }],
  attribution: 'USDA FoodData Central',
}

describe('Phase 2B — Food & Nutrient Explorer & Diet Integration', () => {
  let container
  let root

  beforeEach(async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    await i18n.changeLanguage('en')
    await resetNutritionLoaderState({ clearCache: true })
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount()
      })
    }
    if (container && container.parentNode) {
      container.parentNode.removeChild(container)
    }
    vi.useRealTimers()
  })

  it('keeps existing 43 curated meals untouched and deduplicates USDA grocery & food log additions', () => {
    expect(GLOBAL_MEALS).toHaveLength(43)
    expect(mapUsdaCategoryToGroceryCategory('pulses_legumes')).toBe('Protein Sources')
    expect(mapUsdaCategoryToGroceryCategory('rice_millets')).toBe('Grains')

    // Grocery list merge preserves USDA identity and avoids duplicate items
    const afterFirstGrocery = mergeUsdaFoodIntoGroceryList([], SAMPLE_FOOD_NULL_AND_ZERO, 150)
    expect(afterFirstGrocery).toHaveLength(1)
    expect(afterFirstGrocery[0]).toMatchObject({
      id: 'usda:900001__g',
      quantity: 150,
      unit: 'g',
      category: 'Protein Sources',
      isCustom: true,
      usdaFdcId: 900001,
      nutrientSource: 'usda_sr_legacy',
    })

    const afterSecondGrocery = mergeUsdaFoodIntoGroceryList(
      afterFirstGrocery,
      SAMPLE_FOOD_NULL_AND_ZERO,
      50,
    )
    expect(afterSecondGrocery).toHaveLength(1)
    expect(afterSecondGrocery[0].quantity).toBe(200)

    // Food log upsert preserves unavailableNutrients vs measured zero and merges repeated logs
    const scaled100 = calculateScaledNutrients(SAMPLE_FOOD_NULL_AND_ZERO, 100)
    const built = buildUsdaFoodLogEntry({
      food: SAMPLE_FOOD_NULL_AND_ZERO,
      scaledResult: scaled100,
      dateKey: '2026-12-10',
      slotId: 'lunch',
    })
    expect(built.entryType).toBe('usda_food')
    expect(built.usdaFdcId).toBe(900001)
    expect(built.scaledNutrients.vitaminDUg).toBe(0)
    expect(built.scaledNutrients.folateUg).toBeNull()
    expect(built.unavailableNutrients).toContain('folateUg')
    expect(built.unavailableNutrients).not.toContain('vitaminDUg')

    const firstUpsert = upsertUsdaFoodLogEntries([], SAMPLE_FOOD_NULL_AND_ZERO, scaled100, {
      dateKey: '2026-12-10',
      slotId: 'lunch',
    })
    expect(firstUpsert.entries).toHaveLength(1)

    const secondUpsert = upsertUsdaFoodLogEntries(
      firstUpsert.entries,
      SAMPLE_FOOD_NULL_AND_ZERO,
      calculateScaledNutrients(SAMPLE_FOOD_NULL_AND_ZERO, 50),
      { dateKey: '2026-12-10', slotId: 'lunch' },
    )
    expect(secondUpsert.entries).toHaveLength(1)
    expect(secondUpsert.entries[0].amountGrams).toBe(150)
    expect(secondUpsert.entries[0].protein).toBe(13.3)
  })

  it('renders FoodExplorerSection, performs debounced search, opens 13-nutrient detail with custom grams, and compares up to 3 foods', async () => {
    const onAddToLog = vi.fn()
    const onAddToGrocery = vi.fn()

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <FoodExplorerSection
            onAddToLog={onAddToLog}
            onAddToGrocery={onAddToGrocery}
          />
        </I18nextProvider>,
      )
    })

    // Allow initial async searchFoods() lazy load to complete
    await vi.waitFor(() => {
      expect(container.textContent).toContain('Inspect nutrients')
    }, { timeout: 4000 })

    // Filter by category and search 'lentil'
    const searchInput = container.querySelector('input[type="search"]')
    await act(async () => {
      setInputValue(searchInput, 'lentil')
    })
    await flushSearchDebounce(320)

    await vi.waitFor(() => {
      expect(container.textContent.toLowerCase()).toContain('lentils')
    })

    // Add 3 foods to comparison, ensure 4th is blocked with limit notice
    const compareButtons = Array.from(container.querySelectorAll('button')).filter(
      (b) => b.textContent.trim() === 'Compare',
    )
    expect(compareButtons.length).toBeGreaterThanOrEqual(4)

    for (let i = 0; i < 4; i++) {
      await act(async () => {
        compareButtons[i].click()
      })
    }

    expect(container.textContent).toContain('Side-by-Side Food Comparison (3/3)')
    expect(container.textContent).toContain('Comparison tray holds up to 3 foods')

    // Change comparison serving weight to 150 g
    const compareSection = container.querySelector('section[aria-labelledby="nc-usda-compare-heading"]')
    const preset150 = Array.from(compareSection.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === '150 g',
    )
    await act(async () => {
      preset150.click()
    })
    expect(compareSection.textContent).toContain('Nutrient (150 g)')

    // Open Nutrition Detail Drawer for first food
    const inspectBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === 'Inspect nutrients',
    )
    await act(async () => {
      inspectBtn.click()
    })

    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog.textContent).toContain('USDA FDC ID')
    expect(dialog.textContent).toContain('Folate')
    expect(dialog.textContent).toContain('Vitamin D')

    // Recalculate with custom gram input = 200 g and trigger Add to Daily Log + Grocery
    const customGrams = dialog.querySelector('#nc-custom-grams-input')
    await act(async () => {
      setInputValue(customGrams, '200')
    })
    expect(dialog.textContent).toContain('200 g')

    const slotSelect = dialog.querySelector('#nc-usda-log-slot')
    await act(async () => {
      setSelectValue(slotSelect, 'dinner')
    })

    const addLogBtn = Array.from(dialog.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Add to Daily Log'),
    )
    const addGrocBtn = Array.from(dialog.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Add to Grocery'),
    )
    await act(async () => {
      addLogBtn.click()
      addGrocBtn.click()
    })

    expect(onAddToLog).toHaveBeenCalledTimes(1)
    expect(onAddToLog.mock.calls[0][1].amountGrams).toBe(200)
    expect(onAddToLog.mock.calls[0][2]).toBe('dinner')
    expect(onAddToGrocery).toHaveBeenCalledTimes(1)
    expect(onAddToGrocery.mock.calls[0][1]).toBe(200)
  })

  it('strictly displays Unavailable for null nutrients and 0 (measured) for measured zero in NutritionDetailDrawer', async () => {
    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <NutritionDetailDrawer
            food={SAMPLE_FOOD_NULL_AND_ZERO}
            isInComparison={false}
            canAddComparison
            onToggleCompare={vi.fn()}
            onAddToLog={vi.fn()}
            onAddToGrocery={vi.fn()}
            onClose={vi.fn()}
          />
        </I18nextProvider>,
      )
    })

    expect(container.textContent).toContain('Unavailable')
    expect(container.textContent).toContain('0 µg')
    expect(container.textContent).toContain('0 (measured)')
    expect(container.textContent).toContain('USDA FDC ID: 900001')

    // Select USDA portion (1 cup = 164 g) -> calories = 164 * 1.64 = 269 kcal
    const portionSelect = container.querySelector('#nc-usda-portion-select')
    await act(async () => {
      setSelectValue(portionSelect, 'p1')
    })
    expect(container.textContent).toContain('164 g')
    expect(container.textContent).toContain('269 kcal')
    expect(container.textContent).toContain('Unavailable')
  })
})
