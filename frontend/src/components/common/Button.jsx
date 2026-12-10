import { motion } from 'framer-motion'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from '../animations/motionTokens'

const VARIANT_CLASSES = {
  primary:
    'bg-leaf text-clinical-white hover:bg-forest-night border border-leaf nc-focus-ring',
  primaryDark:
    'bg-lime text-forest-night hover:bg-clinical-white border border-lime nc-focus-ring-dark',
  secondary:
    'bg-clinical-white/80 text-forest-night hover:bg-sage-mist border border-forest-night/18 nc-focus-ring',
  ghost:
    'bg-transparent text-forest-night hover:bg-sage-mist/70 border border-transparent nc-focus-ring',
}

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-4 py-2 text-sm',
  md: 'min-h-[48px] px-6 py-3 text-[0.95rem]',
  lg: 'min-h-[52px] px-7 py-3.5 text-base',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  onClick,
  disabled = false,
  ...props
}) {
  const prefersReduced = useReducedMotionPreference()

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={prefersReduced || disabled ? undefined : { y: -1 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.2, ease: ORGANIC_EASE }}
      className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans font-semibold tracking-[-0.01em] transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
