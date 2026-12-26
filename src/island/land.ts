import { CatmullRomCurve3, Vector3 } from 'three'
import type { Area } from '../content.ts'
import { scenes } from './scenes.ts'
import type { StopId } from './stops.ts'

/** The shape of the island. x runs west to east, z north to south, and water sits at y = 0. */
export type Spot = [x: number, z: number]

export const LAKE = { x: 13.2, z: 9 }
const { exp, floor, hypot, sin } = Math

const hash = (x: number, z: number) => {
  const n = sin(x * 127.1 + z * 311.7) * 43758.5453
  return n - floor(n)
}
export const noise = (x: number, z: number) => {
  const xi = floor(x), zi = floor(z)
  const u = smooth(0, 1, x - xi), v = smooth(0, 1, z - zi)
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
export function smooth(from: number, to: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

const stream: Spot[] = [[3.1, -8], [3.3, -3], [3.4, -1], [5.2, 0.9], [8.5, 3.4]]
const toStream = (x: number, z: number) => {
  let best = Infinity
  for (let i = 1; i < stream.length; i++) {
    const [ax, az] = stream[i - 1], [bx, bz] = stream[i]
    const dx = bx - ax, dz = bz - az
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    best = Math.min(best, hypot(x - ax - dx * t, z - az - dz * t))
  }
  return best
}
const hill = (x: number, z: number, cx: number, cz: number, h: number, wx: number, wz: number) =>
  h * exp(-((x - cx) ** 2 / wx + (z - cz) ** 2 / wz))

export function height(x: number, z: number) {
  const inland = 1 - hypot(x / 12, z / 7.6) + (noise(x * 0.45, z * 0.45) - 0.5) * 0.2
  const shore = smooth(0, 0.16, inland)
  let y = shore * 1.05 - 0.6
  y += shore * (noise(x * 0.8 + 9, z * 0.8) * 0.22
    + hill(x, z, -5.4, -2.4, 2.8, 6, 3)
    + hill(x, z, -0.9, 5, 1.3, 3, 1.6))
  y += hill(x, z, 10.2, 0.6, 0.9, 1.6, 1.4)
  y += (-0.3 - y) * (1 - smooth(0.3, 0.8, toStream(x, z)))
  y += (-0.6 - y) * (1 - smooth(0.75, 1.05, hypot((x - 9.6) / 2.9, (z - 4) / 2.3)))
  return y
}

/** Trail height, with bridges where the trail crosses the stream. */
export const walkHeight = (x: number, z: number) => Math.max(height(x, z), 0.24)

export const stopSpots: Record<StopId, Spot> = {
  trailhead: [-8, 3.4],
  data: [-5.2, 0.7],
  automation: [5.2, -0.7],
  strategy: [6.1, 3],
  contact: [0.7, 4.7],
  basecamp: [0.4, 2.5],
}

const trailPoints: Spot[] = [
  stopSpots.trailhead, [-7.6, 1.8], stopSpots.data, [-3, -0.2], [-0.6, -1.4], [1.6, -1.7],
  stopSpots.automation, [7.4, 0.1], [7.3, 1.5], stopSpots.strategy, [4.6, 4.1], [2.5, 3.2], stopSpots.basecamp, [0.5, 3.7], stopSpots.contact,
]
export const trail = new CatmullRomCurve3(trailPoints.map(([x, z]) => new Vector3(x, 0, z)))

/** Where each scene sits along the curve, from 0 to 1. */
export const trailAt = scenes.map(({ spot: [x, z] }) => {
  let best = 0, near = Infinity
  for (let i = 0; i <= 600; i++) {
    const p = trail.getPointAt(i / 600)
    const d = hypot(p.x - x, p.z - z)
    if (d < near) { near = d; best = i / 600 }
  }
  return best
})

const lilySpots: Record<Area, Spot[]> = {
  data: [[-5.7, -0.4], [-3.3, -1.3], [-7.6, -0.7]],
  automation: [[6.4, -1.5], [7.6, -1.9], [8.8, -1.5], [4.6, -1], [6.9, -3.3]],
  strategy: [[5, 3], [3.6, 2.7], [5.9, 4.8], [4.4, 5.1], [3, 4.6]],
}
/** The nth project of an area. Extra projects start a new row just behind the first. */
export const lilySpot = (area: Area, n: number): Spot => {
  const row = lilySpots[area]
  const [x, z] = row[n % row.length]
  const lap = floor(n / row.length)
  return [x + lap * 0.45, z - lap * 0.45]
}
export const talkSpots: Spot[] = [[1.9, 1.7], [-1.6, 1.8]]
