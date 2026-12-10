import { useTranslation } from 'react-i18next'

function MuscleRegion({
  id,
  d,
  cx,
  cy,
  rx,
  ry,
  fill,
  stroke,
  label,
  interactive,
  selected,
  onToggleMuscle,
}) {
  const commonProps = {
    fill,
    stroke,
    strokeWidth: '1.2',
    className: interactive ? 'cursor-pointer transition-opacity hover:opacity-85' : '',
    role: interactive ? 'button' : undefined,
    tabIndex: interactive ? 0 : undefined,
    'aria-label': interactive ? label : undefined,
    'aria-pressed': interactive ? selected : undefined,
    onClick: interactive && onToggleMuscle ? () => onToggleMuscle(id) : undefined,
    onKeyDown:
      interactive && onToggleMuscle
        ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onToggleMuscle(id)
            }
          }
        : undefined,
  }
  if (d) return <path d={d} {...commonProps} />
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} {...commonProps} />
}

/**
 * Clean Original SVG Anatomical Front & Back Muscle Map.
 * Primary muscles use Lime (#B7F34A), secondary muscles use Soft Sage/Emerald (#54C488).
 * Always accompanied by accessible text labels so information is never conveyed by colour alone.
 */
export function MuscleBodyMap({
  primaryMuscles = [],
  secondaryMuscles = [],
  selectedMuscles = [],
  interactive = false,
  onToggleMuscle = null,
  compact = false,
}) {
  const { t } = useTranslation('fitness')
  const primarySet = new Set(primaryMuscles)
  const secondarySet = new Set(secondaryMuscles)
  const selectedSet = new Set(selectedMuscles)

  const getRegionProps = (id) => {
    const isPrimary = selectedSet.has(id) || primarySet.has(id)
    const isSecondary = secondarySet.has(id)
    return {
      id,
      fill: isPrimary ? '#B7F34A' : isSecondary ? '#54C488' : 'rgba(228, 235, 220, 0.14)',
      stroke: isPrimary || isSecondary ? '#0D2218' : 'rgba(251, 253, 251, 0.25)',
      label: t(`muscles.${id}`, { defaultValue: id }),
      interactive,
      selected: selectedSet.has(id),
      onToggleMuscle,
    }
  }

  const allShown = Array.from(new Set([...primaryMuscles, ...secondaryMuscles]))

  return (
    <div className="space-y-3">
      <div className={`grid grid-cols-2 gap-3 ${compact ? 'max-w-[260px] mx-auto' : 'max-w-[340px] mx-auto'}`}>
        {/* FRONT VIEW */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 120 220" className="w-full h-auto" role="img" aria-label={t('visual.frontView')}>
            <circle cx="60" cy="22" r="12" fill="rgba(228,235,220,0.12)" stroke="rgba(251,253,251,0.22)" strokeWidth="1.2" />
            <path d="M40 38 L80 38 L86 98 L78 134 L42 134 L34 98 Z" fill="rgba(228,235,220,0.06)" stroke="rgba(251,253,251,0.15)" strokeWidth="1" />
            <MuscleRegion {...getRegionProps('shoulders')} cx="35" cy="48" rx="9" ry="8" />
            <MuscleRegion {...getRegionProps('shoulders')} cx="85" cy="48" rx="9" ry="8" />
            <MuscleRegion {...getRegionProps('chest')} d="M44 46 L76 46 L74 68 L46 68 Z" />
            <MuscleRegion {...getRegionProps('biceps')} cx="29" cy="70" rx="6" ry="12" />
            <MuscleRegion {...getRegionProps('biceps')} cx="91" cy="70" rx="6" ry="12" />
            <MuscleRegion {...getRegionProps('forearms')} cx="26" cy="96" rx="5" ry="12" />
            <MuscleRegion {...getRegionProps('forearms')} cx="94" cy="96" rx="5" ry="12" />
            <MuscleRegion {...getRegionProps('core')} d="M48 70 L72 70 L70 116 L50 116 Z" />
            <MuscleRegion {...getRegionProps('quadriceps')} d="M42 126 L57 126 L55 168 L41 168 Z" />
            <MuscleRegion {...getRegionProps('quadriceps')} d="M63 126 L78 126 L79 168 L65 168 Z" />
            <MuscleRegion {...getRegionProps('calves')} cx="48" cy="188" rx="6" ry="14" />
            <MuscleRegion {...getRegionProps('calves')} cx="72" cy="188" rx="6" ry="14" />
          </svg>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-sage-mist/75">
            {t('visual.frontView')}
          </span>
        </div>

        {/* BACK VIEW */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 120 220" className="w-full h-auto" role="img" aria-label={t('visual.backView')}>
            <circle cx="60" cy="22" r="12" fill="rgba(228,235,220,0.12)" stroke="rgba(251,253,251,0.22)" strokeWidth="1.2" />
            <path d="M40 38 L80 38 L86 98 L78 134 L42 134 L34 98 Z" fill="rgba(228,235,220,0.06)" stroke="rgba(251,253,251,0.15)" strokeWidth="1" />
            <MuscleRegion {...getRegionProps('shoulders')} cx="35" cy="48" rx="8" ry="8" />
            <MuscleRegion {...getRegionProps('shoulders')} cx="85" cy="48" rx="8" ry="8" />
            <MuscleRegion {...getRegionProps('back')} d="M44 44 L76 44 L72 82 L48 82 Z" />
            <MuscleRegion {...getRegionProps('triceps')} cx="29" cy="70" rx="6" ry="12" />
            <MuscleRegion {...getRegionProps('triceps')} cx="91" cy="70" rx="6" ry="12" />
            <MuscleRegion {...getRegionProps('lower_back')} d="M49 84 L71 84 L69 106 L51 106 Z" />
            <MuscleRegion {...getRegionProps('glutes')} d="M43 108 L77 108 L78 130 L42 130 Z" />
            <MuscleRegion {...getRegionProps('hamstrings')} d="M42 134 L57 134 L56 170 L43 170 Z" />
            <MuscleRegion {...getRegionProps('hamstrings')} d="M63 134 L78 134 L77 170 L64 170 Z" />
            <MuscleRegion {...getRegionProps('calves')} cx="48" cy="188" rx="6" ry="14" />
            <MuscleRegion {...getRegionProps('calves')} cx="72" cy="188" rx="6" ry="14" />
          </svg>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-sage-mist/75">
            {t('visual.backView')}
          </span>
        </div>
      </div>

      {/* Text legend (never colour-only) */}
      {!interactive && allShown.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
          {primaryMuscles.map((m) => (
            <span
              key={`p-${m}`}
              className="rounded-full bg-lime/20 border border-lime/45 px-2.5 py-0.5 font-mono text-lime"
            >
              {t('visual.primaryTag')}: {t(`muscles.${m}`, { defaultValue: m })}
            </span>
          ))}
          {secondaryMuscles.map((m) => (
            <span
              key={`s-${m}`}
              className="rounded-full bg-leaf/35 border border-clinical-white/20 px-2.5 py-0.5 font-mono text-sage-mist"
            >
              {t('visual.secondaryTag')}: {t(`muscles.${m}`, { defaultValue: m })}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
