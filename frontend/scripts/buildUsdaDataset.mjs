#!/usr/bin/env node
/**
 * NutriCare Phase 2A — Reproducible USDA FoodData Central ETL Pipeline
 *
 * Reads official USDA Foundation Foods (JSON) and SR Legacy (JSON) exports from
 * repo-root `.cache/usda-raw/extracted/` (never committed, never inside frontend/public),
 * normalizes records through `src/services/nutrition/nutritionNormaliser.js`,
 * selects ~2,000 globally useful whole-food & staple ingredients across all 12 food groups,
 * preserves raw vs. cooked distinctions and `null` for missing nutrients, and writes
 * compact normalized JSON to `src/data/nutrition/usdaCuratedFoods.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  NUTRITION_SCHEMA_VERSION,
  USDA_ATTRIBUTION,
  USDA_DATASET_METADATA,
} from '../src/services/nutrition/nutritionConstants.js';
import {
  deduplicateFoodRecords,
  normalizeUsdaFoodRecord,
} from '../src/services/nutrition/nutritionNormaliser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(FRONTEND_DIR, '..');
const EXTRACTED_DIR = path.join(REPO_ROOT, '.cache', 'usda-raw', 'extracted');
const OUTPUT_DIR = path.join(FRONTEND_DIR, 'src', 'data', 'nutrition');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'usdaCuratedFoods.json');

const TARGET_TOTAL_FOODS = 2000;

const ALLOWED_SR_LEGACY_CATEGORIES = new Set([
  'Cereal Grains and Pasta',
  'Legumes and Legume Products',
  'Vegetables and Vegetable Products',
  'Fruits and Fruit Juices',
  'Nut and Seed Products',
  'Dairy and Egg Products',
  'Finfish and Shellfish Products',
  'Poultry Products',
  'Beef Products',
  'Lamb, Veal, and Game Products',
  'Pork Products',
  'Fats and Oils',
  'Spices and Herbs',
]);

// Exclude branded/ultra-processed noise in SR Legacy so the curated set focuses on whole & staple foods
const EXCLUDED_DESCRIPTION_PATTERN =
  /\b(kraft|campbell|kellogg|general mills|nabisco|pillsbury|betty crocker|stouffer|tyson|hormel|oscar mayer|mcdonald|burger king|wendy|kentucky fried|taco bell|pizza hut|subway|domino|infant|babyfood|baby food|formula|artificial|imitation|frozen entree|frozen meal|tv dinner|fast foods|restaurant|shake n bake|hamburger helper|rice-a-roni|macaroni and cheese mix)\b/i;

// High-priority global staple terms across Indian, East/SE Asian, Mediterranean, African, Latin American, and Western diets
const GLOBAL_STAPLE_TERMS = [
  'rice',
  'millet',
  'sorghum',
  'barley',
  'oats',
  'wheat',
  'quinoa',
  'buckwheat',
  'amaranth',
  'cornmeal',
  'pasta',
  'lentil',
  'chickpea',
  'mung',
  'black gram',
  'pigeon pea',
  'kidney bean',
  'black bean',
  'soybean',
  'tofu',
  'tempeh',
  'cowpea',
  'split pea',
  'peanut',
  'groundnut',
  'almond',
  'walnut',
  'cashew',
  'sesame',
  'flaxseed',
  'chia',
  'pumpkin seed',
  'sunflower seed',
  'coconut',
  'spinach',
  'kale',
  'amaranth leaves',
  'okra',
  'eggplant',
  'cauliflower',
  'broccoli',
  'cabbage',
  'carrot',
  'tomato',
  'onion',
  'garlic',
  'ginger',
  'sweet potato',
  'potato',
  'pumpkin',
  'bitter gourd',
  'zucchini',
  'bell pepper',
  'mushroom',
  'peas, green',
  'banana',
  'mango',
  'apple',
  'orange',
  'papaya',
  'guava',
  'pomegranate',
  'avocado',
  'berries',
  'grape',
  'dates',
  'milk',
  'yogurt',
  'cheese',
  'egg',
  'butter',
  'olive oil',
  'sesame oil',
  'canola oil',
  'sunflower oil',
  'coconut oil',
  'mustard',
  'salmon',
  'mackerel',
  'sardine',
  'tuna',
  'shrimp',
  'cod',
  'tilapia',
  'chicken',
  'turkey',
  'turmeric',
  'cumin',
  'coriander',
  'cinnamon',
  'cardamom',
  'fenugreek',
];

function scoreFoodRecord(item) {
  let score = 0;
  const desc = item.originalDescription.toLowerCase();

  // Count how many canonical nutrients are populated
  const populatedCount = Object.values(item.nutrientsPer100g).filter((v) => v !== null).length;
  score += populatedCount * 2;

  // Prefer foods with defined household portions
  if (item.portions.length > 0) score += 4;

  // Prefer global culinary staples & basic ingredients
  for (const term of GLOBAL_STAPLE_TERMS) {
    if (desc.includes(term)) {
      score += 18;
      break;
    }
  }

  // Prefer clean raw, boiled, cooked, dried, roasted staples over salted/sauce/breaded variants
  if (desc.includes('without salt') || desc.includes('raw') || desc.includes('boiled') || desc.includes('steamed')) {
    score += 10;
  }
  if (desc.includes('breaded') || desc.includes('battered') || desc.includes('gravy') || desc.includes('with sauce')) {
    score -= 12;
  }
  // Slightly prefer concise descriptions over ultra-niche USDA sub-cuts
  if (desc.length <= 55) score += 5;
  if (desc.length > 90) score -= 5;

  return score;
}

function loadJsonFile(prefix) {
  if (!fs.existsSync(EXTRACTED_DIR)) {
    throw new Error(
      `Missing extracted USDA dataset directory: ${EXTRACTED_DIR}\n` +
        `Download and extract FoodData Central Foundation Foods and SR Legacy JSON zips into .cache/usda-raw/extracted/ first.`
    );
  }
  const files = fs.readdirSync(EXTRACTED_DIR);
  const match = files.find((f) => f.toLowerCase().includes(prefix) && f.endsWith('.json'));
  if (!match) {
    throw new Error(`Could not find JSON file matching "${prefix}" in ${EXTRACTED_DIR}`);
  }
  const fullPath = path.join(EXTRACTED_DIR, match);
  console.log(`Reading ${match}...`);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function buildCuratedDataset() {
  const foundationRaw = loadJsonFile('foundation');
  const srLegacyRaw = loadJsonFile('sr_legacy');

  const foundationList = Array.isArray(foundationRaw.FoundationFoods)
    ? foundationRaw.FoundationFoods
    : [];
  const srLegacyList = Array.isArray(srLegacyRaw.SRLegacyFoods)
    ? srLegacyRaw.SRLegacyFoods
    : [];

  console.log(
    `Loaded raw records: Foundation=${foundationList.length}, SR Legacy=${srLegacyList.length}`
  );

  // 1. Normalize all valid Foundation Foods (filter out ultra-processed restaurant entries if any)
  const foundationNormalized = [];
  for (const raw of foundationList) {
    if (raw.foodCategory?.description === 'Restaurant Foods') continue;
    const item = normalizeUsdaFoodRecord(raw, { source: 'usda_foundation' });
    if (item) foundationNormalized.push(item);
  }

  // Track Foundation normalized names to avoid near-exact duplicates from SR Legacy
  const seenNames = new Set(foundationNormalized.map((f) => f.name.toLowerCase()));

  // 2. Filter & normalize SR Legacy records across whole-food global categories
  const srLegacyCandidates = [];
  for (const raw of srLegacyList) {
    const rawCat = raw.foodCategory?.description || '';
    if (!ALLOWED_SR_LEGACY_CATEGORIES.has(rawCat)) continue;
    const desc = String(raw.description || '');
    if (EXCLUDED_DESCRIPTION_PATTERN.test(desc)) continue;

    const item = normalizeUsdaFoodRecord(raw, { source: 'usda_sr_legacy' });
    if (!item) continue;
    if (seenNames.has(item.name.toLowerCase())) continue;

    srLegacyCandidates.push(item);
  }

  // 3. Score and allocate balanced representation across all food categories up to TARGET_TOTAL_FOODS
  const remainingSlots = Math.max(0, TARGET_TOTAL_FOODS - foundationNormalized.length);
  const byCategory = new Map();
  for (const item of srLegacyCandidates) {
    if (!byCategory.has(item.category)) byCategory.set(item.category, []);
    byCategory.get(item.category).push({ item, score: scoreFoodRecord(item) });
  }

  for (const entries of byCategory.values()) {
    entries.sort((a, b) => b.score - a.score || a.item.fdcId - b.item.fdcId);
  }

  // Round-robin pick across categories after sorting by relevance score so grains, millets,
  // pulses, veggies, fruits, nuts, dairy, fish, meats, oils, and spices are all well represented.
  const categoryCaps = {
    rice_millets: 120,
    grains_cereals: 190,
    pulses_legumes: 210,
    vegetables: 280,
    fruits: 220,
    nuts_seeds: 120,
    dairy_eggs: 170,
    fish_seafood: 200,
    poultry_meat: 210,
    oils_fats: 80,
    herbs_spices_other: 90,
  };

  const selectedSrLegacy = [];
  const categoryCounts = new Map();
  let addedInPass = true;

  while (selectedSrLegacy.length < remainingSlots && addedInPass) {
    addedInPass = false;
    for (const [category, entries] of byCategory.entries()) {
      if (selectedSrLegacy.length >= remainingSlots) break;
      const used = categoryCounts.get(category) || 0;
      const cap = categoryCaps[category] || 150;
      if (used >= cap || used >= entries.length) continue;
      selectedSrLegacy.push(entries[used].item);
      categoryCounts.set(category, used + 1);
      addedInPass = true;
    }
  }

  // If any slots remain because a category hit cap, fill sequentially from highest-scoring remaining items
  if (selectedSrLegacy.length < remainingSlots) {
    const pickedIds = new Set(selectedSrLegacy.map((i) => i.fdcId));
    const leftovers = [];
    for (const entries of byCategory.values()) {
      for (const entry of entries) {
        if (!pickedIds.has(entry.item.fdcId)) leftovers.push(entry);
      }
    }
    leftovers.sort((a, b) => b.score - a.score || a.item.fdcId - b.item.fdcId);
    for (const entry of leftovers) {
      if (selectedSrLegacy.length >= remainingSlots) break;
      selectedSrLegacy.push(entry.item);
    }
  }

  const combined = deduplicateFoodRecords([...foundationNormalized, ...selectedSrLegacy]);
  combined.sort((a, b) => a.name.localeCompare(b.name));

  // Verify category breakdown
  const statsByCategory = {};
  const statsBySource = {};
  const statsByPrepState = {};
  for (const f of combined) {
    statsByCategory[f.category] = (statsByCategory[f.category] || 0) + 1;
    statsBySource[f.source] = (statsBySource[f.source] || 0) + 1;
    statsByPrepState[f.prepState] = (statsByPrepState[f.prepState] || 0) + 1;
  }

  const payload = {
    schemaVersion: NUTRITION_SCHEMA_VERSION,
    attribution: USDA_ATTRIBUTION,
    generatedAt: new Date().toISOString(),
    sources: {
      foundation: {
        dataType: USDA_DATASET_METADATA.foundation.dataType,
        dataYear: USDA_DATASET_METADATA.foundation.dataYear,
      },
      sr_legacy: {
        dataType: USDA_DATASET_METADATA.sr_legacy.dataType,
        dataYear: USDA_DATASET_METADATA.sr_legacy.dataYear,
      },
    },
    totalFoods: combined.length,
    foods: combined,
  };

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const jsonText = JSON.stringify(payload);
  fs.writeFileSync(OUTPUT_FILE, jsonText, 'utf8');

  const gzipBuffer = zlib.gzipSync(jsonText, { level: 9 });

  console.log('\n--- NutriCare USDA ETL Summary ---');
  console.log('Output file:', OUTPUT_FILE);
  console.log('Total normalized foods:', combined.length);
  console.log('By source:', statsBySource);
  console.log('By category:', statsByCategory);
  console.log('By prepState:', statsByPrepState);
  console.log(`Raw JSON size: ${(Buffer.byteLength(jsonText) / 1024).toFixed(1)} KB`);
  console.log(`Gzipped size: ${(gzipBuffer.length / 1024).toFixed(1)} KB`);
}

buildCuratedDataset();
