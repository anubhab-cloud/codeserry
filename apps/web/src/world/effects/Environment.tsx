import { campus } from '../config/campus'
import type { GraphicsSettings } from '../config/graphics'

const background = '#192a28'

export function Environment({ settings }: { settings: GraphicsSettings }) {
  const extent = Math.max(campus.dimensions.width, campus.dimensions.depth)
  const shadowRadius = extent * 0.65
  return (
    <>
      <color attach="background" args={[background]} />
      {settings.environmentalEffects && <fog attach="fog" args={[background, extent * 1.8, extent * 2.7]} />}
      <ambientLight intensity={0.75} />
      <directionalLight
        color="#fff1dc"
        intensity={1.65}
        position={[-45, 80, 35]}
        castShadow={settings.shadowResolution > 0}
        shadow-mapSize-width={settings.shadowResolution || 512}
        shadow-mapSize-height={settings.shadowResolution || 512}
        shadow-camera-left={-shadowRadius}
        shadow-camera-right={shadowRadius}
        shadow-camera-top={shadowRadius}
        shadow-camera-bottom={-shadowRadius}
        shadow-camera-far={240}
        shadow-bias={-0.00012}
        shadow-normalBias={0.12}
      />
    </>
  )
}
