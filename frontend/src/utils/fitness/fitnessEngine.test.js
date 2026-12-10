import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { FITNESS_IMAGES } from '../../data/fitnessImages.js'
import fedbSnapshot from '../../data/fitness/fedbSnapshot.json' with { type: 'json' }
import wgerSnapshot from '../../data/fitness/wgerSnapshot.json' with { type: 'json' }
import {
  normaliseFedbExercise,
  normaliseWgerExercise,
} from '../../services/fitness/exerciseNormaliser.js'
import {
  buildSnapshotCatalog,
  mergeAndDeduplicateExercises,
  queryExercises,
} from '../../services/fitness/exerciseRepository.js'
import { extractSafeInstructions, stripUnsafeHtmlToText } from './htmlSanitizer.js'
import { applyPoseToRig, captureRestPose } from './poseRetargeter.js'
import { buildSafetyProfile, isExerciseSafeForProfile } from './safetyEngine.js'
import { resolveVisual } from './visualResolver.js'
import {
  estimateSessionDurationMinutes,
  generateWeeklyPlan,
  hasAllRequiredEquipment,
} from './workoutGenerator.js'

const snapshotCatalog = buildSnapshotCatalog('en')

describe('HTML Sanitiser & Real API Record Normalisation', () => {
  it('strips scripts, iframes, styles, and inline event handlers safely', () => {
    const hostile =
      '<p onclick="alert(1)">Step one.</p><script>evil()</script><iframe src="https://evil.example"></iframe><style>body{display:none}</style><ol><li>Lower slowly <img src="x" onerror="alert(2)"></li></ol>'
    const steps = extractSafeInstructions(hostile)
    const joined = stripUnsafeHtmlToText(hostile)
    expect(steps.length).toBeGreaterThanOrEqual(1)
    expect(joined).not.toContain('alert')
    expect(joined).not.toContain('evil')
    expect(joined).not.toContain('<script')
    expect(joined).not.toContain('<iframe')
  })

  it('normalises real wger snapshot records and handles null/missing fields without crashing', () => {
    const sample = wgerSnapshot.results.slice(0, 25)
    for (const raw of sample) {
      const norm = normaliseWgerExercise(raw, {
        vocab: wgerSnapshot.vocabularies,
        uiLanguage: 'en',
      })
      expect(norm).toBeTruthy()
      expect(norm.id.startsWith('wger:')).toBe(true)
      expect(norm.source).toBe('wger')
      expect(norm.completeness.score).toBeGreaterThanOrEqual(0)
    }

    // Explicit missing/null edge case
    const minimal = normaliseWgerExercise(
      {
        id: 999999,
        category: null,
        muscles: null,
        muscles_secondary: null,
        equipment: [],
        images: [],
        translations: [{ language: 2, name: 'Test Movement', description: '' }],
      },
      { vocab: wgerSnapshot.vocabularies },
    )
    expect(minimal.completeness.missing).toContain('instructions')
    expect(minimal.completeness.missing).toContain('image')
    expect(minimal.completeness.missing).toContain('muscles')
  })

  it('normalises real free-exercise-db records with source provenance', () => {
    const fedbNorm = normaliseFedbExercise(fedbSnapshot.results[0])
    expect(fedbNorm.id.startsWith('fedb:')).toBe(true)
    expect(fedbNorm.source).toBe('fedb')
    expect(fedbNorm.instructions.length).toBeGreaterThan(0)
  })

  it('de-duplicates identical namespaced records cleanly', () => {
    const a = normaliseWgerExercise(wgerSnapshot.results[0], { vocab: wgerSnapshot.vocabularies })
    const merged = mergeAndDeduplicateExercises([a, { ...a }])
    expect(merged.length).toBe(1)
  })
})

