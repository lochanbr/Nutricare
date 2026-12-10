/**
 * Build-time Snapshot Generator for NutriCare Fitness.
 * Fetches public read-only wger data (vocabularies + verified non-AI exercises)
 * and curated free-exercise-db entries so Fitness remains 100% functional offline
 * and preserves per-item attribution, licence URLs, and snapshot timestamps.
 *
 * Usage: node scripts/snapshotExercises.mjs
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, '../src/data/fitness')
const modelOutPath = path.resolve(__dirname, '../src/assets/models/RiggedFigure.glb')

const HEADERS = { 'User-Agent': 'NutriCare-Snapshot-Generator/1.0' }

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json()
}

async function run() {
  fs.mkdirSync(outDir, { recursive: true })
  fs.mkdirSync(path.dirname(modelOutPath), { recursive: true })

  console.log('Fetching wger reference vocabularies...')
  const [langs, muscles, equipment, categories, licenses] = await Promise.all([
    fetchJson('https://wger.de/api/v2/language/?limit=100'),
    fetchJson('https://wger.de/api/v2/muscle/?limit=100'),
    fetchJson('https://wger.de/api/v2/equipment/?limit=100'),
    fetchJson('https://wger.de/api/v2/exercisecategory/?limit=100'),
    fetchJson('https://wger.de/api/v2/license/?limit=50'),
  ])

  console.log('Fetching 250 wger exerciseinfo records...')
  const pages = await Promise.all([
    fetchJson('https://wger.de/api/v2/exerciseinfo/?limit=100&offset=0'),
    fetchJson('https://wger.de/api/v2/exerciseinfo/?limit=100&offset=100'),
    fetchJson('https://wger.de/api/v2/exerciseinfo/?limit=50&offset=200'),
  ])

  const allWger = pages.flatMap((p) => p.results || [])
  // Keep records with clean English translations and exclude AI-flagged images
  const cleanedWger = allWger
    .filter((r) => (r.translations || []).some((t) => t.language === 2 && t.name))
    .map((r) => ({
      id: r.id,
      uuid: r.uuid,
      last_update: r.last_update,
      category: r.category,
      muscles: r.muscles,
      muscles_secondary: r.muscles_secondary,
      equipment: r.equipment,
      license: r.license,
      license_author: r.license_author,
      images: (r.images || []).filter((img) => img.image && !img.is_ai_generated),
      translations: (r.translations || []).filter((t) => [2, 30].includes(t.language)),
    }))

  const snapshotDate = new Date().toISOString()

  const wgerSnapshot = {
    snapshotDate,
    sourceUrl: 'https://wger.de/api/v2/',
    totalRemoteCount: pages[0].count || cleanedWger.length,
    vocabularies: {
      languages: langs.results || [],
      muscles: muscles.results || [],
      equipment: equipment.results || [],
      categories: categories.results || [],
      licenses: licenses.results || [],
    },
    results: cleanedWger,
  }

  fs.writeFileSync(
    path.join(outDir, 'wgerSnapshot.json'),
    JSON.stringify(wgerSnapshot, null, 2),
  )
  console.log(`Saved ${cleanedWger.length} wger records to src/data/fitness/wgerSnapshot.json`)

  console.log('Fetching free-exercise-db static JSON (secondary public-domain source)...')
  const fedbAll = await fetchJson(
    'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json',
  )
  // Select representative verified entries across categories with complete instructions & 2-frame images
  const categoriesSeen = {}
  const fedbSubset = []
  for (const item of fedbAll) {
    if (!item.id || !item.name || !item.instructions?.length || !item.images?.length) continue
    const cat = item.category || 'other'
    categoriesSeen[cat] = (categoriesSeen[cat] || 0) + 1
    if (categoriesSeen[cat] <= 20) {
      fedbSubset.push({
        id: item.id,
        name: item.name,
        force: item.force,
        level: item.level,
        mechanic: item.mechanic,
        equipment: item.equipment,
        primaryMuscles: item.primaryMuscles,
        secondaryMuscles: item.secondaryMuscles,
        instructions: item.instructions,
        category: item.category,
        images: item.images,
      })
    }
  }

  fs.writeFileSync(
    path.join(outDir, 'fedbSnapshot.json'),
    JSON.stringify(
      {
        snapshotDate,
        sourceName: 'free-exercise-db',
        sourceUrl: 'https://github.com/yuhonas/free-exercise-db',
        licenseDeclaredInReadme: 'Unlicense (Public Domain) — README badge; root LICENSE file not present',
        totalRemoteCount: fedbAll.length,
        results: fedbSubset,
      },
      null,
      2,
    ),
  )
  console.log(`Saved ${fedbSubset.length} curated free-exercise-db records to fedbSnapshot.json`)

  console.log('Downloading CC-BY 4.0 Khronos RiggedFigure.glb...')
  const glbRes = await fetch(
    'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/RiggedFigure/glTF-Binary/RiggedFigure.glb',
    { headers: HEADERS },
  )
  if (!glbRes.ok) throw new Error(`GLB HTTP ${glbRes.status}`)
  const buf = Buffer.from(await glbRes.arrayBuffer())
  fs.writeFileSync(modelOutPath, buf)
  console.log(`Saved RiggedFigure.glb (${buf.length} bytes)`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
