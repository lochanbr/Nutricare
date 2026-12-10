import { FITNESS_IMAGES } from '../../data/fitnessImages'

function MovementDiagramSvg({ pattern }) {
  // Purpose-drawn minimal figure silhouettes showing joint alignment & movement path
  switch (pattern) {
    case 'squat':
    case 'full_body':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="62" cy="28" r="9" fill="#B7F34A" />
          <path d="M62 39 L56 68 L38 82 L44 106" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M56 50 L82 48" stroke="#B7F34A" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M118 32 L118 82" stroke="#B7F34A" strokeWidth="2" strokeDasharray="4 4" />
          <polygon points="118,90 112,78 124,78" fill="#B7F34A" />
          <text x="128" y="60" fill="#E4EBDC" fontSize="9" fontFamily="monospace">Hips Back</text>
          <text x="128" y="73" fill="#B7F34A" fontSize="9" fontFamily="monospace">Heels Down</text>
        </svg>
      )
    case 'hinge':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="96" cy="40" r="9" fill="#B7F34A" />
          <path d="M88 45 L56 62 L62 104" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M76 50 L74 82" stroke="#B7F34A" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M52 54 Q40 60 48 72" stroke="#B7F34A" strokeWidth="2" fill="none" />
          <text x="108" y="68" fill="#E4EBDC" fontSize="9" fontFamily="monospace">Flat Spine</text>
          <text x="108" y="81" fill="#B7F34A" fontSize="9" fontFamily="monospace">Hip Hinge</text>
        </svg>
      )
    case 'push':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="48" cy="42" r="8" fill="#B7F34A" />
          <path d="M54 49 L126 78" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M68 56 L62 86" stroke="#B7F34A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <line x1="28" y1="88" x2="146" y2="88" stroke="#1F5C3F" strokeWidth="3" strokeLinecap="round" />
          <text x="86" y="42" fill="#E4EBDC" fontSize="9" fontFamily="monospace">45° Elbows</text>
          <text x="86" y="55" fill="#B7F34A" fontSize="9" fontFamily="monospace">Brace Core</text>
        </svg>
      )
    case 'pull':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="76" cy="34" r="9" fill="#B7F34A" />
          <path d="M72 44 L54 74 L58 104" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M68 50 L44 46 L52 72" stroke="#B7F34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x="96" y="56" fill="#E4EBDC" fontSize="9" fontFamily="monospace">Elbow to Hip</text>
          <text x="96" y="69" fill="#B7F34A" fontSize="9" fontFamily="monospace">Squeeze Back</text>
        </svg>
      )
    case 'lunge':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="88" cy="24" r="9" fill="#B7F34A" />
          <path d="M88 35 L88 64 L56 80 L56 104" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M88 64 L118 82 L128 102" stroke="#E4EBDC" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x="114" y="42" fill="#B7F34A" fontSize="9" fontFamily="monospace">Tall Torso</text>
        </svg>
      )
    case 'core':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="42" cy="52" r="8" fill="#B7F34A" />
          <path d="M50 56 L136 74" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M58 58 L54 84 L70 84" stroke="#B7F34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="28" y1="86" x2="152" y2="86" stroke="#1F5C3F" strokeWidth="3" strokeLinecap="round" />
          <text x="80" y="42" fill="#E4EBDC" fontSize="9" fontFamily="monospace">Neutral Spine</text>
        </svg>
      )
    case 'cardio':
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="86" cy="26" r="8" fill="#B7F34A" />
          <path d="M84 36 L78 66 L52 84 L44 104" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M78 66 L104 68 L108 98" stroke="#B7F34A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M26 56 Q44 48 62 56" stroke="#B7F34A" strokeWidth="2" strokeDasharray="3 3" fill="none" />
          <text x="116" y="48" fill="#E4EBDC" fontSize="9" fontFamily="monospace">Steady Pace</text>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <circle cx="64" cy="40" r="8" fill="#B7F34A" />
          <path d="M68 48 Q84 62 96 64 L132 76" stroke="#FBFDFB" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M74 54 L88 28" stroke="#B7F34A" strokeWidth="4" strokeLinecap="round" fill="none" />
          <line x1="28" y1="90" x2="152" y2="90" stroke="#1F5C3F" strokeWidth="3" strokeLinecap="round" />
          <text x="98" y="34" fill="#E4EBDC" fontSize="9" fontFamily="monospace">Calm Breath</text>
          <text x="98" y="48" fill="#B7F34A" fontSize="9" fontFamily="monospace">Easy Range</text>
        </svg>
      )
  }
}

export function ExerciseDemonstration({ exercise, compact = false }) {
  const realPhoto = exercise?.photoKey ? FITNESS_IMAGES[exercise.photoKey] : null

  if (realPhoto) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl bg-forest-night ${
          compact ? 'aspect-[16/9]' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={realPhoto.src}
          alt={exercise.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute bottom-2 left-2.5 rounded-full bg-forest-night/85 px-2.5 py-0.5 font-mono text-[10px] text-lime backdrop-blur-xs">
          Demo Photo · {realPhoto.credit}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-clinical-white/12 bg-forest-night p-3 text-clinical-white ${
        compact ? 'aspect-[16/9]' : 'aspect-[16/10]'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-dark-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-lime">
          Movement Illustration
        </span>
        <span className="font-mono text-[10px] text-clinical-white/60">
          {exercise?.category}
        </span>
      </div>
      <div className="flex-1 min-h-0 py-1">
        <MovementDiagramSvg pattern={exercise?.illustrationType || exercise?.movementPattern} />
      </div>
      <p className="truncate font-mono text-[10px] text-clinical-white/70">
        {exercise?.instructions?.startingPosition}
      </p>
    </div>
  )
}
