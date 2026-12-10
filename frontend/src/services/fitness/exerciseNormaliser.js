/**
 * Pure Normalisation Layer converting wger, free-exercise-db, and legacy NutriCare records
 * into the unified NutriCare Exercise model.
 * Never invents missing descriptions, instructions, images, or source-provided difficulty.
 */

import {
  CATEGORY_MAP,
  deriveEnvironmentSuitability,
  inferMovementPattern,
  mapRawEquipment,
  mapRawMuscle,
} from '../../data/fitness/taxonomies.js'
import { assignNutriCareDifficulty } from '../../data/fitness/rulesConfig.js'
import { extractSafeInstructions } from '../../utils/fitness/htmlSanitizer.js'
import { FEDB_IMAGE_BASE } from './fedbLoader.js'

function computeCompleteness({ instructions, rawImages, primaryMuscles, equipment }) {
  const hasDescription = Array.isArray(instructions) && instructions.length > 0
  const hasImage = Array.isArray(rawImages) && rawImages.length > 0
  const hasMuscles = Array.isArray(primaryMuscles) && primaryMuscles.length > 0
  const hasEquipment = Array.isArray(equipment) && equipment.length > 0

  const missing = []
  if (!hasDescription) missing.push('instructions')
  if (!hasImage) missing.push('image')
  if (!hasMuscles) missing.push('muscles')
  if (!hasEquipment) missing.push('equipment')

  const score =
    (hasDescription ? 0.35 : 0) +
    (hasImage ? 0.3 : 0) +
    (hasMuscles ? 0.2 : 0) +
    (hasEquipment ? 0.15 : 0)

  return {
    hasDescription,
    hasImage,
    hasMuscles,
    hasEquipment,
    score: Math.round(score * 100),
    missing,
  }
}

function resolveWgerLanguageId(vocabLanguages = [], targetLangCode = 'en') {
  const hit = (vocabLanguages || []).find(
    (l) => String(l.short_name || '').toLowerCase() === String(targetLangCode || 'en').toLowerCase(),
  )
  return hit ? hit.id : null
}

/**
 * Normalises a single wger `/api/v2/exerciseinfo/` record.
 */
export function normaliseWgerExercise(raw, { vocab = {}, uiLanguage = 'en', snapshotVersion = null } = {}) {
  if (!raw || !raw.id) return null

  const translations = Array.isArray(raw.translations) ? raw.translations : []
  const enLangId = resolveWgerLanguageId(vocab.languages, 'en') ?? 2
  const uiLangId = resolveWgerLanguageId(vocab.languages, uiLanguage)

  const uiTrans =
    uiLangId != null
      ? translations.find((t) => t.language === uiLangId && t.name?.trim())
      : null
  const enTrans =
    translations.find((t) => t.language === enLangId && t.name?.trim()) ||
    translations.find((t) => t.name?.trim())

  const chosen = uiTrans || enTrans
  if (!chosen || !chosen.name?.trim()) return null

  const contentLangObj = (vocab.languages || []).find((l) => l.id === chosen.language)
  const contentLanguage = contentLangObj?.short_name || (chosen.language === 2 ? 'en' : 'unknown')
  const isTranslatedToUiLanguage =
    String(contentLanguage).toLowerCase() === String(uiLanguage || 'en').toLowerCase()

  const rawDesc = chosen.description || enTrans?.description || ''
  const instructions = extractSafeInstructions(rawDesc)
  const rawCategoryName = raw.category?.name || ''
  const normCategory = CATEGORY_MAP[rawCategoryName.toLowerCase()] || 'full_body'

  const primaryMuscles = [
    ...new Set(
      (raw.muscles || [])
        .map((m) => mapRawMuscle(m.name_en || m.name))
        .filter(Boolean),
    ),
  ]
  const secondaryMuscles = [
    ...new Set(
      (raw.muscles_secondary || [])
        .map((m) => mapRawMuscle(m.name_en || m.name))
        .filter((m) => m && !primaryMuscles.includes(m)),
    ),
  ]

  const equipment = [
    ...new Set(
      (raw.equipment || []).map((eq) => mapRawEquipment(eq.name)).filter(Boolean),
    ),
  ]
  const safeEquipment = equipment.length > 0 ? equipment : ['no_equipment']
  const environment = deriveEnvironmentSuitability(safeEquipment)

  const movementPattern = inferMovementPattern(chosen.name, normCategory, primaryMuscles)
  const exerciseType =
    normCategory === 'cardio'
      ? 'cardio'
      : normCategory === 'flexibility'
        ? 'stretching'
        : normCategory === 'mobility'
          ? 'mobility'
          : normCategory === 'recovery'
            ? 'warmup'
            : 'strength'

  const { difficulty, difficultySource } = assignNutriCareDifficulty({
    name: chosen.name,
    equipment: safeEquipment,
    movementPattern,
  })

  // Filter out AI-generated images explicitly; resolve licence metadata per image
  const licenseList = vocab.licenses || []
  const resolveLic = (licVal) => {
    if (!licVal) return null
    if (typeof licVal === 'object') return licVal
    return licenseList.find((l) => l.id === licVal) || null
  }

  const rawImages = (raw.images || [])
    .filter((img) => img && img.image && !img.is_ai_generated)
    .map((img) => {
      const licObj = resolveLic(img.license)
      return {
        url: img.image,
        thumbnailUrl: img.thumbnails?.medium || img.thumbnails?.small || img.image,
        isMain: Boolean(img.is_main),
        author: img.license_author || raw.license_author || 'wger contributor',
        licenseName: licObj?.short_name || 'Creative Commons (wger)',
        licenseUrl: licObj?.url || 'https://wger.de/',
        sourceUrl: `https://wger.de/en/exercise/${raw.id}/view/`,
      }
    })

  const rawLicense = resolveLic(raw.license)
  const aliases = Array.isArray(chosen.aliases)
    ? chosen.aliases.map((a) => (typeof a === 'string' ? a : a?.alias)).filter(Boolean)
    : []

  const muscleDiagramUrls = {
    front: (raw.muscles || [])
      .filter((m) => m.is_front && m.image_url_main)
      .map((m) => m.image_url_main),
    back: (raw.muscles || [])
      .filter((m) => !m.is_front && m.image_url_main)
      .map((m) => m.image_url_main),
  }

  return {
    id: `wger:${raw.id}`,
    source: 'wger',
    sources: ['wger'],
    name: chosen.name.trim(),
    nameLanguage: contentLanguage,
    aliases,
    instructions,
    contentLanguage,
    isTranslatedToUiLanguage,
    category: normCategory,
    rawCategory: rawCategoryName || 'General',
    primaryMuscles,
    secondaryMuscles,
    equipment: safeEquipment,
    environment,
    difficulty,
    difficultySource,
    movementPattern,
    exerciseType,
    isYouthFriendly:
      difficulty === 'beginner' &&
      !safeEquipment.includes('barbell') &&
      !safeEquipment.includes('gym_machine'),
    rawImages,
    muscleDiagramUrls,
    licence: {
      name: rawLicense?.short_name || 'CC-BY-SA (wger)',
      url: rawLicense?.url || 'https://creativecommons.org/licenses/by-sa/4.0/',
      author: raw.license_author || chosen.license_author || 'wger community contributor',
      sourceUrl: `https://wger.de/en/exercise/${raw.id}/view/`,
      derivativeSource: 'wger Open Source Exercise Database (https://wger.de/api/v2/)',
    },
    completeness: computeCompleteness({
      instructions,
      rawImages,
      primaryMuscles,
      equipment: safeEquipment,
    }),
    sourceFetchedAt: new Date().toISOString(),
    snapshotVersion,
  }
}

