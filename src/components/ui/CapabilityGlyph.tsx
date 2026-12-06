import type { Glyph } from '../../content/skills'

const paths: Record<Glyph, string> = {
  build: 'M60 14 102 38v44L60 106 18 82V38Z M18 38l42 24 42-24 M60 62v44',
  web: 'M12 24h96v72H12Z M12 42h96 M22 33h2 M32 33h2 M24 56h34v28H24Z M68 58h28 M68 70h28 M68 82h18',
  test: 'M52 16a36 36 0 1 1 0 72 36 36 0 0 1 0-72Z M78 78l28 28 M36 52l11 11 22-23',
  present: 'M14 22h92v58H14Z M60 80v16 M38 106l22-10 22 10 M50 38l26 13-26 13Z',
}

export function CapabilityGlyph({ glyph }: { glyph: Glyph }) {
  return (
    <svg className="glyph" viewBox="0 0 120 120" aria-hidden="true">
      <path d={paths[glyph]} pathLength={1} />
    </svg>
  )
}