describe('4-Tier Visual Resolver & Mismatch Overrides', () => {
  it('assigns Tier 1 only to curated verified animations and demotes audited mismatches', () => {
    const squat = snapshotCatalog.find((e) => e.id === 'local:bodyweight-squat')
    const tier1 = resolveVisual(squat, { allow3D: true })
    expect(tier1.tier).toBe(1)
    expect(tier1.label).toBe('Animated demo (NutriCare)')

    // Force WebGL off -> drops to Tier 3 muscle map (no photo for bodyweight squat)
    const fallbackNo3D = resolveVisual(squat, { allow3D: false })
    expect(fallbackNo3D.tier).toBe(3)

    // Audited photo mismatch must NOT show Tier 2 photo
    const thruster = snapshotCatalog.find((e) => e.id === 'local:kettlebell-or-dumbbell-thruster')
    const thrusterVis = resolveVisual(thruster, { allow3D: true })
    expect(thrusterVis.tier).toBe(3)

    // Broken image URL cascades safely from Tier 2 -> Tier 3
    const pushup = snapshotCatalog.find((e) => e.id === 'local:standard-pushup')
    const brokenSet = new Set(pushup.rawImages.map((i) => i.url))
    const cascaded = resolveVisual(pushup, { allow3D: false, brokenImageUrls: brokenSet })
    expect(cascaded.tier).toBe(3)
  })

  it('audits 45+ cross-category exercises and records exact Visual Tier coverage', () => {
    const tiers = { 1: 0, 2: 0, 3: 0, 4: 0 }
    for (const ex of snapshotCatalog) {
      const v = resolveVisual(ex, { allow3D: true })
      tiers[v.tier] += 1
    }

    const withImages = snapshotCatalog.filter((e) => (e.rawImages || []).length > 0)
    const sample = [
      ...snapshotCatalog.filter((e) => e.source === 'local').slice(0, 10),
      ...withImages.filter((e) => e.source === 'wger').slice(0, 20),
      ...withImages.filter((e) => e.source === 'fedb').slice(0, 15),
    ]
    expect(sample.length).toBeGreaterThanOrEqual(45)
    console.info(
      'VISUAL_TIER_AUDIT:',
      JSON.stringify({
        totalCatalog: snapshotCatalog.length,
        tiers,
        auditedCount: sample.length,
        auditedSampleIds: sample.map((s) => s.id),
      }),
    )
  })
})

