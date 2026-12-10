/**
 * Documented Rules Configuration Table for NutriCare Personalisation & Safety Gating.
 * Pure, deterministic configuration — zero side effects, fully unit-testable.
 */

export const GOAL_OPTIONS = [
  'general_fitness',
  'strength',
  'muscle',
  'weight_management',
  'endurance',
  'flexibility',
  'mobility',
]

export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced']
export const ENVIRONMENTS = ['home', 'gym', 'outdoor']
export const DURATION_PRESETS = [15, 20, 30, 45, 60]
export const INTENSITY_PREFERENCES = ['gentle', 'moderate', 'challenging']

export const INJURY_AREA_FLAGS = [
  'knees',
  'lower_back',
  'shoulders',
  'wrists',
  'hips',
  'neck',
]

/**
 * Goal × Level prescription table (documented ballparks, conservative & RPE-guided).
 */
export const PRESCRIPTION_RULES = {
  strength: {
    beginner: { sets: 2, reps: '6–8 reps', holdSeconds: null, restSeconds: 105, rpe: 'RPE 6–7', tempo: '2-1-1', cardioShare: 0.1 },
    intermediate: { sets: 3, reps: '5–6 reps', holdSeconds: null, restSeconds: 135, rpe: 'RPE 7–8', tempo: '2-1-1', cardioShare: 0.1 },
    advanced: { sets: 4, reps: '3–6 reps', holdSeconds: null, restSeconds: 165, rpe: 'RPE 8', tempo: '2-1-1', cardioShare: 0.05 },
  },
  muscle: {
    beginner: { sets: 2, reps: '8–12 reps', holdSeconds: null, restSeconds: 60, rpe: 'RPE 6–7', tempo: '2-0-1', cardioShare: 0.1 },
    intermediate: { sets: 3, reps: '8–12 reps', holdSeconds: null, restSeconds: 75, rpe: 'RPE 7–8', tempo: '2-1-1', cardioShare: 0.1 },
    advanced: { sets: 4, reps: '8–12 reps', holdSeconds: null, restSeconds: 90, rpe: 'RPE 8', tempo: '3-1-1', cardioShare: 0.05 },
  },
  general_fitness: {
    beginner: { sets: 2, reps: '10–12 reps', holdSeconds: 25, restSeconds: 45, rpe: 'RPE 5–6 (Talk test: comfortable sentences)', tempo: '2-0-1', cardioShare: 0.25 },
    intermediate: { sets: 3, reps: '10–15 reps', holdSeconds: 35, restSeconds: 45, rpe: 'RPE 6–7', tempo: '2-0-1', cardioShare: 0.25 },
    advanced: { sets: 3, reps: '12–15 reps', holdSeconds: 45, restSeconds: 45, rpe: 'RPE 7–8', tempo: '2-0-1', cardioShare: 0.25 },
  },
  weight_management: {
    beginner: { sets: 2, reps: '10–12 reps', holdSeconds: 25, restSeconds: 45, rpe: 'RPE 5–6 (Steady sustainable pace)', tempo: '2-0-1', cardioShare: 0.35 },
    intermediate: { sets: 3, reps: '12–15 reps', holdSeconds: 30, restSeconds: 40, rpe: 'RPE 6–7', tempo: '2-0-1', cardioShare: 0.35 },
    advanced: { sets: 3, reps: '12–15 reps', holdSeconds: 40, restSeconds: 35, rpe: 'RPE 7', tempo: '2-0-1', cardioShare: 0.35 },
  },
  endurance: {
    beginner: { sets: 2, reps: '15–18 reps', holdSeconds: 30, restSeconds: 35, rpe: 'RPE 5–6 (Conversational effort)', tempo: '1-0-1', cardioShare: 0.5 },
    intermediate: { sets: 2, reps: '15–20 reps', holdSeconds: 40, restSeconds: 35, rpe: 'RPE 6–7', tempo: '1-0-1', cardioShare: 0.5 },
    advanced: { sets: 3, reps: '18–20 reps', holdSeconds: 45, restSeconds: 30, rpe: 'RPE 7–8', tempo: '1-0-1', cardioShare: 0.5 },
  },
  flexibility: {
    beginner: { sets: 2, reps: '20–30s hold', holdSeconds: 25, restSeconds: 20, rpe: 'Gentle tension, zero sharp pain', tempo: 'Slow breath', cardioShare: 0 },
    intermediate: { sets: 2, reps: '30–40s hold', holdSeconds: 35, restSeconds: 20, rpe: 'Calm controlled range', tempo: 'Slow breath', cardioShare: 0 },
    advanced: { sets: 3, reps: '30–45s hold', holdSeconds: 40, restSeconds: 20, rpe: 'Controlled end-range', tempo: 'Slow breath', cardioShare: 0 },
  },
  mobility: {
    beginner: { sets: 2, reps: '8–10 controlled reps', holdSeconds: 20, restSeconds: 25, rpe: 'Smooth pain-free range', tempo: '2-1-2', cardioShare: 0 },
    intermediate: { sets: 2, reps: '10–12 controlled reps', holdSeconds: 30, restSeconds: 25, rpe: 'Active end-range control', tempo: '2-1-2', cardioShare: 0 },
    advanced: { sets: 3, reps: '10–12 controlled reps', holdSeconds: 30, restSeconds: 25, rpe: 'Controlled tension', tempo: '2-1-2', cardioShare: 0 },
  },
}

