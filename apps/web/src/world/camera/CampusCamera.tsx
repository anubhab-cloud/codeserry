import { OrthographicCamera } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import type { OrthographicCamera as ThreeCamera } from 'three'
import { campus } from '../config/campus'
import type { CameraTarget } from '../interactions/cameraTargets'
import { getCameraTarget } from '../interactions/cameraTargets'

const yaw = Math.PI / 4
const pitch = Math.PI / 4
const distance = 180

export function CampusCamera({ target }: { target: CameraTarget }) {
  const camera = useRef<ThreeCamera>(null)
  const { width, height } = useThree((state) => state.size)
  const [x, y, z] = getCameraTarget(target)
  const { width: campusWidth, depth: campusDepth } = campus.dimensions
  const projectedWidth = campusWidth * Math.cos(yaw) + campusDepth * Math.sin(yaw)
  const projectedHeight = (campusWidth * Math.sin(yaw) + campusDepth * Math.cos(yaw)) * Math.sin(pitch)
  const aspect = Math.max(width, 1) / Math.max(height, 1)
  const verticalSpan = target === 'overview'
    ? Math.max(projectedHeight, projectedWidth / aspect) * 1.24
    : Math.max(50, 50 / aspect)
  const horizontalDistance = distance * Math.cos(pitch)

  useLayoutEffect(() => {
    camera.current?.lookAt(x, y, z)
    camera.current?.updateMatrixWorld()
  }, [x, y, z])

  return (
    <OrthographicCamera
      makeDefault
      ref={camera}
      position={[
        x + horizontalDistance * Math.sin(yaw),
        y + distance * Math.sin(pitch),
        z + horizontalDistance * Math.cos(yaw),
      ]}
      zoom={Math.max(height, 1) / verticalSpan}
      near={0.1}
      far={500}
    />
  )
}