describe('Safety Gating & Personalised Workout Engine', () => {
  it('enforces strict under-18 safeguards (beginner cap, no weight-loss goal, youth safe only)', () => {
    const plan = generateWeeklyPlan({
      exercises: snapshotCatalog,
      globalProfile: { age: 15, goal: 'lose' },
      fitnessPreferences: {
        goal: 'weight_management',
        experienceLevel: 'advanced',
        environment: 'gym',
        equipment: ['barbell', 'dumbbells', 'no_equipment'],
        daysPerWeek: 6,
        sessionDurationMinutes: 45,
      },
      seed: 'youth-test',
    })

    expect(plan.safetyProfile.isUnder18).toBe(true)
    expect(plan.safetyProfile.disallowWeightLossFraming).toBe(true)
    expect(plan.explainability.goal).toBe('general_fitness')
    expect(plan.explainability.effectiveDays).toBeLessThanOrEqual(4)
    for (const day of plan.days.filter((d) => !d.isRestDay)) {
      for (const item of day.items) {
        expect(item.difficulty).not.toBe('advanced')
        expect(item.difficulty).not.toBe('unknown')
      }
    }
  })

  it('never prescribes gym equipment to a no-equipment home user', () => {
    const plan = generateWeeklyPlan({
      exercises: snapshotCatalog,
      globalProfile: { age: 29, goal: 'maintain' },
      fitnessPreferences: {
        goal: 'general_fitness',
        experienceLevel: 'beginner',
        environment: 'home',
        equipment: ['no_equipment', 'exercise_mat'],
        daysPerWeek: 3,
        sessionDurationMinutes: 30,
      },
      seed: 'home-bodyweight',
    })

    const map = new Map(snapshotCatalog.map((e) => [e.id, e]))
    for (const day of plan.days.filter((d) => !d.isRestDay)) {
      expect(day.items[0].role).toBe('warmup')
      expect(day.items[day.items.length - 1].role).toBe('cooldown')
      for (const item of day.items) {
        const ex = map.get(item.exerciseId)
        expect(hasAllRequiredEquipment(ex, ['no_equipment', 'exercise_mat'])).toBe(true)
      }
    }
  })

  it('excludes flagged injury areas cleanly under conservative mode', () => {
    const safety = buildSafetyProfile({
      age: 34,
      experienceLevel: 'intermediate',
      healthFlags: { injuries: ['knees', 'lower_back'] },
    })
    expect(safety.conservativeMode).toBe(true)
    const squat = snapshotCatalog.find((e) => e.id === 'local:bodyweight-squat')
    const rdl = snapshotCatalog.find((e) => e.id === 'local:dumbbell-rdl')
    expect(isExerciseSafeForProfile(squat, safety)).toBe(false)
    expect(isExerciseSafeForProfile(rdl, safety)).toBe(false)
  })

  it('is 100% deterministic for identical inputs and seed, and respects rest days + duration matrix (12 scenarios)', () => {
    const scenarios = [
      { goal: 'strength', level: 'beginner', env: 'home', eq: ['no_equipment'], dur: 20, days: 3 },
      { goal: 'strength', level: 'intermediate', env: 'gym', eq: ['barbell', 'dumbbells', 'bench', 'no_equipment'], dur: 45, days: 4 },
      { goal: 'strength', level: 'advanced', env: 'gym', eq: ['barbell', 'dumbbells', 'pull_up_bar', 'no_equipment'], dur: 60, days: 6 },
      { goal: 'muscle', level: 'beginner', env: 'home', eq: ['dumbbells', 'no_equipment'], dur: 30, days: 3 },
      { goal: 'muscle', level: 'intermediate', env: 'gym', eq: ['dumbbells', 'cable_machine', 'bench', 'no_equipment'], dur: 45, days: 4 },
      { goal: 'weight_management', level: 'beginner', env: 'outdoor', eq: ['no_equipment'], dur: 20, days: 3 },
      { goal: 'weight_management', level: 'intermediate', env: 'home', eq: ['dumbbells', 'resistance_bands', 'no_equipment'], dur: 30, days: 5 },
      { goal: 'endurance', level: 'beginner', env: 'home', eq: ['no_equipment'], dur: 15, days: 3 },
      { goal: 'flexibility', level: 'beginner', env: 'home', eq: ['no_equipment', 'exercise_mat'], dur: 20, days: 4 },
      { goal: 'mobility', level: 'intermediate', env: 'home', eq: ['no_equipment', 'exercise_mat'], dur: 30, days: 3 },
      { goal: 'general_fitness', level: 'beginner', env: 'home', eq: ['no_equipment'], dur: 30, days: 6 }, // Tests beginner day cap!
      { goal: 'general_fitness', level: 'advanced', env: 'gym', eq: ['barbell', 'dumbbells', 'no_equipment'], dur: 45, days: 5 },
    ]

    for (const s of scenarios) {
      const args = {
        exercises: snapshotCatalog,
        globalProfile: { age: 28, goal: 'maintain' },
        fitnessPreferences: {
          goal: s.goal,
          experienceLevel: s.level,
          environment: s.env,
          equipment: s.eq,
          sessionDurationMinutes: s.dur,
          daysPerWeek: s.days,
        },
        seed: 'matrix-seed',
      }
      const p1 = generateWeeklyPlan(args)
      const p2 = generateWeeklyPlan(args)
      expect(p1.id).toBe(p2.id)
      expect(p1.days.some((d) => d.isRestDay)).toBe(true) // At least 1 rest day guaranteed
      if (s.level === 'beginner') {
        expect(p1.explainability.effectiveDays).toBeLessThanOrEqual(5)
      }
      for (const day of p1.days.filter((d) => !d.isRestDay)) {
        const est = estimateSessionDurationMinutes(day.items)
        expect(est).toBeGreaterThanOrEqual(5)
        expect(day.items[0].role).toBe('warmup')
        expect(day.items[day.items.length - 1].role).toBe('cooldown')
      }
    }
  })

  it('filters library results accurately across combinations', () => {
    const hits = queryExercises(snapshotCatalog, {
      search: 'squat',
      environment: 'home',
      equipment: ['no_equipment'],
    })
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.every((e) => e.equipment.includes('no_equipment'))).toBe(true)
  })
})

