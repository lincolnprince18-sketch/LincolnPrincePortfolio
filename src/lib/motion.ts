import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Runs GSAP code scoped to an element, only for people who allow motion.
 * The CSS shows the finished state by default, so nothing is hidden if this
 * never runs.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, animate: () => void) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope.current ?? undefined)
    mm.add('(prefers-reduced-motion: no-preference)', animate)
    return () => mm.revert()
    // Animations are set up once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export { gsap }
