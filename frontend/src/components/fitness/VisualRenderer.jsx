import { Component, Suspense, lazy, useState } from 'react'
import { AlertCircle, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { resolveVisual } from '../../utils/fitness/visualResolver'
import { MuscleBodyMap } from './MuscleBodyMap'

const LazyExercise3DViewer = lazy(() =>
  import('./Exercise3DViewer').then((m) => ({ default: m.Exercise3DViewer })),
)

class Canvas3DBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

export function VisualRenderer({
  exercise,
  compact = false,
  allow3D = true,
}) {
  const { t } = useTranslation('fitness')
  const [forceSimpleView, setForceSimpleView] = useState(false)
  const [brokenUrls, setBrokenUrls] = useState(() => new Set())
  const [frameIndex, setFrameIndex] = useState(0)

  const visual = resolveVisual(exercise, {
    allow3D,
    forceSimpleView,
    brokenImageUrls: brokenUrls,
  })

  const markBrokenUrl = (url) => {
    setBrokenUrls((prev) => {
      if (prev.has(url)) return prev
      const next = new Set(prev)
      next.add(url)
      return next
    })
  }

  // Fallback content rendered below Tier 1 while lazy 3D loads or if WebGL errors out
  const simpleFallbackVisual = resolveVisual(exercise, {
    allow3D: false,
    forceSimpleView: true,
    brokenImageUrls: brokenUrls,
  })

  const renderTier234 = (vSpec) => {
    if (vSpec.tier === 2 && vSpec.photos.length > 0) {
      const safeIdx = Math.min(frameIndex, vSpec.photos.length - 1)
      const currentPhoto = vSpec.photos[safeIdx]
      const photoSrc = compact ? currentPhoto.thumbnailUrl || currentPhoto.url : currentPhoto.url
      const frameTag =
        vSpec.photos.length > 1
          ? safeIdx === 0
            ? t('visual.frameStart')
            : safeIdx === 1
              ? t('visual.frameEnd')
              : `${safeIdx + 1}/${vSpec.photos.length}`
          : t('visual.tier2Badge')

      return (
        <div className="space-y-2">
          <div
            className={`relative w-full overflow-hidden rounded-2xl border border-clinical-white/12 bg-forest-night ${
              compact ? 'aspect-[16/10]' : 'aspect-[16/10]'
            }`}
          >
            <img
              src={photoSrc}
              alt={`${exercise.name} — ${frameTag}`}
              loading="lazy"
              decoding="async"
              onError={() => markBrokenUrl(currentPhoto.url)}
              className="h-full w-full object-contain bg-clinical-white/95"
            />
            <span className="absolute bottom-2 left-2.5 rounded-full bg-forest-night/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-lime backdrop-blur-xs">
              {frameTag}
            </span>
            {vSpec.photos.length > 1 && (
              <div className="absolute bottom-2 right-2.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setFrameIndex((i) => (i - 1 + vSpec.photos.length) % vSpec.photos.length)
                  }
                  aria-label={t('visual.prevFrame')}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-forest-night/90 text-clinical-white hover:bg-lime hover:text-forest-night"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFrameIndex((i) => (i + 1) % vSpec.photos.length)}
                  aria-label={t('visual.nextFrame')}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-forest-night/90 text-clinical-white hover:bg-lime hover:text-forest-night"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )
    }

    if (vSpec.tier === 3) {
      return (
        <div className="rounded-2xl border border-clinical-white/12 bg-forest-night p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="rounded-full bg-clinical-white/10 px-2.5 py-0.5 font-mono text-[10px] text-sage-mist">
              {t('visual.tier3Badge')}
            </span>
          </div>
          <MuscleBodyMap
            primaryMuscles={exercise.primaryMuscles}
            secondaryMuscles={exercise.secondaryMuscles}
            compact={compact}
          />
        </div>
      )
    }

    return (
      <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-clinical-white/20 bg-forest-night/60 p-5 text-center text-sage-mist">
        <AlertCircle className="h-5 w-5 text-turmeric" />
        <p className="text-xs font-medium text-clinical-white">
          {t('visual.tier4Badge')}
        </p>
      </div>
    )
  }

  // In compact grid thumbnails, render lightweight Tier 2/3 with an honest "3D Available" badge
  if (compact) {
    return (
      <div className="relative">
        {renderTier234(simpleFallbackVisual)}
        {visual.tier === 1 && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 font-mono text-[10px] font-bold text-forest-night shadow-xs">
            <Sparkles className="h-3 w-3" />
            <span>3D</span>
          </span>
        )}
      </div>
    )
  }

  if (visual.tier === 1 && visual.animationKey) {
    const fallbackEl = renderTier234(simpleFallbackVisual)
    return (
      <Canvas3DBoundary fallback={fallbackEl}>
        <Suspense
          fallback={
            <div className="space-y-2">
              <div className="rounded-xl bg-forest-night/60 px-3 py-1.5 font-mono text-[11px] text-lime">
                {t('visual.loading3d')}
              </div>
              {fallbackEl}
            </div>
          }
        >
          <LazyExercise3DViewer
            animationKey={visual.animationKey}
            onFallbackToSimple={() => setForceSimpleView(true)}
            onSwitchSimpleView={() => setForceSimpleView(true)}
          />
        </Suspense>
      </Canvas3DBoundary>
    )
  }

  return (
    <div className="space-y-2">
      {forceSimpleView && (
        <button
          type="button"
          onClick={() => setForceSimpleView(false)}
          className="text-xs font-mono text-lime underline cursor-pointer"
        >
          {t('visual.restore3d')}
        </button>
      )}
      {renderTier234(visual)}
    </div>
  )
}
