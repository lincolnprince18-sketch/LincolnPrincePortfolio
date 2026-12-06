import { useRef } from 'react'
import { journey } from '../content/journey'
import { Heading } from '../components/ui/Heading'
import { gsap, useMotion } from '../lib/motion'

export function Journey() {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, () => {
    gsap.fromTo(
      '.path',
      { '--progress': 0 },
      { '--progress': 1, ease: 'none', scrollTrigger: { trigger: '.path', start: 'top 75%', end: 'bottom 70%', scrub: 0.5 } },
    )
  })
  return (
    <section ref={ref} id="journey" className="section" aria-labelledby="journey-title">
      <Heading id="journey-title">THE JOURNEY.</Heading>
      <ol className="path">
        {journey.map((step) => (
          <li key={step.title}>
            <p className="path__place">{step.place}</p>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
