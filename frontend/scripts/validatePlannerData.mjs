#!/usr/bin/env node
/**
 * Validates all NutriCare unified recipes, USDA ingredient catalog links, raw/cooked state
 * alignment, macro-energy consistency, derived allergen safety, and slot x diet coverage.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { evaluateRecipeHardEligibility } from '../src/services/planner/allergenDerivation.js'
import {
  getAllUnifiedRecipes,
  setRecipeRepositoryUsdaMap,
  validateRecipeRepositoryData,
} from '../src/services/planner/recipeRepository.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const usdaPath = path.resolve(__dirname, '../src/data/nutrition/usdaCuratedFoods.json')
const usdaJson = JSON.parse(fs.readFileSync(usdaPath, 'utf8'))

const byFdcId = new Map()
for (const food of usdaJson.foods) {
  byFdcId.set(food.fdcId, food)
}
setRecipeRepositoryUsdaMap(byFdcId)

const validation = validateRecipeRepositoryData()
const recipes = getAllUnifiedRecipes()

const SLOTS = ['breakfast', 'lunch', 'snack', 'dinner']
const DIETS = ['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian']

const coverageAfter = {}
for (const slot of SLOTS) {
  coverageAfter[slot] = {}
  for (const diet of DIETS) {
    coverageAfter[slot][diet] = recipes.filter(
      (r) =>
        r.nutrition?.isAutoPlanEligible &&
        r.slots.includes(slot) &&
        evaluateRecipeHardEligibility(r, { foodPreference: diet }).eligible,
    ).length
  }
}

console.log(
  JSON.stringify(
    {
      validation,
      coverageAfter,
    },
    null,
    2,
  ),
)

if (!validation.valid) {
  process.exit(1)
}
