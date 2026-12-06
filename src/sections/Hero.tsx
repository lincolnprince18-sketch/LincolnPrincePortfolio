import { lazy, Suspense, useRef, useState } from 'react'
import { profile } from '../content/profile'
import { gsap, useMotion } from '../lib/motion'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { CoreFallback } from '../three/CoreFallback'
import { Particles } from '../components/ui/Particles'
import { supportsWebGL } from '../three/support'

// Three.js is large, so it only downloads after the text is on screen.
const DigitalCore = lazy(() => import('../three/DigitalCore'))

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [built, setBuilt] = useState(true)
  const [webgl, setWebgl] = useState(supportsWebGL)

  useMotion(ref, () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    // Each headline line rises as an outline, then fills: imagined, then built.
    tl.from('.hero__line > span', { yPercent: 108, '--wdth': 66, duration: 1.1, stagger: 0.12 }, 0.1)
      .fromTo('.hero__fill', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, stagger: 0.14, ease: 'power2.inOut' }, 0.75)
      .fromTo('.hero__outline', { opacity: 1 }, { opacity: 0, duration: 0.4 }, 1.9)
      .set('.hero__fill', { clearProps: 'clipPath' }, 2)
      .from('.hero__role', { opacity: 0, x: -16, duration: 0.7 }, 0.2)
      .from('.hero__after > *', { opacity: 0, y: 18, duration: 0.8, stagger: 0.09 }, 1)
      .from('.hero__stage', { opacity: 0, scale: 0.92, duration: 1.6 }, 0.25)
  })

  return (
    <section ref={ref} id="top" className="hero" aria-labelledby="hero-title">
      <Particles />
      <div className="hero__copy">
        <p className="hero__role">{profile.role.toUpperCase()}</p>
        <h1 id="hero-title" className="hero__title" aria-label="I build what I imagine.">
          {profile.headline.map((line) => (
            <span className="hero__line" key={line} aria-hidden="true">
              <span>
                <span className="hero__outline">{line}</span>
                <span className="hero__fill">{line}</span>
              </span>
            </span>
          ))}
        </h1>
        <div className="hero__after">
          <p className="hero__intro">{profile.intro}</p>
          <div className="hero__actions">
            <a className="btn" href="#projects">Explore My Work</a>
            <a className="btn btn--ghost" href="#journey">View My Journey</a>
          </div>
          <p className="hero__tagline">{profile.tagline}</p>
        </div>
      </div>

      <div className="hero__visual">
        <div className="hero__stage">
          {webgl ? (
            <ErrorBoundary fallback={<CoreFallback built={built} />}>
              <Suspense fallback={<CoreFallback built={built} />}>
                <DigitalCore built={built} onFail={() => setWebgl(false)} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <CoreFallback built={built} />
          )}
        </div>
        <div className="switch" role="group" aria-label="Digital Core view">
          <button aria-pressed={!built} onClick={() => setBuilt(false)}>Imagined</button>
          <button aria-pressed={built} onClick={() => setBuilt(true)}>Built</button>
        </div>
      </div>
    </section>
  )
}
