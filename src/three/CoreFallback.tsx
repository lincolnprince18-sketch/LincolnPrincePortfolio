/** Static SVG version of the Digital Core: shown while loading and without WebGL. */
export function CoreFallback({ built }: { built: boolean }) {
  return (
    <svg className="core-fallback" viewBox="-200 -200 400 400" role="img" aria-label="The Digital Core: a sphere with three orbital rings">
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#E9EDF5" />
          <stop offset="0.18" stopColor="#6557FF" />
          <stop offset="1" stopColor="#6557FF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9EDF5" />
          <stop offset="0.45" stopColor="#3a4566" />
          <stop offset="0.7" stopColor="#29B6F6" />
          <stop offset="1" stopColor="#6557FF" />
        </linearGradient>
      </defs>
      {built && <circle r="120" fill="url(#glow)" />}
      <circle r="92" fill="none" stroke="#29B6F6" strokeOpacity="0.5" strokeDasharray={built ? undefined : '3 6'} />
      {[-24, 38, 98].map((angle, i) => (
        <ellipse
          key={angle}
          rx={172 - i * 18}
          ry={54 - i * 4}
          transform={`rotate(${angle})`}
          fill="none"
          stroke="url(#chrome)"
          strokeWidth={built ? 5 - i : 1}
          strokeDasharray={built ? undefined : '4 5'}
        />
      ))}
    </svg>
  )
}
