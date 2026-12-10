/**
 * Strict 4-Tier Visual Resolver (`resolveVisual`).
 * Never lets UI guess visual quality or mislabel photos/muscle diagrams as animations.
 *
 * Hierarchy:
 * 1. TIER 1 — Verified exercise-specific 3D articulated animation
 * 2. TIER 2 — Verified exercise-specific demonstration photo(s) (Start / End or Photo)
 * 3. TIER 3 — Muscle highlight body map (front/back anatomical regions)
 * 4. TIER 4 — Honest text-first placeholder ("No verified demonstration available yet")
 */

import {
  CURATED_VISUAL_OVERRIDES,
  TIER1_3D_ANIMATED_MAP,
} from '../../data/fitness/curatedVisualOverrides.js'
import { BIOMECHANICS_ANIMATIONS } from './poseAnimations.js'

export function resolveVisual(
  exercise,
  { allow3D = true, forceSimpleView = false, brokenImageUrls = new Set() } = {},
) {
  if (!exercise) {
    return {
      tier: 4,
      badgeKey: 'visual.tier4Badge',
      label: 'No demo',
      verified: false,
      animationKey: null,
      photos: [],
      hasMuscleMap: false,
      rejectionReasons: ['Missing exercise record'],
      attribution: [],
    }
  }

  const rejectionReasons = []
  const override = CURATED_VISUAL_OVERRIDES[exercise.id] || null

  // 1. TIER 1: Curated, biomechanics-verified 3D animation only
  const animKey = TIER1_3D_ANIMATED_MAP[exercise.id] || null
  const animSpec = animKey ? BIOMECHANICS_ANIMATIONS[animKey] : null

  if (animSpec && animSpec.verified && allow3D && !forceSimpleView) {
    return {
      tier: 1,
      badgeKey: 'visual.tier1Badge',
      label: 'Animated demo (NutriCare)',
      verified: true,
      animationKey: animKey,
      animationSpec: animSpec,
      photos: filterValidPhotos(exercise, override, brokenImageUrls, rejectionReasons),
      hasMuscleMap: (exercise.primaryMuscles?.length || 0) > 0,
      rejectionReasons,
      attribution: [
        {
          role: '3D Rig',
          author: 'Cesium (Khronos glTF Sample Assets)',
          license: 'CC-BY 4.0',
          url: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/RiggedFigure',
        },
        {
          role: 'Pose Keyframes',
          author: 'NutriCare Biomechanics Spec',
          license: 'Original',
          url: '',
        },
      ],
    }
  }

  if (animSpec && !allow3D) {
    rejectionReasons.push('WebGL / 3D unavailable on this device or disabled')
  } else if (animSpec && forceSimpleView) {
    rejectionReasons.push('Simple view enabled by user')
  } else if (!animKey) {
    rejectionReasons.push('No verified 3D animation authored for this exercise')
  }

  // 2. TIER 2: Verified exercise-specific demonstration photos (excluding broken or demoted images)
  const validPhotos = filterValidPhotos(exercise, override, brokenImageUrls, rejectionReasons)
  if (validPhotos.length > 0) {
    return {
      tier: 2,
      badgeKey: 'visual.tier2Badge',
      label: validPhotos.length > 1 ? 'Start / End Photos' : 'Photo',
      verified: true,
      animationKey: null,
      photos: validPhotos,
      hasMuscleMap: (exercise.primaryMuscles?.length || 0) > 0,
      rejectionReasons,
      attribution: validPhotos.map((p) => ({
        role: 'Exercise Photo',
        author: p.author || exercise.licence?.author || 'Contributor',
        license: p.licenseName || exercise.licence?.name || 'Source Licence',
        url: p.licenseUrl || p.sourceUrl || '',
      })),
    }
  }

  // 3. TIER 3: Muscle-highlight anatomical diagram
  const hasMuscles =
    (exercise.primaryMuscles?.length || 0) > 0 || (exercise.secondaryMuscles?.length || 0) > 0

  if (hasMuscles) {
    return {
      tier: 3,
      badgeKey: 'visual.tier3Badge',
      label: 'Muscle map',
      verified: true,
      animationKey: null,
      photos: [],
      hasMuscleMap: true,
      rejectionReasons,
      attribution: [
        {
          role: 'Anatomical Highlight SVG',
          author: 'NutriCare Vector Muscle Diagram',
          license: 'Original',
          url: '',
        },
      ],
    }
  }

  rejectionReasons.push('No muscle regions mapped')

  // 4. TIER 4: Honest placeholder
  return {
    tier: 4,
    badgeKey: 'visual.tier4Badge',
    label: 'No verified demonstration available yet',
    verified: false,
    animationKey: null,
    photos: [],
    hasMuscleMap: false,
    rejectionReasons,
    attribution: [],
  }
}

function filterValidPhotos(exercise, override, brokenImageUrls, rejectionReasons) {
  if (override?.demotePhoto) {
    rejectionReasons.push(override.reason)
    return []
  }

  const rawImgs = Array.isArray(exercise.rawImages) ? exercise.rawImages : []
  if (rawImgs.length === 0) {
    rejectionReasons.push('No source photograph attached to exercise record')
    return []
  }

  const healthy = rawImgs.filter((img) => img.url && !brokenImageUrls.has(img.url))
  if (healthy.length === 0) {
    rejectionReasons.push('Image asset failed to load or fell back')
  }
  return healthy
}
