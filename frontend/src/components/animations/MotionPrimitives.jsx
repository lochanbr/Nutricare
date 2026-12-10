import { motion } from 'framer-motion'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from './motionTokens'

export function FadeUp({
  children,
  delay = 0,
  duration = 0.55,
  y = 14,
  className = '',
  inView = false,
}) {
  const prefersReduced = useReducedMotionPreference()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  if (inView) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration, delay, ease: ORGANIC_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: ORGANIC_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
