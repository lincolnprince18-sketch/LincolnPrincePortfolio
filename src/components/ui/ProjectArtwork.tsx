import type { ProjectArt } from '../../content/projects'

/** Code-drawn diagrams used until real screenshots exist. */
export function ProjectArtwork({ art }: { art: ProjectArt }) {
  if (art === 'layers') {
    const layers = ['App', 'Application', 'Domain', 'Contracts', 'Shared']
    return (
      <svg viewBox="0 0 400 300" className="art" role="img" aria-label={`Layered architecture: ${layers.join(', then ')}`}>
        {layers.map((name, i) => (
          <g key={name} className="art__layer" style={{ ['--i' as string]: i - 2 }}>
            <rect x={60 + i * 10} y={34 + i * 48} width={280 - i * 20} height="38" rx="6" />
            <text x="200" y={58 + i * 48}>{name}</text>
          </g>
        ))}
      </svg>
    )
  }
  if (art === 'pipeline') {
    const steps = ['Shonglish message', 'Translation', 'Intent classification', 'Language model']
    return (
      <svg viewBox="0 0 400 300" className="art" role="img" aria-label={`Message flow: ${steps.join(', then ')}`}>
        <path className="art__flow" d="M200 40V262" />
        {steps.map((name, i) => (
          <g key={name} className="art__layer" style={{ ['--i' as string]: 0 }}>
            <rect x="90" y={22 + i * 70} width="220" height="40" rx="20" />
            <text x="200" y={47 + i * 70}>{name}</text>
          </g>
        ))}
      </svg>
    )
  }
  // An abstract room-by-night grid: an illustration, not a screenshot of the system.
  const booked = new Set(['0-1', '0-2', '0-3', '1-4', '1-5', '2-0', '2-1', '3-2', '3-3', '3-4', '3-5', '4-6'])
  return (
    <svg viewBox="0 0 400 300" className="art" role="img" aria-label="Abstract illustration of a booking grid">
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 7 }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            className={booked.has(`${row}-${col}`) ? 'art__cell is-booked' : 'art__cell'}
            style={{ ['--d' as string]: `${(row + col) * 35}ms` }}
            x={46 + col * 45}
            y={46 + row * 43}
            width="38"
            height="35"
            rx="5"
          />
        )),
      )}
    </svg>
  )
}
