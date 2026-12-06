import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useMediaQuery'
import { createCore, type CoreHandle } from './createCore'

/** Thin React wrapper: owns the lifecycle, the scene lives in createCore. */
export default function DigitalCore({ built, onFail }: { built: boolean; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const core = useRef<CoreHandle | null>(null)
  const reducedMotion = useReducedMotion()
  const latest = useRef({ built, onFail })
  latest.current = { built, onFail }

  useEffect(() => {
    try {
      core.current = createCore(host.current!, {
        built: latest.current.built,
        reducedMotion,
        onFail: () => latest.current.onFail(),
      })
    } catch (error) {
      console.warn('Digital Core unavailable, showing the static version.', error)
      latest.current.onFail()
    }
    return () => {
      core.current?.dispose()
      core.current = null
    }
  }, [reducedMotion])

  useEffect(() => core.current?.setBuilt(built), [built])

  return (
    <div
      ref={host}
      className="core"
      role="img"
      aria-label="The Digital Core: a glowing centre inside a glass sphere, circled by three chrome rings"
    />
  )
}
