import type { District, DistrictId } from '../config/types'

export const districts: readonly District[] = [
  {
    id: 'learn', name: 'Knowledge Temple', position: [-32, 0, -32],
    rotationY: 0, dimensions: [16, 13, 14],
    entrance: [-32, 0, -25], interaction: { center: [-32, 0, -23], radius: 2 },
    assetId: 'knowledge_temple', route: '/learn', accent: '#d9ac59',
  },
  {
    id: 'practice', name: 'Innovation Workshop', position: [32, 0, -32],
    rotationY: 0, dimensions: [18, 9, 14],
    entrance: [32, 0, -25], interaction: { center: [32, 0, -23], radius: 2 },
    assetId: 'innovation_workshop', route: '/practice', accent: '#67d9d4',
  },
  {
    id: 'teach', name: 'Mentor Dojo', position: [-32, 0, 26],
    rotationY: Math.PI / 2, dimensions: [16, 8, 14],
    entrance: [-25, 0, 26], interaction: { center: [-23, 0, 26], radius: 2 },
    assetId: 'mentor_dojo', route: '/teach', accent: '#bba1de',
  },
  {
    id: 'compete', name: 'Battle Arena', position: [32, 0, 26],
    rotationY: -Math.PI / 2, dimensions: [20, 7, 20],
    entrance: [22, 0, 26], interaction: { center: [20, 0, 26], radius: 2 },
    assetId: 'battle_arena', route: '/compete', accent: '#f2ae62',
  },
]

export function getDistrict(id: DistrictId): District {
  const district = districts.find((entry) => entry.id === id)
  if (!district) throw new Error(`District configuration missing for ${id}`)
  return district
}