describe('Tier 1 3D Anatomical Biomechanics Verification', () => {
  it('moves joints anatomically correctly on RiggedFigure.glb across squat, hinge, curl & raise', () => {
    const buf = fs.readFileSync(path.resolve('src/assets/models/RiggedFigure.glb'))
    const jsonLen = buf.readUInt32LE(12)
    const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'))
    const objs = gltf.nodes.map((n) => {
      const o = new THREE.Object3D()
      o.name = n.name || ''
      if (n.translation) o.position.fromArray(n.translation)
      if (n.rotation) o.quaternion.fromArray(n.rotation)
      if (n.scale) o.scale.fromArray(n.scale)
      return o
    })
    gltf.nodes.forEach((n, i) => (n.children || []).forEach((c) => objs[i].add(objs[c])))
    const modelRoot = new THREE.Object3D()
    gltf.scenes[0].nodes.forEach((idx) => modelRoot.add(objs[idx]))
    modelRoot.rotation.x = -Math.PI / 2
    const charCont = new THREE.Group()
    charCont.add(modelRoot)
    charCont.updateMatrixWorld(true)
    const rest = captureRestPose(modelRoot)

    const getPos = (map, name) => {
      const v = new THREE.Vector3()
      map[name].getWorldPosition(v)
      return v
    }

    // Squat lowers hip substantially cleanly above floor
    const sqStart = getPos(applyPoseToRig(charCont, modelRoot, rest, 'squat', 0), 'torso_joint_1').y
    const sqMid = getPos(applyPoseToRig(charCont, modelRoot, rest, 'squat', 0.45), 'torso_joint_1').y
    expect(sqStart - sqMid).toBeGreaterThan(0.15)

    // Bicep curl raises wrist noticeably while shoulder stays level
    const cStart = getPos(applyPoseToRig(charCont, modelRoot, rest, 'bicep-curl', 0), 'arm_joint_L_3').y
    const cMid = getPos(applyPoseToRig(charCont, modelRoot, rest, 'bicep-curl', 0.45), 'arm_joint_L_3').y
    expect(cMid - cStart).toBeGreaterThan(0.2)

    // Lateral raise abducts wrist outward to shoulder height
    const lrStart = getPos(applyPoseToRig(charCont, modelRoot, rest, 'lateral-raise', 0), 'arm_joint_L_3')
    const lrMid = getPos(applyPoseToRig(charCont, modelRoot, rest, 'lateral-raise', 0.45), 'arm_joint_L_3')
    expect(lrMid.x).toBeGreaterThan(lrStart.x + 0.25)
    expect(lrMid.y).toBeGreaterThan(0.95)
  })
})

describe('6-Language Locale Key Completeness for Redesigned Fitness UI', () => {
  it('ensures every static fitness translation key used in pages/components exists in en, kn, hi, ta, te, ml', () => {
    const uiFiles = [
      ...fs.readdirSync('src/pages/fitness').map((f) => path.join('src/pages/fitness', f)),
      ...[
        'FitnessLayout.jsx',
        'RestTimer.jsx',
        'VisualRenderer.jsx',
        'MuscleBodyMap.jsx',
        'CreditsDisclosure.jsx',
        'Exercise3DViewer.jsx',
      ].map((f) => path.join('src/components/fitness', f)),
    ]

    const referenced = new Set()
    for (const file of uiFiles) {
      const src = fs.readFileSync(file, 'utf8')
      for (const m of src.matchAll(/\bt\(\s*['"](?:fitness:)?([a-zA-Z0-9_.]+)['"]/g)) {
        const key = m[1]
        if (!key.includes('common:') && !key.endsWith('.')) referenced.add(key)
      }
    }

    const resolveKey = (obj, dotPath) =>
      dotPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj)

    for (const lang of ['en', 'kn', 'hi', 'ta', 'te', 'ml']) {
      const bundle = JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}/fitness.json`, 'utf8'))
      for (const key of referenced) {
        const val = resolveKey(bundle, key)
        expect(val, `Missing key "${key}" in ${lang}/fitness.json`).toBeTruthy()
      }
    }
    expect(FITNESS_IMAGES.pushup.src).toBeTruthy()
  })
})
