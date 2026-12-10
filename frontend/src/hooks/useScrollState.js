import { useEffect, useState } from 'react'

/**
 * Tracks whether the page has scrolled past the top threshold
 * and whether the sticky navbar currently sits over a dark-surface section.
 */
export function useScrollState(threshold = 24) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOverDarkSurface, setIsOverDarkSurface] = useState(false)

  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset
      setIsScrolled(scrollY > threshold)

      const darkSections = document.querySelectorAll('[data-surface="dark"]')
      const navTriggerY = 56
      let overDark = false

      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= navTriggerY && rect.bottom >= navTriggerY) {
          overDark = true
        }
      })

      setIsOverDarkSurface(overDark)
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [threshold])

  return { isScrolled, isOverDarkSurface }
}
