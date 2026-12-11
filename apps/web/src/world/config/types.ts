import type { AssetId } from '../assets/types'

export type Point3 = readonly [x: number, y: number, z: number]
export type DistrictId = 'learn' | 'practice' | 'teach' | 'compete'
export type CampusNodeId = DistrictId | 'spawn' | 'gate' | 'plaza' | 'bridge-west' | 'bridge-east'

export interface District {
  id: DistrictId
  name: string
  position: Point3
  rotationY: number
  dimensions: Point3
  entrance: Point3
  interaction: { center: Point3; radius: number }
  assetId: AssetId
  route: string
  accent: string
}

export interface CampusConfig {
  dimensions: { width: number; depth: number }
  groundY: number
  gridDivisions: number
  spawn: { position: Point3; rotationY: number; assetId: AssetId }
  districts: readonly District[]
  pathNodes: Readonly<Record<CampusNodeId, Point3>>
  connections: readonly {
    from: CampusNodeId
    to: CampusNodeId
    width: number
  }[]
}
