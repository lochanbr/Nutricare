/**
 * Original NutriCare logomark:
 * An open circular plate rim ending in a minimal organic leaf silhouette.
 */
export function Logo({ darkSurface = false, className = '' }) {
  const strokeColor = darkSurface ? '#FBFDFB' : '#1F5C3F'
  const leafColor = darkSurface ? '#B7F34A' : '#1F5C3F'
  const dotColor = darkSurface ? '#0D2218' : '#B7F34A'

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-colors duration-300"
      >
        <path
          d="M24.2 10.6A10.2 10.2 0 1 0 26.2 16c0-1.18-.2-2.32-.58-3.38"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M25.4 6.2c-2.9.25-5.15 2.35-5.35 5.25 2.9-.25 5.15-2.35 5.35-5.25Z"
          fill={leafColor}
        />
        <circle cx="22.6" cy="9.1" r="1.15" fill={dotColor} />
      </svg>

      <span
        className={`font-display text-[1.35rem] font-semibold tracking-tight transition-colors duration-300 ${
          darkSurface ? 'text-clinical-white' : 'text-forest-night'
        }`}
      >
        Nutri<span className={darkSurface ? 'text-lime' : 'text-leaf'}>Care</span>
      </span>
    </span>
  )
}
