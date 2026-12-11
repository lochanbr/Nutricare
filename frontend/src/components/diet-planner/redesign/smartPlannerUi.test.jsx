// @vitest-environment jsdom
globalThis.IS_REACT_ACT_ENVIRONMENT = true
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mockNavigate = vi.fn()
const mockSetSearchParams = vi.fn()

vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  NavLink: ({ children, to, className, ...props }) => (
    <a
      href={to}
      className={typeof className === 'function' ? className({ isActive: false }) : className}
      {...props}
    >
      {children}
    </a>
  ),
  Outlet: () => <div data-testid="mock-outlet" />,
  useNavigate: () => mockNavigate,
  useSearchParams: () => [new URLSearchParams(), mockSetSearchParams],
}))

vi.mock('lucide-react', () => {
  const icons = [
    'Activity',
    'AlertTriangle',
    'Apple',
    'ArrowLeft',
    'ArrowLeftRight',
    'ArrowRight',
    'ArrowUpRight',
    'BarChart3',
    'Beef',
    'BookOpen',
    'Calendar',
    'Carrot',
    'Check',
    'ChevronDown',
    'ChevronUp',
    'Clock',
    'Coffee',
    'Compass',
    'Copy',
    'Database',
    'Droplets',
    'Dumbbell',
    'Egg',
    'Eye',
    'Fish',
    'Globe',
    'Globe2',
    'Info',
    'LayoutGrid',
    'Lock',
    'Menu',
    'Minus',
    'Moon',
    'Nut',
    'Plus',
    'RefreshCw',
    'RotateCcw',
    'ScanSearch',
    'Search',
    'ShieldAlert',
    'ShieldCheck',
    'ShoppingBasket',
    'SlidersHorizontal',
    'Sparkles',
    'Sprout',
    'Sun',
    'Trash2',
    'Undo2',
    'Unlock',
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

vi.mock('../../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: () => false,
}))

import i18n from '../../../i18n'
import { GlobalUserProvider } from '../../../context/GlobalUserContext'
import { SmartPlannerProvider } from '../../../context/SmartPlannerContext'
import { clearInMemoryPlannerSession } from '../../../context/smartPlannerStore'
import { useGlobalUser } from '../../../hooks/useGlobalUser'
import { useSmartPlanner } from '../../../hooks/useSmartPlanner'
import { OverviewTab } from './tabs/OverviewTab'
import { WeeklyPlanTab } from './tabs/WeeklyPlanTab'
import { GroceryPlannerTab } from './tabs/GroceryPlannerTab'
import { PlannerSettingsDrawer } from './PlannerSettingsDrawer'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const LOCALES_ROOT = path.resolve(__dirname, '../../../i18n/locales')
const REDESIGN_ROOT = __dirname

function DashboardSyncSpy() {
  const { dashboardTracking, globalUserProfile } = useGlobalUser()
  const { recipesReady, targets, settingsOpen, setSettingsOpen, plan } = useSmartPlanner()
  return (
    <div>
      <span data-testid="recipes-ready">{String(recipesReady)}</span>
      <span data-testid="has-plan">{String(Boolean(plan))}</span>
      <span data-testid="target-kcal">{String(targets?.dailyTargetKcal || 0)}</span>
      <span data-testid="user-country">{globalUserProfile.countryCode || 'none'}</span>
      <span data-testid="dashboard-meal-count">
        {String((dashboardTracking?.mealEntries || []).length)}
      </span>
      <span data-testid="dashboard-meal-names">
        {(dashboardTracking?.mealEntries || []).map((m) => m.name).join('|')}
      </span>
      <button type="button" data-testid="open-settings-btn" onClick={() => setSettingsOpen(true)}>
        OpenSettingsSpy
      </button>
      <PlannerSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

function walkFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full))
    } else if (entry.name.endsWith('.jsx') && !entry.name.endsWith('.test.jsx')) {
      results.push(full)
    }
  }
  return results
}

function getByDotPath(obj, dotPath) {
  return dotPath.split('.').reduce((acc, part) => (acc && part in acc ? acc[part] : undefined), obj)
}

function clickEl(el) {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

async function flushUi(ms = 80) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms))
  })
}

async function waitForRecipesReady(container) {
  for (let i = 0; i < 40; i += 1) {
    const readyEl = container.querySelector('[data-testid="recipes-ready"]')
    if (readyEl?.textContent === 'true') return
    await flushUi(50)
  }
  throw new Error('Timed out waiting for recipesReady === true')
}

