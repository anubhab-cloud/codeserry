import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useCampusStore } from '../state/useCampusStore'
import { CampusHud } from '../ui/hud/CampusHud'
import { CampusMinimap } from '../ui/minimap/CampusMinimap'
import { WalkControls } from '../ui/hud/WalkControls'
import { ActivityDialog } from '../ui/hud/ActivityDialog'
import { campus } from '../world/config/campus'
import { objectives, roomExit, roomStation, rooms } from '../world/interactions/districtScenes'
import { useCampusGame } from '../world/interactions/useCampusGame'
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
  const focus = useRef<HTMLDivElement>(null)
  const game = useCampusGame(focus)
  const { walk, scene, action, activity, loading } = game
  const reducedMotion = isMotionReduced(settings, systemMotion)
  const next = objectives.find(({ id }) => !game.progress.includes(id))
  const objective = next?.id
  useEffect(() => { useCampusStore.setState({ objective }) }, [objective])
  const onInteractKey = useEffectEvent((event: KeyboardEvent) => {
    if (status !== 'ready' || event.repeat || event.key.toLowerCase() !== 'e' ||
      (event.target instanceof HTMLElement && event.target.closest('button, select, input, textarea, dialog, [contenteditable]'))) return
    game.interact()
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onInteractKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <div
      className="viewport-renderer"
      ref={focus}
      tabIndex={-1}
      data-scene={scene}
      data-render-status={status}
      data-reduced-motion={isMotionReduced(settings, systemMotion)}
    >
      <Suspense>
        <WorldViewport target={target} settings={settings} onReady={onReady} onContextLost={onContextLost}
          walk={status === 'lost' ? null : walk} scene={scene} paused={loading || !!activity}
          reducedMotion={reducedMotion} onPosition={game.onPosition} />
      </Suspense>
      {status === 'ready' && !loading && !activity && (
        <div className="walk-overlay">
          {walk ? <>
            {scene === 'campus' ? <>
              <button type="button" onClick={game.inspect}>Inspect campus</button>
              <button type="button" onClick={() => game.start(campus.spawn.position)}>Reset to spawn</button>
              <label>Go to district <select value="" onChange={(event) => {
                const choice = event.currentTarget.value
                if (choice === 'guide') {
                  const [x, y, z] = campus.spawn.guide
                  game.start([x - 1.3, y, z + 0.8])
                }
                else if (choice === 'plaza') game.start([0, 0, 7])
                else {
                  const district = campus.districts.find(({ id }) => id === choice)
                  if (district) game.start(district.interaction.center)
                }
              }}>
                <option value="" disabled>Choose destination</option>
                <option value="guide">Hikari · South Gate</option><option value="plaza">Knowledge Plaza</option>
                {campus.districts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select></label>
            </> : <>
              <button type="button" onClick={() => game.start(roomStation)}>Go to station</button>
              <button type="button" onClick={() => game.start(roomExit)}>Go to exit</button>
            </>}
            {action && <button type="button" className="action-button" onClick={() => { game.interact(); focus.current?.focus() }}>
              {action.label} <kbd>E</kbd>
            </button>}
            <WalkControls />
          </> : <button type="button" onClick={() => game.start(campus.spawn.position)}>Walk campus</button>}
        </div>
      )}
      {walk && status === 'ready' && <div className="quest-tracker">
        <strong>{scene === 'campus' ? 'Knowledge Campus' : rooms[scene].name}</strong>
        <span>Journey of Knowledge · {game.progress.length}/{objectives.length}</span>
        <span>{next?.label ?? 'Exploration complete'}</span>
      </div>}
      {loading && <p className="viewport-message" role="status">Entering district…</p>}
      {game.error && <p className="scene-error" role="alert">{game.error}</p>}
      {activity && <ActivityDialog key={activity} station={activity} onClose={game.closeActivity} />}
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
      <main className="campus-workspace" aria-label="3D campus greybox">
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
            <p>Campus greybox</p>
            <p>{campus.dimensions.width} × {campus.dimensions.depth} units</p>
          </div>
          <CampusMinimap />
        </footer>
      </main>
    </div>
  )
}
