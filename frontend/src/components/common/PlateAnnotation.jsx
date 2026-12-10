import { motion } from 'framer-motion'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

/**
 * Desktop & tablet editorial annotation with thin SVG leader line,
 * circular food marker dot, and DM Mono label.
 */
export function DesktopPlateAnnotation({
  annotation,
  copy,
  isActive,
  onSelect,
  index,
}) {
  const prefersReduced = useReducedMotionPreference()
  const isRight = annotation.align === 'right'

  // Convert plate percentage (inside 8%..92% inset photo) into 560x560 SVG coordinates
  const cx = ((8 + annotation.dotX * 0.84) / 100) * 560
  const cy = ((8 + annotation.dotY * 0.84) / 100) * 560

  // Anchor coordinates on the outer rim for clean horizontal leader extensions
  const labelPositions = {
    protein: { elbowX: 162, elbowY: 42, endX: 78, endY: 42, cardClass: '-left-4 top-[2%]' },
    fibre: { elbowX: 108, elbowY: 224, endX: 42, endY: 224, cardClass: '-left-8 xl:-left-10 top-[35%]' },
    iron: { elbowX: 112, elbowY: 416, endX: 48, endY: 416, cardClass: '-left-6 bottom-[17%]' },
    explore: { elbowX: 472, elbowY: 226, endX: 526, endY: 226, cardClass: '-right-8 xl:-right-10 top-[34%]' },
  }

  const layout = labelPositions[annotation.id]
  const linePath = `M ${cx} ${cy} L ${layout.elbowX} ${layout.elbowY} L ${layout.endX} ${layout.endY}`

  return (
    <div className="hidden md:block">
      {/* Leader line & dot in shared 560x560 coordinate overlay */}
      <svg
        viewBox="0 0 560 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        {prefersReduced ? (
          <path
            d={linePath}
            stroke={isActive ? '#1F5C3F' : 'rgba(31, 92, 63, 0.55)'}
            strokeWidth={isActive ? '1.75' : '1.2'}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <motion.path
            d={linePath}
            stroke={isActive ? '#1F5C3F' : 'rgba(31, 92, 63, 0.55)'}
            strokeWidth={isActive ? '1.75' : '1.2'}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              duration: 0.65,
              delay: 0.35 + index * 0.1,
              ease: ORGANIC_EASE,
            }}
          />
        )}

        {/* Outer subtle halo when active */}
        <circle
          cx={cx}
          cy={cy}
          r={isActive ? 9 : 6}
          fill={isActive ? 'rgba(183, 243, 74, 0.45)' : 'rgba(247, 242, 232, 0.85)'}
          className="transition-all duration-200"
        />
        <circle
          cx={cx}
          cy={cy}
          r="3.75"
          fill="#1F5C3F"
          stroke="#FBFDFB"
          strokeWidth="1.5"
        />
      </svg>

      {/* Interactive DM Mono label pill */}
      <motion.button
        type="button"
        onClick={() => onSelect(annotation.id)}
        onMouseEnter={() => onSelect(annotation.id)}
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.35,
          delay: 0.22 + index * 0.07,
          ease: ORGANIC_EASE,
        }}
        className={`nc-focus-ring absolute ${layout.cardClass} z-20 max-w-[152px] rounded-xl border px-3 py-2 text-left transition-colors duration-200 cursor-pointer ${
          isRight ? 'text-right' : 'text-left'
        } ${
          isActive
            ? 'border-leaf bg-clinical-white shadow-xs'
            : 'border-forest-night/16 bg-clinical-white/95 backdrop-blur-xs hover:border-leaf/45 hover:bg-clinical-white'
        }`}
      >
        <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-leaf">
          {copy.label}
        </span>
        <span className="mt-0.5 block font-sans text-xs font-medium text-forest-night/80">
          {copy.item}
        </span>
      </motion.button>
    </div>
  )
}

/**
 * Mobile tappable marker placed directly on the food item (>= 44px touch target).
 */
export function MobilePlateMarker({
  annotation,
  copy,
  isActive,
  onSelect,
  index,
}) {
  const leftPercent = 8 + annotation.dotX * 0.84
  const topPercent = 8 + annotation.dotY * 0.84

  return (
    <button
      type="button"
      onClick={() => onSelect(annotation.id)}
      aria-label={`${copy.label}: ${copy.item}`}
      aria-pressed={isActive}
      style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
      className="nc-focus-ring md:hidden absolute z-20 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-mono font-medium transition-all duration-200 ${
          isActive
            ? 'scale-110 border-forest-night bg-lime text-forest-night'
            : 'border-clinical-white bg-leaf/95 text-clinical-white'
        }`}
      >
        {index + 1}
      </span>
    </button>
  )
}