/**
 * Normalises a single `free-exercise-db` entry as a labelled secondary source.
 */
export function normaliseFedbExercise(raw, { snapshotVersion = null } = {}) {
  if (!raw || !raw.id || !raw.name) return null

  const instructions = extractSafeInstructions(raw.instructions || [])
  const rawCategory = String(raw.category || 'strength').toLowerCase()
  const normCategory = CATEGORY_MAP[rawCategory] || 'full_body'

  const primaryMuscles = [
    ...new Set((raw.primaryMuscles || []).map(mapRawMuscle).filter(Boolean)),
  ]
  const secondaryMuscles = [
    ...new Set(
      (raw.secondaryMuscles || [])
        .map(mapRawMuscle)
        .filter((m) => m && !primaryMuscles.includes(m)),
    ),
  ]

  const safeEquipment = raw.equipment ? [mapRawEquipment(raw.equipment)] : ['no_equipment']
  const environment = deriveEnvironmentSuitability(safeEquipment)
  const movementPattern = inferMovementPattern(raw.name, normCategory, primaryMuscles)

  let difficulty = 'unknown'
  let difficultySource = 'unknown'
  if (raw.level) {
    const lvl = String(raw.level).toLowerCase()
    if (lvl === 'beginner') {
      difficulty = 'beginner'
      difficultySource = 'source-provided'
    } else if (lvl === 'intermediate') {
      difficulty = 'intermediate'
      difficultySource = 'source-provided'
    } else if (lvl === 'expert' || lvl === 'advanced') {
      difficulty = 'advanced'
      difficultySource = 'source-provided'
    }
  }

  const rawImages = Array.isArray(raw.images)
    ? raw.images.filter(Boolean).map((relPath, idx) => ({
        url: relPath.startsWith('http') ? relPath : `${FEDB_IMAGE_BASE}${relPath}`,
        thumbnailUrl: relPath.startsWith('http') ? relPath : `${FEDB_IMAGE_BASE}${relPath}`,
        isMain: idx === 0,
        frameLabel: idx === 0 ? 'start' : idx === 1 ? 'end' : `frame_${idx + 1}`,
        author: 'free-exercise-db / wrkout contributors',
        licenseName: 'Unlicense (README declared)',
        licenseUrl: 'https://unlicense.org/',
        sourceUrl: 'https://github.com/yuhonas/free-exercise-db',
      }))
    : []

  return {
    id: `fedb:${raw.id}`,
    source: 'fedb',
    sources: ['fedb'],
    name: raw.name.trim(),
    nameLanguage: 'en',
    aliases: [],
    instructions,
    contentLanguage: 'en',
    isTranslatedToUiLanguage: true,
    category: normCategory,
    rawCategory: raw.category || 'Strength',
    primaryMuscles,
    secondaryMuscles,
    equipment: safeEquipment,
    environment,
    difficulty,
    difficultySource,
    movementPattern,
    exerciseType:
      normCategory === 'cardio'
        ? 'cardio'
        : normCategory === 'flexibility'
          ? 'stretching'
          : 'strength',
    isYouthFriendly:
      difficulty === 'beginner' && !safeEquipment.includes('barbell'),
    rawImages,
    muscleDiagramUrls: null,
    licence: {
      name: 'Unlicense (Public Domain — README declared)',
      url: 'https://github.com/yuhonas/free-exercise-db',
      author: 'yuhonas / wrkout contributors',
      sourceUrl: 'https://github.com/yuhonas/free-exercise-db',
      derivativeSource: 'free-exercise-db static JSON dataset',
    },
    completeness: computeCompleteness({
      instructions,
      rawImages,
      primaryMuscles,
      equipment: safeEquipment,
    }),
    sourceFetchedAt: new Date().toISOString(),
    snapshotVersion,
  }
}

