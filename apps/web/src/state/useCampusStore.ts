import { create } from 'zustand'
import { env } from '../config/env'
import type { GraphicsPreset } from '../world/config/graphics'
import type { CameraTarget } from '../world/interactions/cameraTargets'

interface CampusState {
  cameraTarget: CameraTarget
  graphicsPreset: GraphicsPreset
  setCameraTarget: (target: CameraTarget) => void
  setGraphicsPreset: (preset: GraphicsPreset) => void
}

export const useCampusStore = create<CampusState>((set) => ({
  cameraTarget: 'overview',
  graphicsPreset: env.defaultGraphics,
  setCameraTarget: (cameraTarget) => set({ cameraTarget }),
  setGraphicsPreset: (graphicsPreset) => set({ graphicsPreset }),
}))
