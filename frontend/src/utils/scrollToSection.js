/**
 * Smoothly scrolls to a target element by ID while respecting reduced motion.
 */
export function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId)
  if (!element) return

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  element.scrollIntoView({
    behavior: prefersReduced ? 'auto' : 'smooth',
    block: 'start',
  })
}
