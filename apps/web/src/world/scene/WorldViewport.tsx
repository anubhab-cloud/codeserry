import { Canvas, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { CampusCamera } from '../camera/CampusCamera'
import type { GraphicsSettings } from '../config/graphics'
import { Environment } from '../effects/Environment'
import type { CameraTarget } from '../interactions/cameraTargets'
import { FoundationGround } from '../terrain/FoundationGround'

interface LifecycleProps {
  onReady: () => void
  onContextLost: () => void
}

function RendererLifecycle({ onReady, onContextLost }: LifecycleProps) {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const canvas = gl.domElement
    function handleContextLost(event: Event) {
      event.preventDefault()
      onContextLost()
    }

    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('webglcontextrestored', onReady)
    onReady()

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', onReady)
    }
  }, [gl, onReady, onContextLost])

  return null
}

interface WorldViewportProps extends LifecycleProps {
  target: CameraTarget
  settings: GraphicsSettings
}

export default function WorldViewport({ target, settings, onReady, onContextLost }: WorldViewportProps) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[...settings.dpr]}
      shadows={settings.shadowResolution > 0}
      gl={{ antialias: settings.antialias }}
      frameloop="demand"
      fallback={<p role="alert" className="viewport-message">This browser cannot display the 3D view.</p>}
    >
      <CampusCamera target={target} />
      <Environment settings={settings} />
      <FoundationGround />
      <RendererLifecycle onReady={onReady} onContextLost={onContextLost} />
    </Canvas>
  )
}
