import { motion } from 'framer-motion'
import { BODY_AREAS } from '../../data/bodySignalsData'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

export function BodyMapIllustration({
  mode,
  selectedAreaId,
  highlightedAreaIds = [],
  onSelectArea,
}) {
  const prefersReduced = useReducedMotionPreference()

  const activeArea =
    BODY_AREAS.find((area) => area.id === selectedAreaId) || BODY_AREAS[0]

  return (
    <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[380px] select-none">
      {/* Subtle radial editorial aura behind silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-radial from-leaf/25 via-transparent to-transparent blur-xl"
      />

      <div className="relative aspect-[400/580] w-full">
        {/* Healthcare Line-Art Silhouette & Connecting Line */}
        <svg
          viewBox="0 0 400 580"
          fill="none"
          role="img"
          aria-label="Interactive human body illustration with selectable nutrition areas"
          className="h-full w-full"
        >
          {/* Subtle coordinate grid rings */}
          <circle
            cx="200"
            cy="230"
            r="168"
            stroke="rgba(251, 253, 251, 0.06)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <line
            x1="200"
            y1="16"
            x2="200"
            y2="564"
            stroke="rgba(183, 243, 74, 0.08)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />

          {/* Anatomically neutral front-facing silhouette */}
          <g
            stroke="rgba(251, 253, 251, 0.45)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="rgba(31, 92, 63, 0.14)"
          >
            {/* Head & crown */}
            <ellipse cx="200" cy="74" rx="31" ry="39" />
            {/* Hairline subtle contour */}
            <path
              d="M 171 62 C 178 40 222 40 229 62"
              fill="none"
              stroke="rgba(183, 243, 74, 0.25)"
              strokeWidth="1.25"
            />
            {/* Neutral facial reference marks (eyes & mouth contour) */}
            <path
              d="M 185 73 h 6 M 209 73 h 6 M 192 99 Q 200 103 208 99"
              fill="none"
              stroke="rgba(251, 253, 251, 0.26)"
              strokeWidth="1.25"
            />

            {/* Neck, shoulders, arms, torso & legs continuous outline */}
            <path d="M 186 112 L 184 128 C 166 132 142 138 134 156 L 114 236 L 94 310 C 91 320 96 328 103 326 C 109 324 114 314 118 302 L 138 228 L 146 184 L 150 264 L 144 306 L 156 428 L 160 540 C 160 552 178 554 182 544 L 188 428 L 198 318 L 202 318 L 212 428 L 218 544 C 222 554 240 552 240 540 L 244 428 L 256 306 L 250 264 L 254 184 L 262 228 L 282 302 C 286 314 291 324 297 326 C 304 328 309 320 306 310 L 286 236 L 266 156 C 258 138 234 132 216 128 L 214 112" />
          </g>

          {/* Subtle internal anatomical guides (ribcage, circulation, digestive, knee joints) */}
          <g
            stroke="rgba(183, 243, 74, 0.16)"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
          >
            {/* Ribcage / chest arc */}
            <path d="M 168 156 C 176 144 224 144 232 156" />
            <path d="M 172 172 C 184 164 216 164 228 172" />
            {/* Heart/circulation gentle emblem */}
            <circle cx="218" cy="156" r="10" strokeDasharray="2 3" />
            {/* Digestive gentle spiral */}
            <path d="M 186 238 C 186 228 216 228 216 244 C 216 260 184 260 188 248" />
            {/* Knee joint guides */}
            <path d="M 164 432 Q 174 424 184 432 M 216 432 Q 226 424 236 432" />
          </g>

          {/* Active connecting line in Body Area mode */}
          {mode === 'area' && activeArea && (
            <g>
              {prefersReduced ? (
                <path
                  d={`M ${activeArea.hotspot.x} ${activeArea.hotspot.y} L ${activeArea.hotspot.elbowX} ${activeArea.hotspot.elbowY}`}
                  stroke="#B7F34A"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              ) : (
                <motion.path
                  key={activeArea.id}
                  d={`M ${activeArea.hotspot.x} ${activeArea.hotspot.y} L ${activeArea.hotspot.elbowX} ${activeArea.hotspot.elbowY}`}
                  stroke="#B7F34A"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.38, ease: ORGANIC_EASE }}
                />
              )}
            </g>
          )}
        </svg>

        {/* Active region floating tag inside SVG overlay (non-overlapping elbow anchor) */}
        {mode === 'area' && activeArea && (
          <motion.div
            key={activeArea.id}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            style={{
              left: `${(activeArea.hotspot.elbowX / 400) * 100}%`,
              top: `${(activeArea.hotspot.elbowY / 580) * 100}%`,
            }}
            className={`pointer-events-none absolute z-20 -translate-y-1/2 rounded-full border border-lime/65 bg-forest-night/95 px-2.5 py-1 font-mono text-[10px] font-medium text-lime whitespace-nowrap ${
              activeArea.hotspot.elbowX > 200
                ? '-translate-x-1/4 sm:translate-x-0'
                : '-translate-x-3/4 sm:-translate-x-full'
            }`}
          >
            {activeArea.name}
          </motion.div>
        )}

        {/* Interactive Hotspot Buttons (>= 44x44px hit targets) */}
        {BODY_AREAS.map((area) => {
          const isSelected = mode === 'area' && area.id === selectedAreaId
          const isNutrientHighlight =
            mode === 'nutrient' && highlightedAreaIds.includes(area.id)
          const isActive = isSelected || isNutrientHighlight

          return (
            <button
              key={area.id}
              type="button"
              aria-label={`Inspect ${area.name}`}
              aria-pressed={isActive}
              onClick={() => onSelectArea(area.id)}
              style={{
                left: `${(area.hotspot.x / 400) * 100}%`,
                top: `${(area.hotspot.y / 580) * 100}%`,
              }}
              className="nc-focus-ring-dark group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
            >
              {/* Soft outer pulse for active hotspot */}
              {isActive && !prefersReduced && (
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.7 }}
                  animate={{ scale: [0.95, 1.55, 0.95], opacity: [0.65, 0.15, 0.65] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute h-6 w-6 rounded-full bg-lime/45"
                />
              )}

              <span
                className={`relative inline-flex rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'h-4 w-4 border-forest-night bg-lime scale-110'
                    : 'h-3 w-3 border-clinical-white/80 bg-leaf group-hover:scale-125 group-hover:bg-lime group-hover:border-forest-night'
                }`}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