/**
 * Deterministic injury exclusion map:
 * filters out exercises whose pattern/muscles/impact overload a flagged joint/area.
 */
export const INJURY_EXCLUSION_RULES = {
  knees: {
    excludePatterns: ['squat', 'lunge'],
    excludeKeywords: ['jump', 'burpee', 'squat', 'lunge', 'leg extension', 'leg press', 'plyo', 'step-up'],
    preferLowImpact: true,
  },
  lower_back: {
    excludePatterns: ['hinge'],
    excludeKeywords: ['deadlift', 'rdl', 'good morning', 'bent over', 'kettlebell swing', 'back extension', 'sit-up'],
    preferLowImpact: true,
  },
  shoulders: {
    excludePatterns: ['push'],
    excludeKeywords: ['overhead press', 'shoulder press', 'lateral raise', 'upright row', 'dip', 'pull-up', 'chin up', 'bench press', 'push-up'],
    preferLowImpact: false,
  },
  wrists: {
    excludeKeywords: ['push-up', 'pushup', 'plank', 'wrist', 'barbell curl', 'bench press', 'handstand', 'walkout'],
    preferLowImpact: false,
  },
  hips: {
    excludePatterns: ['squat', 'lunge', 'hinge'],
    excludeKeywords: ['squat', 'lunge', 'hip thrust', 'deadlift', 'swing', 'split squat'],
    preferLowImpact: true,
  },
  neck: {
    excludeKeywords: ['crunch', 'sit-up', 'shrug', 'behind neck', 'overhead'],
    preferLowImpact: false,
  },
}

/**
 * Weekly cap & rest rules by level.
 */
export const LEVEL_CAPS = {
  beginner: { suggestedMaxDays: 4, hardMaxDays: 5, maxSessionMinutes: 60 },
  intermediate: { suggestedMaxDays: 5, hardMaxDays: 5, maxSessionMinutes: 75 },
  advanced: { suggestedMaxDays: 6, hardMaxDays: 6, maxSessionMinutes: 90 },
}

/**
 * NutriCare-assigned deterministic difficulty rules when external source omits level.
 */
export function assignNutriCareDifficulty({ name = '', equipment = ['no_equipment'], movementPattern = 'unknown' }) {
  const n = name.toLowerCase()
  if (n.includes('clean') || n.includes('snatch') || n.includes('muscle-up') || n.includes('pistol') || n.includes('handstand') || n.includes('plyo')) {
    return { difficulty: 'advanced', difficultySource: 'nutricare-assigned' }
  }
  if (equipment.includes('barbell') || equipment.includes('pull_up_bar') || n.includes('bulgarian') || n.includes('thruster') || n.includes('burpee')) {
    return { difficulty: 'intermediate', difficultySource: 'nutricare-assigned' }
  }
  if (equipment.some((e) => ['no_equipment', 'exercise_mat', 'dumbbells', 'resistance_bands', 'stability_ball', 'cable_machine', 'gym_machine'].includes(e)) && movementPattern !== 'unknown') {
    return { difficulty: 'beginner', difficultySource: 'nutricare-assigned' }
  }
  return { difficulty: 'unknown', difficultySource: 'unknown' }
}

