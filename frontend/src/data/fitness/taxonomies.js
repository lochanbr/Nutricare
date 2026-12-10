/**
 * Canonical NutriCare Fitness Taxonomies & Source Mappings.
 * Maps raw vocabulary from wger, free-exercise-db, and legacy local records
 * into unified i18n-keyed categories, muscle groups, equipment, and movement patterns.
 */

export const FITNESS_CATEGORIES = [
  'all',
  'full_body',
  'upper_body',
  'lower_body',
  'core',
  'cardio',
  'mobility',
  'flexibility',
  'recovery',
]

export const CANONICAL_MUSCLES = {
  quadriceps: { id: 'quadriceps', group: 'lower', front: true, back: false },
  hamstrings: { id: 'hamstrings', group: 'lower', front: false, back: true },
  glutes: { id: 'glutes', group: 'lower', front: false, back: true },
  calves: { id: 'calves', group: 'lower', front: true, back: true },
  chest: { id: 'chest', group: 'upper_push', front: true, back: false },
  back: { id: 'back', group: 'upper_pull', front: false, back: true },
  shoulders: { id: 'shoulders', group: 'upper_push', front: true, back: true },
  biceps: { id: 'biceps', group: 'upper_pull', front: true, back: false },
  triceps: { id: 'triceps', group: 'upper_push', front: false, back: true },
  forearms: { id: 'forearms', group: 'upper_pull', front: true, back: true },
  core: { id: 'core', group: 'core', front: true, back: true },
  lower_back: { id: 'lower_back', group: 'core', front: false, back: true },
  full_body: { id: 'full_body', group: 'full_body', front: true, back: true },
}

export const CANONICAL_EQUIPMENT = [
  'no_equipment',
  'dumbbells',
  'resistance_bands',
  'kettlebell',
  'barbell',
  'bench',
  'pull_up_bar',
  'cable_machine',
  'gym_machine',
  'exercise_mat',
  'stability_ball',
]

export const EQUIPMENT_PRESETS = [
  { id: 'bodyweight', items: ['no_equipment', 'exercise_mat'] },
  { id: 'home_basic', items: ['no_equipment', 'exercise_mat', 'dumbbells', 'resistance_bands'] },
  { id: 'outdoor_park', items: ['no_equipment', 'pull_up_bar', 'resistance_bands'] },
  { id: 'full_gym', items: CANONICAL_EQUIPMENT },
]

export const WGER_MUSCLE_MAP = {
  'anterior deltoid': 'shoulders',
  'biceps brachii': 'biceps',
  'biceps femoris': 'hamstrings',
  'brachialis': 'biceps',
  'gastrocnemius': 'calves',
  'gluteus maximus': 'glutes',
  'latissimus dorsi': 'back',
  'obliquus externus abdominis': 'core',
  'pectoralis major': 'chest',
  'quadriceps femoris': 'quadriceps',
  'rectus abdominis': 'core',
  'serratus anterior': 'core',
  'soleus': 'calves',
  'trapezius': 'back',
  'triceps brachii': 'triceps',
  'shoulders': 'shoulders',
  'biceps': 'biceps',
  'hamstrings': 'hamstrings',
  'calves': 'calves',
  'glutes': 'glutes',
  'lats': 'back',
  'abs': 'core',
  'chest': 'chest',
  'quads': 'quadriceps',
  'triceps': 'triceps',
}

export const FEDB_MUSCLE_MAP = {
  abdominals: 'core',
  abductors: 'glutes',
  adductors: 'quadriceps',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  forearms: 'forearms',
  glutes: 'glutes',
  hamstrings: 'hamstrings',
  lats: 'back',
  'lower back': 'lower_back',
  'middle back': 'back',
  neck: 'shoulders',
  quadriceps: 'quadriceps',
  shoulders: 'shoulders',
  traps: 'back',
  triceps: 'triceps',
}

export const WGER_EQUIPMENT_MAP = {
  'none (bodyweight exercise)': 'no_equipment',
  'barbell': 'barbell',
  'sz-bar': 'barbell',
  'dumbbell': 'dumbbells',
  'dumbbells': 'dumbbells',
  'kettlebell': 'kettlebell',
  'bench': 'bench',
  'incline bench': 'bench',
  'pull-up bar': 'pull_up_bar',
  'resistance band': 'resistance_bands',
  'cable machine': 'cable_machine',
  'gym mat': 'exercise_mat',
  'swiss ball': 'stability_ball',
}

export const FEDB_EQUIPMENT_MAP = {
  'body only': 'no_equipment',
  'none': 'no_equipment',
  'dumbbell': 'dumbbells',
  'barbell': 'barbell',
  'e-z curl bar': 'barbell',
  'kettlebells': 'kettlebell',
  'bands': 'resistance_bands',
  'cable': 'cable_machine',
  'machine': 'gym_machine',
  'exercise ball': 'stability_ball',
  'foam roll': 'exercise_mat',
  'medicine ball': 'dumbbells',
  'other': 'gym_machine',
}

