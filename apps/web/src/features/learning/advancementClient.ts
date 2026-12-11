import { create } from 'zustand'
import { learningRequest } from './client'
import type { Progress } from './client'

export interface WorldProgress {
  verified: boolean
  verifiedAt: number | null
  teachingReady: boolean
  progress: Progress
  graph: { id: string; name: string; state: string; dependsOn: string[] }[]
  awards: { id: string; xp: number }[]
  xp: number
  recommendation: string
}
export interface Session {
  id: string; revision: number; state: 'confused' | 'clarification' | 'followup' | 'ready'
  scenario: { misconception: string; code: string; objective: string }
  feedback: null | { criteria: { id: string; label: string; weight: number; met: boolean }[]
    contradiction: boolean; question: string; mode: string; provisional: boolean }
  history: { question: string; explanation: string; answer?: number }[]
}
export interface Problem {
  id: string; variant: string; title: string; description: string; starter: string
  example: number[]; expected: number[]
}
export interface MasteryResult { verified: boolean; codePassed: boolean; boundaryPassed: boolean; feedback: string }
export const useAcademicWorld = create<{ value: WorldProgress | null }>(() => ({ value: null }))

export function advancement<T>(path: string, data?: object) {
  return learningRequest<T>(`advancement/${path}`, data)
}

export async function refreshAcademicWorld() {
  const value = await advancement<WorldProgress>('world')
  useAcademicWorld.setState({ value })
  return value
}
