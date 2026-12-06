import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useMediaQuery'

/** Sparse drifting points behind the hero. 2D canvas, paused when off screen. */
export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dots = Array.from({ length: window.innerWidth < 700 ? 35 : 80 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.2 + 0.3,
      v: Math.random() * 0.006 + 0.002,
    }))
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    let last = 0

    const draw = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0
      last = t
      ctx.clearRect(0, 0, w, h)
      for (const d of dots) {
        d.y = (d.y - d.v * dt + 1) % 1
        ctx.globalAlpha = 0.15 + d.r * 0.22
        ctx.fillStyle = d.r > 1.1 ? '#29B6F6' : '#E9EDF5'
        ctx.beginPath()
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw)
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cancelAnimationFrame(raf)
      last = 0
      raf = requestAnimationFrame(draw)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      last = 0
      if (visible) raf = requestAnimationFrame(draw)
    })
    io.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [reduced])

  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
