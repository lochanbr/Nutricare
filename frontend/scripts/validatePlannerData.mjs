#!/usr/bin/env node
/**
 * Validates all NutriCare unified recipes, USDA ingredient catalog links, raw/cooked state
 * alignment, macro-energy consistency, derived allergen safety, slot x diet coverage,
 * image asset/MD5 integrity, nutrition provenance, and global 196-country coverage.
 *
 * Pass `--strict` to enforce zero Stage 6A.2 schema/image/country audit failures.
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WORLD_COUNTRIES } from '../src/data/countriesData.js'
import { resolveCountryCuisineAffinity } from '../src/data/planner/cuisineRegions.js'
import { ACCURATE_IMAGE_AUDIT, getImageAuditRecord } from '../src/data/planner/imageManifest.js'
import { INGREDIENT_CATALOG } from '../src/data/planner/ingredientCatalog.js'
import { evaluateRecipeHardEligibility } from '../src/services/planner/allergenDerivation.js'
import {
  validateCountryCoverage,
  validateImageSystemIntegrity,
  validateRecipeCollection,
} from '../src/services/planner/plannerValidators.js'
import {
  getAllUnifiedRecipes,
  setRecipeRepositoryUsdaMap,
  validateRecipeRepositoryData,
} from '../src/services/planner/recipeRepository.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const strictMode = process.argv.includes('--strict')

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

// Parse MEAL_IMAGES keys + MD5s safely without loading Vite binary imports in Node
const mealImagesPath = path.resolve(__dirname, '../src/data/mealImages.js')
const mealImagesSrc = fs.readFileSync(mealImagesPath, 'utf8')
const mealImagesKeys = Array.from(mealImagesSrc.matchAll(/^\s{2}([a-z0-9_]+):\s*\{/gm)).map((m) => m[1])
const mealImageSet = new Set(mealImagesKeys)

const mealsAssetDir = path.resolve(__dirname, '../src/assets/meals')
const md5ByFilename = {}
for (const file of fs.readdirSync(mealsAssetDir)) {
  if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue
  const buf = fs.readFileSync(path.join(mealsAssetDir, file))
  md5ByFilename[file] = crypto.createHash('md5').update(buf).digest('hex').toUpperCase()
}

const nodeResolveImage = (recipe) => {
  const audit = getImageAuditRecord(recipe)
  if (!audit || !mealImageSet.has(recipe.imageKey)) {
    return { src: null, isFallback: true }
  }
  return { src: `asset://${recipe.imageKey}`, isFallback: false }
}

const schemaAudit = validateRecipeCollection(recipes, {
  ingredientCatalog: INGREDIENT_CATALOG,
  usdaByFdcId: byFdcId,
})
const imageAudit = validateImageSystemIntegrity({
  recipes,
  imageAuditMap: ACCURATE_IMAGE_AUDIT,
  mealImagesKeys,
  resolveImageFn: nodeResolveImage,
  md5ByFilename,
  allowedMd5DuplicateGroups: [],
})
const countryAudit = validateCountryCoverage(WORLD_COUNTRIES, (code, region) =>
  resolveCountryCuisineAffinity(code, region),
)

const phase1Audit = {
  schemaAudit: {
    valid: schemaAudit.valid,
    issueCount: schemaAudit.issues.length,
    issues: schemaAudit.issues,
    singleStepCount: schemaAudit.singleStepCount,
    provenanceCounts: schemaAudit.provenanceCounts,
  },
  imageAudit: {
    valid: imageAudit.valid,
    issueCount: imageAudit.issues.length,
    verifiedPhotoCount: imageAudit.verifiedPhotoCount,
    fallbackCount: imageAudit.fallbackCount,
    orphanCount: imageAudit.orphanAuditEntries.length,
    duplicateMd5Groups: imageAudit.duplicateMd5Groups,
    issues: imageAudit.issues,
  },
  countryAudit: {
    valid: countryAudit.valid,
    totalCountries: countryAudit.totalCountries,
    layerCounts: countryAudit.layerCounts,
    fallbackCount: countryAudit.fallbackCount,
    issueCount: countryAudit.issues.length,
  },
}

console.log(
  JSON.stringify(
    {
      validation,
      coverageAfter,
      phase1Audit,
    },
    null,
    2,
  ),
)

const strictValid = schemaAudit.valid && imageAudit.valid && countryAudit.valid
if (!validation.valid || (strictMode && !strictValid)) {
  process.exit(1)
}
