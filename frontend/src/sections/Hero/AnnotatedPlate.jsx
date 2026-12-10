import { useState } from 'react'
import heroThaliImg from '../../assets/hero-thali.jpg'
import { PLATE_ANNOTATIONS } from '../../data/heroData'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { HeroPlateThread } from '../../components/animations/ContinuousThread'
import {
  DesktopPlateAnnotation,
  MobilePlateMarker,
} from '../../components/common/PlateAnnotation'

export function AnnotatedPlate() {
  const { t } = useHealthJourney()
  const [activeId, setActiveId] = useState('protein')

  const activeCopy = t.annotations[activeId] || t.annotations.protein

  return (
    <div className="relative mx-auto w-full max-w-[540px] md:px-10 lg:px-14">
      {/* Main square stage so photo, leader lines, and circular green thread share exact center */}
      <div className="relative mx-auto aspect-square w-full max-w-[360px] sm:max-w-[420px] md:max-w-[440px] lg:max-w-[460px]">
        {/* Continuous Green Thread wrapping the plate and exiting downward */}
        <HeroPlateThread className="absolute left-0 top-0 z-10 w-full aspect-[560/680]" />

        {/* Circular overhead meal photograph — visible immediately */}
        <div className="absolute inset-[8.5%] z-0 overflow-hidden rounded-full border border-forest-night/12 bg-sage-mist">
          <img
            src={heroThaliImg}
            alt={t.hero.plateAlt}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="h-full w-full scale-[1.04] object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-forest-night/10"
          />
        </div>

        {/* Desktop/Tablet leader-line annotations + Mobile 44px markers */}
        {PLATE_ANNOTATIONS.map((annotation, index) => {
          const copy = t.annotations[annotation.id]
          const isActive = activeId === annotation.id
          return (
            <div key={annotation.id}>
              <DesktopPlateAnnotation
                annotation={annotation}
                copy={copy}
                isActive={isActive}
                onSelect={setActiveId}
                index={index}
              />
              <MobilePlateMarker
                annotation={annotation}
                copy={copy}
                isActive={isActive}
                onSelect={setActiveId}
                index={index}
              />
            </div>
          )
        })}
      </div>

      {/* Qualitative food readout card + mobile marker bar */}
      <div className="relative z-20 mx-auto mt-4 max-w-[420px] rounded-2xl border border-forest-night/12 bg-clinical-white/90 px-4 py-3 backdrop-blur-xs">
        <div className="md:hidden mb-2.5 flex flex-wrap items-center gap-1.5">
          {PLATE_ANNOTATIONS.map((annotation, index) => {
            const copy = t.annotations[annotation.id]
            const isSelected = activeId === annotation.id
            return (
              <button
                key={annotation.id}
                type="button"
                onClick={() => setActiveId(annotation.id)}
                className={`nc-focus-ring inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-leaf bg-leaf text-clinical-white'
                    : 'border-forest-night/12 bg-paper text-forest-night/80'
                }`}
              >
                <span>0{index + 1}</span>
                <span>{copy.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-leaf">
            {activeCopy.label} · {activeCopy.item}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-forest-night/78">
          {activeCopy.note}
        </p>
        <p className="md:hidden mt-1.5 font-mono text-[10px] text-forest-night/50">
          {t.hero.plateHint}
        </p>
      </div>
    </div>
  )
}
