import { useRef } from 'react'
import { lifecycle } from '../content/journey'
import { Heading } from '../components/ui/Heading'
import { gsap, useMotion } from '../lib/motion'

export function About() {
  const ref = useRef<HTMLElement>(null)
  useMotion(ref, () => {
    // The line travels through the four stages as you scroll.
    gsap.fromTo(
      '.cycle',
      { '--progress': 0 },
      { '--progress': 1, ease: 'none', scrollTrigger: { trigger: '.cycle', start: 'top 85%', end: 'bottom 55%', scrub: 0.5 } },
    )
  })
  return (
    <section ref={ref} id="about" className="section" aria-labelledby="about-title">
      <Heading id="about-title">MORE THAN A DEVELOPER.</Heading>
      <p className="lead">
        Software engineering is more than writing code. It is understanding a problem, building something that solves it,
        proving that it works, keeping it working, and explaining it to the people who need it.
      </p>
      <ol className="cycle">
        {lifecycle.map((stage) => (
          <li key={stage.verb}>
            <h3>{stage.verb}</h3>
            <p>{stage.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