/**
 * Pattern-level form guidance fallback ("General guidance for this movement type").
 */
export const PATTERN_FORM_GUIDANCE = {
  squat: {
    cues: [
      'Sit hips back and bend knees together while keeping heels flat on the floor.',
      'Track knees gently in line with your second/third toes without collapsing inward.',
      'Maintain a natural neutral spine and stop depth at a comfortable range.',
    ],
    mistakes: ['Rounding lower back at the bottom', 'Rushing the lowering phase', 'Letting knees cave inward'],
  },
  hinge: {
    cues: [
      'Initiate movement by pushing hips straight back rather than bending purely at the waist.',
      'Keep your ribs stacked over hips and spine neutral from head to tailbone.',
      'Keep weights close to your legs throughout the movement.',
    ],
    mistakes: ['Rounding the upper or lower back under load', 'Overextending backward at the top lock-out'],
  },
  push: {
    cues: [
      'Stack wrists cleanly over elbows and keep shoulders gently down away from ears.',
      'Angle upper arms roughly 30–45 degrees from your torso rather than flaring wide.',
      'Brace your midsection lightly before each press.',
    ],
    mistakes: ['Flaring elbows straight out to 90 degrees', 'Arching the lower back aggressively to finish a rep'],
  },
  pull: {
    cues: [
      'Lead each pull by drawing shoulders down and back before bending elbows.',
      'Pause briefly when your upper arm aligns with your torso and control the return.',
    ],
    mistakes: ['Shrugging shoulders up toward the ears', 'Swinging the torso to jerk the weight'],
  },
  lunge: {
    cues: [
      'Take a balanced hip-width stance (like train tracks, not a tightrope).',
      'Lower gently toward the floor with an upright torso and steady front knee tracking.',
    ],
    mistakes: ['Narrow inline stance causing balance wobbles', 'Front heel lifting off the ground'],
  },
  core: {
    cues: [
      'Keep breathing calmly while bracing your midsection lightly as if preparing for a gentle tap.',
      'Keep lower back relaxed and stable rather than arching away from support.',
    ],
    mistakes: ['Holding breath under tension', 'Sagging hips or overarching lower back'],
  },
  cardio: {
    cues: [
      'Move at a rhythmic pace where you can still speak short sentences without gasping.',
      'Land softly through midfoot on stepping or low-impact intervals.',
    ],
    mistakes: ['Starting too fast before warming joints up', 'Tensing shoulders while breathing faster'],
  },
  mobility: {
    cues: [
      'Move slowly within a calm, pain-free joint range.',
      'Pair exhales with gentle opening ranges without forcing end positions.',
    ],
    mistakes: ['Bouncing rapidly into stiff positions', 'Pushing into pinching or sharp joint sensations'],
  },
  stretch: {
    cues: [
      'Hold steady at a mild 4/10 stretch sensation with relaxed belly breathing.',
      'Ease out immediately if you feel tingling, numbness, or sharp joint discomfort.',
    ],
    mistakes: ['Holding breath or forcing tightness past comfort', 'Ballistic bouncing stretches'],
  },
  isolation: {
    cues: [
      'Keep non-working joints steady so the target muscle controls both lifting and lowering.',
      'Choose loads that let you finish the last 2 reps with clean posture.',
    ],
    mistakes: ['Using hip/torso momentum to swing lighter joints'],
  },
  carry: {
    cues: ['Walk tall with ribs stacked over pelvis and steady calm steps.'],
    mistakes: ['Leaning sideways toward the loaded arm'],
  },
  rotation: {
    cues: ['Rotate gently from your upper torso/hips rather than twisting through the lower spine.'],
    mistakes: ['Rotating rapidly with poor control'],
  },
  unknown: {
    cues: [
      'Use an unhurried, controlled tempo and stop immediately if anything feels sharp or unstable.',
      'Start lighter than you think you need for the first set to check your comfortable range.',
    ],
    mistakes: ['Using excessive weight before learning comfortable joint paths'],
  },
}
