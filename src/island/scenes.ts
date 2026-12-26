import type { StopId } from './stops.ts'

type V3 = [number, number, number]
export type SceneId = 'intro' | 'data' | 'data-more' | 'automation' | 'automation-more' | 'strategy' | 'strategy-more' | 'skills' | 'talks' | 'learning' | 'contact'

export interface SceneShot {
  id: SceneId
  /** Shown in the progress marker. */
  name: string
  stop: StopId
  /** The side the text sits on. The picture moves to the other side. */
  text: 'left' | 'right'
  /** Light text on a dark sky. */
  night?: boolean
  look: V3
  from: V3
  /** Where the girl stands on the trail. */
  spot: [x: number, z: number]
  /** Sky near the horizon (also the mist behind the text), and overhead. */
  sky: string
  high: string
  sun: string
  sunPower: number
  fill: number
  rain?: number
}

/** The whole site in scroll order. Each entry is one screen of text with its own camera, light and weather. */
export const scenes: SceneShot[] = [
  { id: 'intro', name: 'Trailhead', stop: 'trailhead', text: 'left', look: [0, -0.4, 0.4], from: [0, 15.5, 26], spot: [-8, 3.4], sky: '#D3E1F7', high: '#86A6E6', sun: '#fff4dc', sunPower: 1.7, fill: 2.2 },
  { id: 'data', name: 'Survey Ridge', stop: 'data', text: 'left', look: [-5.4, 1.5, -0.6], from: [-4.4, 3.3, 9.4], spot: [-5.2, 0.7], sky: '#E4EDFA', high: '#8FAFEA', sun: '#fff4dc', sunPower: 1.7, fill: 2.2 },
  { id: 'data-more', name: 'Survey Ridge', stop: 'data', text: 'right', look: [-5, 1.5, -0.8], from: [-11, 3.2, 7.4], spot: [-3.9, 0.2], sky: '#D6F0EA', high: '#8CCFC8', sun: '#fff4dc', sunPower: 1.7, fill: 2.2 },
  { id: 'automation', name: 'The Millworks', stop: 'automation', text: 'left', look: [5.6, 1.5, -1.6], from: [6.8, 3.1, 8], spot: [5.2, -0.7], sky: '#D9E2F3', high: '#8EA4DA', sun: '#eef2ff', sunPower: 1.2, fill: 2.4, rain: 1 },
  { id: 'automation-more', name: 'The Workshop', stop: 'automation', text: 'right', look: [7.2, 1.3, -1.8], from: [2.4, 3.3, 6.6], spot: [7, -0.3], sky: '#FBF3DB', high: '#A9C3EE', sun: '#fff0cf', sunPower: 1.8, fill: 2.1 },
  { id: 'strategy', name: 'Lantern Harbor', stop: 'strategy', text: 'left', look: [7.8, 1.3, 2.4], from: [6.4, 3.7, 13.6], spot: [6.1, 3], sky: '#D9F1EE', high: '#83A8E8', sun: '#fff4dc', sunPower: 1.7, fill: 2.2 },
  { id: 'strategy-more', name: 'Lantern Harbor', stop: 'strategy', text: 'right', look: [6.2, 1.2, 3.4], from: [13, 3.6, 12], spot: [4.6, 4.1], sky: '#FBE3E1', high: '#B4BBEC', sun: '#ffe6d6', sunPower: 1.7, fill: 2.2 },
  { id: 'skills', name: 'Basecamp', stop: 'basecamp', text: 'left', look: [0.2, 1.1, 1], from: [2.8, 2.9, 8.6], spot: [0.4, 2.5], sky: '#FBF4D3', high: '#A7C4EE', sun: '#fff0cf', sunPower: 1.8, fill: 2.1 },
  { id: 'talks', name: 'The campfire stage', stop: 'basecamp', text: 'right', look: [-0.5, 1.1, 1.2], from: [3.9, 2.8, 8.4], spot: [0.5, 2.9], sky: '#E9E2F6', high: '#A3ABE4', sun: '#ffe9dc', sunPower: 1.5, fill: 2.2 },
  { id: 'learning', name: 'The Lookout', stop: 'contact', text: 'left', look: [0.1, 1.9, 4.4], from: [2.4, 3.4, 13.4], spot: [0.5, 3.7], sky: '#FBDFDD', high: '#A9A9E0', sun: '#ffd9c4', sunPower: 1.6, fill: 2.1 },
  { id: 'contact', name: 'The Lookout', stop: 'contact', text: 'left', night: true, look: [0, 1.6, 2.4], from: [-2.4, 5.4, 18.5], spot: [0.7, 4.7], sky: '#3B4C8C', high: '#1D2850', sun: '#c9d4ff', sunPower: 1.15, fill: 1.35 },
]

export const sceneIndex = (id: string) => scenes.findIndex((s) => s.id === id)
