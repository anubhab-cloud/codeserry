import { campus } from '../config/campus'
import type { DistrictId, Point3 } from '../config/types'
import { getDistrict } from '../districts/districts'
import { getSpawnTransform } from '../player/spawn'

export type CameraTarget = 'overview' | 'spawn' | DistrictId

export function getCameraTarget(target: CameraTarget): Point3 {
  switch (target) {
    case 'overview': return campus.pathNodes.plaza
    case 'spawn': return getSpawnTransform().position
    default: return getDistrict(target).position
  }
}
