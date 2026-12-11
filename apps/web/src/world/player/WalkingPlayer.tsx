import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { OrthographicCamera } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { campus } from '../config/campus'
import type { Point3 } from '../config/types'
import { walkableHeight, walkStep } from './traversal'
import { bindWalkInput, walkDirection } from './walkInput'
import { Avatar } from './Avatar'

export function WalkingPlayer({ start, reducedMotion, onPosition, paused, heightAt, arrival }: {
  start: Point3; reducedMotion: boolean; onPosition: (position: Point3) => void
  paused: boolean; heightAt: ((x: number, z: number) => number | undefined) | undefined; arrival: boolean
}) {
  const { width, height } = useThree((state) => state.size)
  const player = useRef<Group>(null)
  const position = useRef<Point3>(start)
  const published = useRef<Point3 | null>(null)
  const moving = useRef(false)
  const entering = useRef(arrival && !reducedMotion)

  useEffect(() => paused ? undefined : bindWalkInput(), [paused])
  useFrame(({ camera }, delta) => {
    const [inputX, inputZ] = paused ? [0, 0] : walkDirection()
    const previous = position.current
    if (inputX || inputZ || previous[2] <= campus.gate.position[2] - 2 || paused) entering.current = false
    const dx = inputX
    const dz = entering.current ? -0.72 : inputZ
    const step = 7 * Math.min(delta, 0.04)
    const next = walkStep(previous, dx * step, dz * step, heightAt)
    moving.current = previous[0] !== next[0] || previous[2] !== next[2]
    position.current = next
    player.current?.position.set(...next)
    if (dx || dz) {
      if (player.current) player.current.rotation.y = Math.atan2(dx, dz)
    }
    const [x, y, z] = next
    const blend = reducedMotion || !published.current ? 1 : 1 - Math.exp(-10 * delta)
    camera.position.x += (x - camera.position.x) * blend
    camera.position.y += (y + 23 - camera.position.y) * blend
    const lead = heightAt ? 0.38 : 1
    camera.position.z += (z * lead + 25 - camera.position.z) * blend
    camera.lookAt(camera.position.x, camera.position.y - 21.8, camera.position.z - 25)
    const last = published.current
    if (!last || Math.hypot(x - last[0], z - last[2]) >= 0.25) {
      published.current = next
      onPosition(next)
    }
  })

  return (
    <>
      <OrthographicCamera makeDefault zoom={Math.min(Math.max(height, 1) / 27, Math.max(width, 1) / 20)} near={0.1} far={500} />
      <Avatar ref={player} at={start} yaw={campus.spawn.rotationY} color="#358a89" moving={moving} reduced={reducedMotion} />
    </>
  )
}

export function validWalkStart(point: Point3): Point3 {
  const [x, , z] = point
  const y = walkableHeight(x, z)
  return y === undefined ? campus.spawn.position : [x, y, z]
}
