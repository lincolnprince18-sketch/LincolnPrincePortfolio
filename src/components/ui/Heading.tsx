import { useRef } from 'react'
import { gsap, useMotion } from '../../lib/motion'

/**
 * Section heading that goes from outline to solid as you scroll to it. Only paint
 * properties change: animating letter width would reflow the page mid-scroll.
 */
export function Heading({ id, children }: { id: string; children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useMotion(ref, () => {
    gsap.fromTo(
      ref.current,
      { '--ink': 0 },
      { '--ink': 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 95%', end: 'top 58%', scrub: 0.4 } },
    )
  })
  return (
    <h2 ref={ref} id={id} className="display">
      {children}
    </h2>
  )
}