describe('Smart Weekly Nutrition Planner UI & Localization Integration', () => {
  let container
  let root

  beforeEach(async () => {
    localStorage.clear()
    clearInMemoryPlannerSession()
    await i18n.changeLanguage('en')
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    window.scrollTo = vi.fn()
  })

  afterEach(async () => {
    await act(async () => {
      root.unmount()
    })
    container.remove()
    localStorage.clear()
    clearInMemoryPlannerSession()
    await i18n.changeLanguage('en')
  })

  it('has complete non-empty smartPlanner translation keys across all 6 languages for every UI key used', () => {
    const redesignFiles = walkFiles(REDESIGN_ROOT)
    const staticKeyRegex = /['"]diet:(smartPlanner\.[A-Za-z0-9_.]+[A-Za-z0-9_])['"]/g
    const referencedKeys = new Set()

    for (const filePath of redesignFiles) {
      const code = fs.readFileSync(filePath, 'utf8')
      let match
      while ((match = staticKeyRegex.exec(code)) !== null) {
        referencedKeys.add(match[1])
      }
    }

    expect(referencedKeys.size).toBeGreaterThan(40)

    const langs = ['en', 'kn', 'hi', 'ta', 'te', 'ml']
    for (const lang of langs) {
      const jsonPath = path.join(LOCALES_ROOT, lang, 'diet.json')
      const bundle = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
      for (const key of referencedKeys) {
        const val = getByDotPath(bundle, key)
        expect(typeof val, `Missing or non-string ${lang}:${key}`).toBe('string')
        expect(val.trim().length, `Empty ${lang}:${key}`).toBeGreaterThan(0)
      }
    }
  })

  it('generates a 7-day plan, syncs completed meals to Dashboard, locks/regenerates day, swaps with undo, adjusts portion, toggles hideCalories, and populates Grocery list', async () => {
    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <GlobalUserProvider>
            <SmartPlannerProvider>
              <DashboardSyncSpy />
              <OverviewTab />
              <WeeklyPlanTab />
              <GroceryPlannerTab />
            </SmartPlannerProvider>
          </GlobalUserProvider>
        </I18nextProvider>,
      )
    })

    await waitForRecipesReady(container)

    // 1. First-time user clicks Generate my week
    const genBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Generate my week'),
    )
    expect(genBtn).toBeTruthy()
    clickEl(genBtn)
    await flushUi(80)

    expect(container.querySelector('[data-testid="has-plan"]').textContent).toBe('true')
    const slotCards = container.querySelectorAll('article')
    expect(slotCards.length).toBeGreaterThanOrEqual(4)

    // 2. Mark Monday Breakfast completed -> syncs immediately to GlobalUserContext Dashboard tracking
    const firstMarkBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Mark as Completed'),
    )
    expect(firstMarkBtn).toBeTruthy()
    clickEl(firstMarkBtn)
    await flushUi(40)
    expect(Number(container.querySelector('[data-testid="dashboard-meal-count"]').textContent)).toBe(1)

    // Toggle off -> removed cleanly
    const completedToggleBtn = Array.from(slotCards[0].querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-pressed') === 'true' && b.textContent.includes('Completed'),
    )
    expect(completedToggleBtn).toBeTruthy()
    clickEl(completedToggleBtn)
    await flushUi(40)
    expect(Number(container.querySelector('[data-testid="dashboard-meal-count"]').textContent)).toBe(0)

    // 3. Lock Monday Breakfast -> confirm day regeneration preserves it
    const firstTitle = slotCards[0].querySelector('h3').textContent
    const lockBtn = Array.from(slotCards[0].querySelectorAll('button')).find((b) =>
      b.textContent.trim() === 'Lock',
    )
    expect(lockBtn).toBeTruthy()
    clickEl(lockBtn)
    await flushUi(20)
    expect(lockBtn.getAttribute('aria-pressed')).toBe('true')

    const regenDayBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Regenerate day'),
    )
    clickEl(regenDayBtn)
    await flushUi(20)
    const confirmBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === 'Confirm',
    )
    expect(confirmBtn).toBeTruthy()
    clickEl(confirmBtn)
    await flushUi(60)
    expect(container.querySelectorAll('article')[0].querySelector('h3').textContent).toBe(firstTitle)

    // 4. Open Replace Meal sheet -> pick alternative -> Undo restores original
    const replaceBtn = Array.from(container.querySelectorAll('article')[0].querySelectorAll('button')).find(
      (b) => b.textContent.includes('Replace Meal'),
    )
    clickEl(replaceBtn)
    await flushUi(40)
    const chooseBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Select meal'),
    )
    expect(chooseBtn).toBeTruthy()
    clickEl(chooseBtn)
    await flushUi(40)
    const swappedTitle = container.querySelectorAll('article')[0].querySelector('h3').textContent
    expect(swappedTitle).not.toBe(firstTitle)

    const undoBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === 'Undo',
    )
    expect(undoBtn).toBeTruthy()
    clickEl(undoBtn)
    await flushUi(40)
    expect(container.querySelectorAll('article')[0].querySelector('h3').textContent).toBe(firstTitle)

    // 5. Increase portion multiplier past 1.5x -> gentle notice shows
    const plusBtn = container.querySelectorAll('article')[0].querySelector(
      'button[aria-label^="Increase portion"]',
    )
    expect(plusBtn).toBeTruthy()
    clickEl(plusBtn)
    clickEl(plusBtn)
    clickEl(plusBtn)
    await flushUi(40)
    expect(container.textContent).toContain('Moved beyond typical auto range')

    // 6. Hide Calories safeguard hides kcal numbers in UI while retaining protein/fibre cues
    clickEl(container.querySelector('[data-testid="open-settings-btn"]'))
    await flushUi(30)
    const hideLabel = Array.from(container.querySelectorAll('label')).find((l) =>
      l.textContent.includes('Hide calorie numbers'),
    )
    expect(hideLabel).toBeTruthy()
    const hideCheckbox = hideLabel.querySelector('input[type="checkbox"]')
    clickEl(hideCheckbox)
    await flushUi(30)
    expect(container.querySelectorAll('article')[0].textContent).not.toContain('kcal')

    // 7. Grocery tab receives consolidated items and lets users check & clear items
    const groceryCheckboxes = Array.from(
      container.querySelectorAll('ul li input[type="checkbox"]'),
    )
    expect(groceryCheckboxes.length).toBeGreaterThan(3)
    clickEl(groceryCheckboxes[0])
    await flushUi(30)
    expect(container.textContent).toContain('Clear checked')

    // 8. Language switching to Kannada updates UI text and transparently shows "Shown in English" on recipes
    await act(async () => {
      await i18n.changeLanguage('kn')
    })
    await flushUi(40)
    const knNotice = i18n.t('diet:smartPlanner.card.shownInEnglish', { lng: 'kn' })
    expect(knNotice).toMatch(/[\u0C80-\u0CFF]/)
    expect(container.textContent).toContain(knNotice)
  })
})