export const CATEGORY_MAP = {
  abs: 'core',
  arms: 'upper_body',
  back: 'upper_body',
  calves: 'lower_body',
  cardio: 'cardio',
  chest: 'upper_body',
  legs: 'lower_body',
  shoulders: 'upper_body',
  strength: 'full_body',
  stretching: 'flexibility',
  plyometrics: 'cardio',
  powerlifting: 'lower_body',
  'olympic weightlifting': 'full_body',
  strongman: 'full_body',
  'full body': 'full_body',
  'upper body': 'upper_body',
  'lower body': 'lower_body',
  core: 'core',
  mobility: 'mobility',
  flexibility: 'flexibility',
  recovery: 'recovery',
}

export function mapRawMuscle(rawName) {
  const key = String(rawName || '').trim().toLowerCase()
  if (!key) return null
  if (WGER_MUSCLE_MAP[key]) return WGER_MUSCLE_MAP[key]
  if (FEDB_MUSCLE_MAP[key]) return FEDB_MUSCLE_MAP[key]
  if (key.includes('quad')) return 'quadriceps'
  if (key.includes('hamstring')) return 'hamstrings'
  if (key.includes('glute')) return 'glutes'
  if (key.includes('calv') || key.includes('soleus')) return 'calves'
  if (key.includes('pect') || key.includes('chest')) return 'chest'
  if (key.includes('lat') || key.includes('trap') || key.includes('rhomb') || key.includes('upper back')) return 'back'
  if (key.includes('spinal') || key.includes('lower back') || key.includes('erector')) return 'lower_back'
  if (key.includes('delt') || key.includes('shoulder') || key.includes('rotator')) return 'shoulders'
  if (key.includes('bicep') || key.includes('brachi')) return 'biceps'
  if (key.includes('tricep')) return 'triceps'
  if (key.includes('ab') || key.includes('core') || key.includes('oblique') || key.includes('hip flexor')) return 'core'
  if (key.includes('forearm') || key.includes('wrist')) return 'forearms'
  return null
}

export function mapRawEquipment(rawName) {
  const key = String(rawName || '').trim().toLowerCase()
  if (!key) return 'no_equipment'
  if (WGER_EQUIPMENT_MAP[key]) return WGER_EQUIPMENT_MAP[key]
  if (FEDB_EQUIPMENT_MAP[key]) return FEDB_EQUIPMENT_MAP[key]
  if (key.includes('dumbbell')) return 'dumbbells'
  if (key.includes('barbell')) return 'barbell'
  if (key.includes('band')) return 'resistance_bands'
  if (key.includes('kettlebell')) return 'kettlebell'
  if (key.includes('cable')) return 'cable_machine'
  if (key.includes('machine')) return 'gym_machine'
  if (key.includes('pull')) return 'pull_up_bar'
  if (key.includes('bench')) return 'bench'
  if (key.includes('mat')) return 'exercise_mat'
  if (key.includes('no_equipment') || key.includes('bodyweight')) return 'no_equipment'
  return 'gym_machine'
}

export function deriveEnvironmentSuitability(equipmentList = ['no_equipment']) {
  const eq = Array.isArray(equipmentList) && equipmentList.length > 0 ? equipmentList : ['no_equipment']
  const gymOnly = eq.some((item) => ['barbell', 'cable_machine', 'gym_machine', 'bench'].includes(item))
  const homeOk = !gymOnly
  const outdoorOk = eq.every((item) => ['no_equipment', 'exercise_mat', 'resistance_bands', 'pull_up_bar'].includes(item))
  return {
    home: homeOk,
    gym: true,
    outdoor: outdoorOk,
  }
}

export function inferMovementPattern(name, category, primaryMuscles = []) {
  const n = String(name || '').toLowerCase()
  if (n.includes('squat') || n.includes('thruster') || n.includes('leg press') || n.includes('sit-to-stand')) return 'squat'
  if (n.includes('lunge') || n.includes('split squat') || n.includes('step-up')) return 'lunge'
  if (n.includes('deadlift') || n.includes('rdl') || n.includes('hinge') || n.includes('bridge') || n.includes('hip thrust') || n.includes('swing')) return 'hinge'
  if (n.includes('push-up') || n.includes('pushup') || n.includes('bench press') || n.includes('chest press') || n.includes('shoulder press') || n.includes('overhead press') || n.includes('dip')) return 'push'
  if (n.includes('row') || n.includes('pull-up') || n.includes('chin up') || n.includes('pulldown') || n.includes('pull-down') || n.includes('face pull')) return 'pull'
  if (n.includes('carry') || n.includes('farmer')) return 'carry'
  if (n.includes('plank') || n.includes('dead bug') || n.includes('bird-dog') || n.includes('crunch') || n.includes('sit-up')) return 'core'
  if (n.includes('twist') || n.includes('rotation') || n.includes('woodchop')) return 'rotation'
  if (n.includes('stretch') || n.includes('opener') || n.includes('hamstring')) return 'stretch'
  if (n.includes('cat-cow') || n.includes('cat-camel') || n.includes('circles') || n.includes('mobility') || n.includes('thoracic')) return 'mobility'
  if (category === 'cardio' || n.includes('march') || n.includes('walk') || n.includes('bike') || n.includes('jog') || n.includes('boxing') || n.includes('jump')) return 'cardio'
  if (category === 'recovery' || n.includes('breathing')) return 'stretch'
  if (primaryMuscles.some((m) => ['biceps', 'triceps', 'calves', 'forearms', 'shoulders'].includes(m)) || n.includes('curl') || n.includes('raise') || n.includes('extension')) return 'isolation'
  return 'unknown'
}
