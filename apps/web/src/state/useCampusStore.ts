import { create } from 'zustand'
import { env } from '../config/env'
import { getGraphicsPreset, type GraphicsPreset } from '../world/config/graphics'
import type { CameraTarget } from '../world/interactions/cameraTargets'
import type { Point3 } from '../world/config/types'
import type { ObjectiveId, SceneId } from '../world/interactions/districtScenes'

interface CampusState {
  cameraTarget: CameraTarget
  graphicsPreset: GraphicsPreset
  mapPlayer: { position: Point3; scene: SceneId } | null
  objective: ObjectiveId | undefined
  setCameraTarget: (target: CameraTarget) => void
  setGraphicsPreset: (preset: GraphicsPreset) => void
}

const qualityKey = 'codyssey.graphics.v1'
function initialGraphics() {
  try {
    const stored = localStorage.getItem(qualityKey)
    return stored ? getGraphicsPreset(stored) : env.defaultGraphics
  } catch { return env.defaultGraphics }
}

export const useCampusStore = create<CampusState>((set) => ({
  cameraTarget: 'spawn',
  mapPlayer: null,
  objective: undefined,
  graphicsPreset: initialGraphics(),
  setCameraTarget: (cameraTarget) => set({ cameraTarget }),
  setGraphicsPreset: (graphicsPreset) => {
    try { localStorage.setItem(qualityKey, graphicsPreset) } catch { /* Applies for the current view. */ }
    set({ graphicsPreset })
  },
}))