/**
 * Normalises legacy NutriCare local exercises (`src/data/exercisesData.js`) into unified `local:*` records.
 */
export function normaliseLegacyLocalExercise(legacy, fitnessImagesMap = {}) {
  if (!legacy || !legacy.id) return null

  const instructions = [
    legacy.instructions?.startingPosition,
    legacy.instructions?.execution,
    legacy.instructions?.breathing ? `Breathing: ${legacy.instructions.breathing}` : null,
  ].filter(Boolean)

  const normCategory = CATEGORY_MAP[String(legacy.category || '').toLowerCase()] || 'full_body'
  const primaryMuscles = [...new Set((legacy.primaryMuscles || []).map(mapRawMuscle).filter(Boolean))]
  const secondaryMuscles = [
    ...new Set(
      (legacy.secondaryMuscles || [])
        .map(mapRawMuscle)
        .filter((m) => m && !primaryMuscles.includes(m)),
    ),
  ]
  const safeEquipment = (legacy.equipmentRequired || ['no_equipment']).map(mapRawEquipment)
  const environment = deriveEnvironmentSuitability(safeEquipment)

  const imgMeta = legacy.photoKey ? fitnessImagesMap[legacy.photoKey] : null
  const rawImages = imgMeta
    ? [
        {
          url: imgMeta.src,
          thumbnailUrl: imgMeta.src,
          isMain: true,
          photoKey: legacy.photoKey,
          author: imgMeta.credit || 'Wikimedia Commons',
          licenseName: imgMeta.credit || 'CC BY 2.0 / Public Domain',
          licenseUrl: 'https://commons.wikimedia.org/',
          sourceUrl: 'https://commons.wikimedia.org/',
        },
      ]
    : []

  const movementPattern = legacy.movementPattern || inferMovementPattern(legacy.name, normCategory, primaryMuscles)
  const exerciseType =
    normCategory === 'cardio'
      ? 'cardio'
      : normCategory === 'flexibility'
        ? 'stretching'
        : normCategory === 'mobility'
          ? 'mobility'
          : normCategory === 'recovery'
            ? 'cooldown'
            : 'strength'

  return {
    id: `local:${legacy.id}`,
    source: 'local',
    sources: ['local'],
    name: legacy.name,
    nameLanguage: 'en',
    aliases: [],
    instructions,
    contentLanguage: 'en',
    isTranslatedToUiLanguage: true,
    category: normCategory,
    rawCategory: legacy.category,
    primaryMuscles,
    secondaryMuscles,
    equipment: safeEquipment,
    environment,
    difficulty: legacy.difficulty || 'beginner',
    difficultySource: 'nutricare-assigned',
    movementPattern,
    exerciseType,
    substitutionChainId: legacy.substitutionChainId || null,
    isYouthFriendly: Boolean(legacy.isYouthFriendly),
    rawImages,
    muscleDiagramUrls: null,
    formGuidance: {
      cues: legacy.safetyTips ? [legacy.safetyTips] : [],
      mistakes: legacy.instructions?.commonMistakes ? [legacy.instructions.commonMistakes] : [],
      modifications: legacy.modifications || '',
      isSpecific: true,
    },
    licence: {
      name: 'NutriCare Curated Guidance',
      url: '',
      author: legacy.dataSource || 'NutriCare Reference Curriculum',
      sourceUrl: '',
      derivativeSource: legacy.dataSource || '',
    },
    completeness: computeCompleteness({
      instructions,
      rawImages,
      primaryMuscles,
      equipment: safeEquipment,
    }),
    sourceFetchedAt: null,
    snapshotVersion: 'local-v1',
  }
}
