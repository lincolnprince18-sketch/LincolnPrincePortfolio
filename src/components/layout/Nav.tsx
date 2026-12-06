import { useEffect, useRef, useState } from 'react'
import { navLinks, profile } from '../../content/profile'

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      // The active section is the last one whose top has passed the upper third.
      let current = ''
      for (const { id } of navLinks) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact'
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // While the mobile menu is open: lock the page, trap focus away from it, close on Escape.
  useEffect(() => {
    if (!open) return
    const behind = [document.getElementById('main'), document.querySelector('footer')]
    behind.forEach((el) => el?.setAttribute('inert', ''))
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const wide = window.matchMedia('(min-width: 861px)')
    const onWide = () => wide.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      behind.forEach((el) => el?.removeAttribute('inert'))
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  // Unlock before the browser follows the anchor, or the jump is swallowed.
  const close = () => {
    document.body.style.overflow = ''
    document.getElementById('main')?.removeAttribute('inert')
    document.querySelector('footer')?.removeAttribute('inert')
    setOpen(false)
  }

  return (
    <header className={`nav${scrolled || open ? ' nav--solid' : ''}`}>
      <a className="wordmark" href="#top" onClick={close}>
        {profile.brand.toUpperCase()}<span aria-hidden="true">.</span>
      </a>
      <button
        ref={toggle}
        className="nav__toggle"
        aria-expanded={open}
        aria-controls="nav-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="nav-menu" className={`nav__menu${open ? ' is-open' : ''}`} aria-label="Main">
        <ul>
          {navLinks.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} onClick={close} aria-current={active === id ? 'true' : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a className="btn btn--small" href="#contact" onClick={close}>Let’s Talk</a>
      </nav>
    </header>
  )
}
