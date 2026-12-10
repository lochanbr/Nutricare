import { motion } from 'framer-motion'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { ORGANIC_EASE } from './motionTokens'

/**
 * Editorial word-by-word headline reveal with subtle lime highlighter treatment.
 * Uses dark Forest Night text over soft Lime highlight for accessible contrast.
 */
export function RevealText({
  prefixText,
  madeText,
  highlightText,
  className = '',
}) {
  const prefersReduced = useReducedMotionPreference()
  const prefixWords = prefixText.split(' ').filter(Boolean)
  const madeWords = madeText ? madeText.split(' ').filter(Boolean) : []

  if (prefersReduced) {
    return (
      <h1 className={className}>
        <span className="block">{prefixText}</span>
        <span className="block">
          {madeText ? `${madeText} ` : ''}
          <span className="relative inline-block italic font-medium">
            <span
              aria-hidden="true"
              className="absolute -inset-x-1.5 bottom-1 top-[42%] -z-10 -rotate-1 rounded-md bg-lime/65"
            />
            {highlightText}
          </span>
        </span>
      </h1>
    )
  }

  return (
    <h1 className={className}>
      <span className="block">
        {prefixWords.map((word, index) => (
          <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
            <motion.span
              className="inline-block"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.55,
                delay: 0.06 + index * 0.055,
                ease: ORGANIC_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </span>

      <span className="block mt-0.5">
        {madeWords.map((word, index) => (
          <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
            <motion.span
              className="inline-block"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.55,
                delay: 0.06 + (prefixWords.length + index) * 0.055,
                ease: ORGANIC_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}

        <span className="relative inline-block align-bottom">
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: 0.5,
              delay: 0.08 + (prefixWords.length + madeWords.length) * 0.055 + 0.14,
              ease: ORGANIC_EASE,
            }}
            style={{ originX: 0 }}
            className="absolute -inset-x-2 bottom-1 top-[44%] -z-10 -rotate-[1.2deg] rounded-[7px] bg-lime/70"
          />
          <span className="inline-block overflow-hidden align-bottom px-0.5">
            <motion.span
              className="inline-block italic font-medium text-forest-night"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.58,
                delay: 0.06 + (prefixWords.length + madeWords.length) * 0.055,
                ease: ORGANIC_EASE,
              }}
            >
              {highlightText}
            </motion.span>
          </span>
        </span>
      </span>
    </h1>
  )
}
