import { districts, getDistrict } from '../districts/districts'
import type { CampusConfig, Point3 } from './types'

const spawnPosition: Point3 = [0, 0, 52]

// X east, Y up, negative Z north. All placements and dimensions are provisional.
export const campus: CampusConfig = {
  dimensions: { width: 120, depth: 120 },
  groundY: 0,
  gridDivisions: 24,
  spawn: { position: spawnPosition, rotationY: Math.PI, assetId: 'humanoid_rig' },
  districts,
  pathNodes: {
    spawn: spawnPosition,
    gate: [0, 0, 43],
    plaza: [0, 0, 0],
    'bridge-west': [-20, 0, -18],
    'bridge-east': [20, 0, -18],
    learn: getDistrict('learn').interaction.center,
    practice: getDistrict('practice').interaction.center,
    teach: getDistrict('teach').interaction.center,
    compete: getDistrict('compete').interaction.center,
  },
  connections: [
    { from: 'spawn', to: 'gate', width: 4 },
    { from: 'gate', to: 'plaza', width: 5 },
    { from: 'plaza', to: 'bridge-west', width: 4 },
    { from: 'bridge-west', to: 'learn', width: 4 },
    { from: 'plaza', to: 'bridge-east', width: 4 },
    { from: 'bridge-east', to: 'practice', width: 4 },
    { from: 'plaza', to: 'teach', width: 4 },
    { from: 'plaza', to: 'compete', width: 4 },
  ],
}
