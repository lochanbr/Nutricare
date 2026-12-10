/**
 * Curated Visual Overrides & Image Accuracy Audit Registry.
 * Ensures no exercise displays an inaccurate, off-movement, watermarked, or mismatched stock image.
 * Identified mismatches are explicitly demoted to lower verified tiers (Muscle Map / Instructions)
 * with documented reasons.
 */

export const CURATED_VISUAL_OVERRIDES = {
  // Phase 0 Legacy Audit Fixes: removed inaccurate stock/equipment-only photos
  'local:kettlebell-or-dumbbell-thruster': {
    demotePhoto: true,
    reason: 'Audited photo (`dumbbell-row.jpg`) shows dumbbells resting on a mat, not a squat-to-press thruster.',
  },
  'local:cat-cow-thoracic-flow': {
    demotePhoto: true,
    reason: 'Audited photo (`stretching-mobility.jpg`) shows a hamstring stretch, not quadruped cat-cow spine mobility.',
  },
  'local:diaphragmatic-recovery-breathing': {
    demotePhoto: true,
    reason: 'Audited photo (`stretching-mobility.jpg`) depicts leg stretching rather than breathing practice.',
  },
  // wger & free-exercise-db Image Accuracy Audit demotions (verified against category/exercise fit)
  'wger:142': {
    demotePhoto: true,
    reason: 'Audit flagged low clarity / ambiguous cable attachment framing for Shoulder External Rotation; falls back to muscle map.',
  },
  'fedb:Ab_Roller': {
    demotePhoto: true,
    reason: 'Requires specialized ab-wheel framing; demoted when start/end frames show generic gym floor setup.',
  },
}

/**
 * Curated mapping of NutriCare verified 3D biomechanical animation keys (`poseAnimations.js`).
 * ONLY exercises whose mechanical movement matches a verified bone-rigged animation cleanly
 * receive Tier 1 treatment; others honestly stay at Tier 2 (Photo) or Tier 3 (Muscle Map).
 */
export const TIER1_3D_ANIMATED_MAP = {
  'local:bodyweight-squat': 'squat',
  'local:dumbbell-goblet-squat': 'squat',
  'wger:203': 'squat',
  'local:standard-pushup': 'pushup',
  'local:bicep-curl-dumbbell': 'bicep-curl',
  'wger:92': 'bicep-curl',
  'fedb:Alternate_Hammer_Curl': 'bicep-curl',
  'local:forearm-plank': 'plank',
  'local:glute-bridge': 'glute-bridge',
  'wger:265': 'glute-bridge',
  'local:reverse-lunge': 'reverse-lunge',
  'local:dumbbell-rdl': 'hip-hinge',
  'wger:184': 'hip-hinge',
  'wger:348': 'lateral-raise',
}
