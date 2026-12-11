import { lazy, Suspense, useCallback, useState } from 'react'
import { useCampusStore } from '../state/useCampusStore'
import { CampusHud } from '../ui/hud/CampusHud'
import { CampusMinimap } from '../ui/minimap/CampusMinimap'
import { campus } from '../world/config/campus'
import { graphicsPresets, isMotionReduced } from '../world/config/graphics'
import { useReducedMotion } from '../world/config/useReducedMotion'
import { RenderBoundary } from './RenderBoundary'

const WorldViewport = lazy(() => import('../world/scene/WorldViewport'))

function ViewportError({ onRetry, message }: { onRetry: () => void; message: string }) {
  return (
    <div className="viewport-message">
      <p role="alert">{message}</p>
      <button type="button" onClick={onRetry}>Retry 3D view</button>
    </div>
  )
}

function Viewport({ onRetry }: { onRetry: () => void }) {
  const target = useCampusStore((state) => state.cameraTarget)
  const preset = useCampusStore((state) => state.graphicsPreset)
  const settings = graphicsPresets[preset]
  const systemMotion = useReducedMotion()
  const [status, setStatus] = useState<'loading' | 'ready' | 'lost'>('loading')
  const onReady = useCallback(() => setStatus('ready'), [])
  const onContextLost = useCallback(() => setStatus('lost'), [])

  return (
    <div
      className="viewport-renderer"
      data-render-status={status}
      data-reduced-motion={isMotionReduced(settings, systemMotion)}
    >
      <Suspense>
        <WorldViewport target={target} settings={settings} onReady={onReady} onContextLost={onContextLost} />
      </Suspense>
      {status === 'loading' && <p className="viewport-message" role="status">Loading 3D view…</p>}
      {status === 'lost' && <ViewportError message="The browser lost the 3D view." onRetry={onRetry} />}
    </div>
  )
}

export default function App() {
  const antialias = useCampusStore((state) => graphicsPresets[state.graphicsPreset].antialias)
  const [attempt, setAttempt] = useState(0)
  const retry = () => setAttempt((count) => count + 1)

  return (
    <div className="campus-shell">
      <CampusHud />
      <main className="campus-workspace" aria-label="3D campus foundation">
        <section className="campus-viewport" aria-label="Campus viewport">
          <RenderBoundary
            key={`${antialias}-${attempt}`}
            fallback={<ViewportError message="The 3D view couldn’t start. Check that your browser supports WebGL 2." onRetry={retry} />}
          >
            <Viewport onRetry={retry} />
          </RenderBoundary>
        </section>
        <footer className="campus-tools">
          <div className="viewport-caption">
            <p>Foundation preview</p>
            <p>{campus.dimensions.width} × {campus.dimensions.depth} units</p>
          </div>
          <CampusMinimap />
        </footer>
      </main>
    </div>
  )
}
