import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Camera, EyeOff, Hand, Pause, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import riggedFigureUrl from '../../assets/models/RiggedFigure.glb?url'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { BIOMECHANICS_ANIMATIONS } from '../../utils/fitness/poseAnimations'
import { applyPoseToRig, captureRestPose } from '../../utils/fitness/poseRetargeter'

function checkWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('webgl2')),
    )
  } catch {
    return false
  }
}

export function Exercise3DViewer({
  animationKey,
  onFallbackToSimple,
  onSwitchSimpleView,
}) {
  const { t } = useTranslation('fitness')
  const prefersReduced = useReducedMotionPreference()
  const containerRef = useRef(null)

  const spec = BIOMECHANICS_ANIMATIONS[animationKey] || null

  const [playing, setPlaying] = useState(!prefersReduced)
  const [speed, setSpeed] = useState(1)
  const [cameraView, setCameraView] = useState('front') // 'front' | 'side'
  const [orbitEnabled, setOrbitEnabled] = useState(false)
  const [manualProgress, setManualProgress] = useState(0.45)
  const [phaseLabel, setPhaseLabel] = useState('start')
  const [loadFailed, setLoadFailed] = useState(() => !checkWebGLAvailable())

  const stateRef = useRef({
    playing: !prefersReduced,
    speed: 1,
    manualProgress: 0.45,
    orbitEnabled: false,
    cameraView: 'front',
    renderNow: null,
  })

  useEffect(() => {
    stateRef.current.playing = playing
    stateRef.current.renderNow?.()
  }, [playing])

  useEffect(() => {
    stateRef.current.speed = speed
  }, [speed])

  useEffect(() => {
    stateRef.current.manualProgress = manualProgress
    stateRef.current.renderNow?.()
  }, [manualProgress])

  useEffect(() => {
    stateRef.current.orbitEnabled = orbitEnabled
  }, [orbitEnabled])

  useEffect(() => {
    stateRef.current.cameraView = cameraView
  }, [cameraView])

  useEffect(() => {
    if (loadFailed || !spec || !containerRef.current) return undefined

    const mount = containerRef.current
    const width = mount.clientWidth || 320
    const height = mount.clientHeight || 260

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    } catch {
      onFallbackToSimple?.()
      return undefined
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    mount.innerHTML = ''
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 20)
    camera.position.set(0.18, 0.95, 2.35)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.enableZoom = false
    controls.enablePan = false
    controls.target.set(0, 0.65, 0)
    controls.enabled = stateRef.current.orbitEnabled
    controls.update()

    // Studio wellness lighting on Forest Night canvas
    const ambient = new THREE.AmbientLight(0xfbfdfb, 1.35)
    scene.add(ambient)
    const keyLight = new THREE.DirectionalLight(0xb7f34a, 1.45)
    keyLight.position.set(2.2, 3.2, 2.6)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0xe4ebdc, 0.95)
    rimLight.position.set(-2.5, 1.8, -1.5)
    scene.add(rimLight)

    // Subtle grounded mat ring
    const floorGeom = new THREE.CircleGeometry(0.9, 36)
    floorGeom.rotateX(-Math.PI / 2)
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0x1f5c3f,
      transparent: true,
      opacity: 0.38,
    })
    const floorMesh = new THREE.Mesh(floorGeom, floorMat)
    floorMesh.position.y = 0.01
    scene.add(floorMesh)

    const characterContainer = new THREE.Group()
    scene.add(characterContainer)

    let modelRoot = null
    let restMap = null
    let rafId = null
    let disposed = false
    let elapsed = 0
    let lastTime = performance.now()

    const renderFrame = (progress01) => {
      if (disposed || !modelRoot || !restMap) return
      applyPoseToRig(characterContainer, modelRoot, restMap, animationKey, progress01)
      controls.enabled = stateRef.current.orbitEnabled
      if (!stateRef.current.orbitEnabled) {
        const targetPos =
          stateRef.current.cameraView === 'side'
            ? new THREE.Vector3(2.2, 0.95, 0.35)
            : new THREE.Vector3(0.18, 0.95, 2.35)
        camera.position.lerp(targetPos, 0.25)
      }
      controls.update()
      renderer.render(scene, camera)
    }

    stateRef.current.renderNow = () => {
      renderFrame(stateRef.current.manualProgress)
    }

    const loader = new GLTFLoader()
    loader.load(
      riggedFigureUrl,
      (gltf) => {
        if (disposed) return
        modelRoot = gltf.scene
        modelRoot.rotation.x = -Math.PI / 2
        // Tint uniform studio wellness tones on mesh materials
        modelRoot.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material = child.material.clone()
            child.material.color = new THREE.Color('#E4EBDC')
            child.material.roughness = 0.65
          }
        })
        characterContainer.add(modelRoot)
        characterContainer.updateMatrixWorld(true)
        restMap = captureRestPose(modelRoot)
        renderFrame(stateRef.current.playing ? 0 : stateRef.current.manualProgress)

        const tick = (now) => {
          if (disposed) return
          const dt = Math.min(0.08, (now - lastTime) / 1000)
          lastTime = now

          if (stateRef.current.playing) {
            elapsed += dt * stateRef.current.speed
            const cycle = spec.cycleDurationSec || 4
            const progress = (elapsed % cycle) / cycle
            const [cStart, cEnd] = spec.concentricPhaseRange || [0.55, 1]
            setPhaseLabel(progress >= cStart && progress <= cEnd ? 'concentric' : 'control')
            renderFrame(progress)
          } else {
            renderFrame(stateRef.current.manualProgress)
          }

          rafId = window.requestAnimationFrame(tick)
        }
        rafId = window.requestAnimationFrame(tick)
      },
      undefined,
      () => {
        if (!disposed) {
          setLoadFailed(true)
          onFallbackToSimple?.()
        }
      },
    )

    const handleResize = () => {
      if (!mount || disposed) return
      const w = mount.clientWidth || 320
      const h = mount.clientHeight || 260
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      renderer.render(scene, camera)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      disposed = true
      if (rafId != null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      controls.dispose()
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose?.()
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose?.())
          else obj.material.dispose?.()
        }
      })
      renderer.dispose()
      if (renderer.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [animationKey, loadFailed, spec, onFallbackToSimple])

  if (loadFailed || !spec) return null

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-clinical-white/15 bg-night">
        <div
          ref={containerRef}
          className="h-[260px] w-full sm:h-[310px]"
          role="img"
          aria-label={`${spec.label} 3D interactive model`}
        />

        {/* Phase & Direction Cue Overlay */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-forest-night">
            {t('visual.tier1Badge')}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
              phaseLabel === 'concentric'
                ? 'bg-lime/25 text-lime border border-lime/45'
                : 'bg-dark-surface/85 text-sage-mist border border-clinical-white/15'
            }`}
          >
            <ArrowUpRight className="h-3 w-3" />
            <span>{spec.concentricLabel}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onSwitchSimpleView}
          className="nc-focus-ring-dark absolute right-3 top-3 inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-clinical-white/20 bg-dark-surface/85 px-3 py-1 font-mono text-[10px] text-clinical-white hover:border-lime hover:text-lime"
        >
          <EyeOff className="h-3 w-3" />
          <span>{t('visual.useSimpleView')}</span>
        </button>
      </div>

      {/* Accessible Controls (Play/Pause, Speed, Front/Side Camera, Mobile Orbit Unlock, Scrub when paused) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-clinical-white/12 bg-forest-night/75 p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="nc-focus-ring-dark inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-lime px-3 py-1.5 text-xs font-semibold text-forest-night hover:bg-clinical-white"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? t('visual.pause') : t('visual.play')}</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
            className="nc-focus-ring-dark min-h-[40px] cursor-pointer rounded-xl border border-clinical-white/18 px-3 py-1.5 font-mono text-xs text-clinical-white hover:border-lime"
          >
            {speed}×
          </button>

          <button
            type="button"
            onClick={() => setCameraView((v) => (v === 'front' ? 'side' : 'front'))}
            className="nc-focus-ring-dark inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border border-clinical-white/18 px-3 py-1.5 font-mono text-xs text-clinical-white hover:border-lime"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{cameraView === 'front' ? t('visual.cameraFront') : t('visual.cameraSide')}</span>
          </button>
        </div>

        <button
          type="button"
          aria-pressed={orbitEnabled}
          onClick={() => setOrbitEnabled((o) => !o)}
          className={`nc-focus-ring-dark inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border px-3 py-1.5 font-mono text-xs ${
            orbitEnabled
              ? 'border-lime bg-lime/15 text-lime'
              : 'border-clinical-white/18 text-sage-mist hover:border-lime/55'
          }`}
        >
          <Hand className="h-3.5 w-3.5" />
          <span>{orbitEnabled ? t('visual.orbitOn') : t('visual.orbitOff')}</span>
        </button>

        {!playing && (
          <div className="mt-1 flex w-full items-center gap-3 px-1 pt-1">
            <span className="font-mono text-[10px] text-sage-mist/80">{t('visual.phaseScrub')}</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={manualProgress}
              onChange={(e) => setManualProgress(Number(e.target.value))}
              aria-label={t('visual.phaseScrub')}
              className="h-2 flex-1 accent-lime"
            />
          </div>
        )}
      </div>
    </div>
  )
}
