import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import {
  BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, MathUtils, Object3D, PerspectiveCamera, Shape, Vector2,
  Vector3, type DirectionalLight, type Group, type HemisphereLight, type InstancedMesh, type Mesh, type MeshBasicMaterial,
} from 'three'
import type { LineSegments2 } from 'three-stdlib'
import { projects, type Project } from '../content.ts'
import { Bunny, Fish, Girl, trailU } from './Characters.tsx'
import { Beam, Book, Clouds, Rain, Tufts, Water, blossom, crown } from './Nature.tsx'
import { Paint } from './Paint.tsx'
import { lilyBloom, lilyHead } from './lily.ts'
import { between, direct, live } from './live.ts'
import { scenes, sceneIndex } from './scenes.ts'
import { LAKE, height, lilySpot, noise, stopSpots, talkSpots, trail, walkHeight, type Spot } from './land.ts'
import { stops, type StopId } from './stops.ts'

const C = {
  forest: '#5B78BF', moss: '#8DB57E', meadow: '#CADD9F', lake: '#7C9BDD', mist: '#C6D8F5',
  walnut: '#B88F74', paper: '#FFF9E9', rose: '#F0A3AC', butter: '#FBE9A6',
}

type V3 = [number, number, number]

export interface View {
  /** Scene position: 0 is the intro, the last number is the contact scene. */
  progress: RefObject<number>
  story?: string
  still: boolean
  drag: RefObject<{ yaw: number; pitch: number }>
}

const counts: Record<string, number> = {}
const lilies = projects.map((project) => {
  const n = counts[project.area] ?? 0
  counts[project.area] = n + 1
  return { project, spot: lilySpot(project.area, n) }
})

const at = ([x, z]: Spot, lift = 0): [number, number, number] => [x, height(x, z) + lift, z]

// ---------- Land ----------

function buildLand() {
  const nx = 200, nz = 138
  const pos: number[] = [], col: number[] = []
  const grass = new Color(C.meadow), moss = new Color(C.moss), sand = new Color(C.paper).lerp(new Color(C.walnut), 0.22)
  const bed = new Color('#86CFCB'), c = new Color()
  const point = (i: number, j: number) => {
    const x = (i / nx - 0.5) * 2 * LAKE.x, z = (j / nz - 0.5) * 2 * LAKE.z
    return [x, height(x, z), z]
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = point(i, j), b = point(i, j + 1), d = point(i + 1, j), e = point(i + 1, j + 1)
    for (const tri of [[a, b, d], [d, b, e]]) {
      if (tri.some(([x, , z]) => Math.hypot(x / LAKE.x, z / LAKE.z) > 0.93)) continue
      for (const [x, y, z] of tri) {
        c.copy(grass).lerp(moss, MathUtils.clamp((y - 0.5) * 0.32 + (noise(x * 0.7, z * 0.7) - 0.42) * 0.9, 0, 0.8))
        // Grass fades into sand at the shore, then into the lake bed.
        c.lerp(sand, 1 - MathUtils.smoothstep(y, 0.05, 0.16)).lerp(bed, 1 - MathUtils.smoothstep(y, -0.3, -0.04))
        // Uneven patches, so the ground reads as brush marks.
        c.multiplyScalar(0.93 + noise(x * 3.1, z * 3.1) * 0.14)
        pos.push(x, y, z)
        col.push(c.r, c.g, c.b)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

/** Contour lines, traced where the ground crosses each level. */
function buildContours() {
  const pos: V3[] = []
  const s = 0.12
  for (let level = 0.8; level < 3.4; level += 0.38) {
    for (let x = -10; x < -1.2; x += s) for (let z = -6; z < 1; z += s) {
      const p = [[x, z], [x + s, z], [x + s, z + s], [x, z + s]].map(([a, b]) => [a, height(a, b), b])
      const hits: number[][] = []
      for (let k = 0; k < 4; k++) {
        const a = p[k], b = p[(k + 1) % 4]
        if (a[1] > level !== b[1] > level) {
          const t = (level - a[1]) / (b[1] - a[1])
          hits.push([a[0] + (b[0] - a[0]) * t, level + 0.035, a[2] + (b[2] - a[2]) * t])
        }
      }
      if (hits.length === 2) pos.push(hits[0] as V3, hits[1] as V3)
    }
  }
  return pos
}

function Land() {
  const land = useMemo(buildLand, [])
  const contours = useMemo(buildContours, [])
  // The lines are drawn from the foot of the hill up, as the trail reaches it.
  const lines = useRef<LineSegments2>(null)
  useFrame(() => { lines.current!.geometry.instanceCount = Math.round((contours.length / 2) * MathUtils.smoothstep(live.scroll, 0.45, 1.3)) })
  return (
    <>
      <mesh geometry={land} receiveShadow><meshLambertMaterial vertexColors /></mesh>
      <Line ref={lines as never} segments points={contours} color={C.paper} lineWidth={2.6} />
      <Water />
    </>
  )
}

// ---------- Repeated pieces ----------

type Placed = { p: [number, number, number]; s?: [number, number, number]; r?: [number, number, number] }

function Many({ items, color, children, shadow = true, soft = false, painted = false, shown }: { items: Placed[]; color: string; children: ReactNode; shadow?: boolean; soft?: boolean; painted?: boolean; shown?: () => number }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color()
    items.forEach(({ p, s = [1, 1, 1], r = [0, 0, 0] }, i) => {
      o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
      ref.current!.setColorAt(i, c.set(color).multiplyScalar(0.9 + noise(p[0] * 5, p[2] * 5) * 0.22))
    })
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.instanceColor!.needsUpdate = true
    ref.current!.computeBoundingSphere()
  }, [items, color])
  useFrame(() => { if (shown) ref.current!.count = Math.round(items.length * MathUtils.clamp(shown(), 0, 1)) })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={shadow} receiveShadow>
      {children}
      <meshLambertMaterial flatShading={!soft} vertexColors={painted} />
    </instancedMesh>
  )
}

const leaf = (() => {
  const g = new IcosahedronGeometry(1, 1)
  const p = g.attributes.position
  // Teardrop: wide at the bottom, pointed at the top.
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = y > 0 ? 1 - y * 0.55 : 1
    p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 1.5 : y * 0.8, p.getZ(i) * k)
  }
  g.computeVertexNormals()
  return g
})()

const crowded = (x: number, z: number) => {
  const near = ([a, b]: Spot, d: number) => Math.hypot(x - a, z - b) < d
  if (Object.values(stopSpots).some((s) => near(s, 1.35))) return true
  if (lilies.some(({ spot }) => near(spot, 0.85)) || talkSpots.some((s) => near(s, 0.8))) return true
  // Buildings, plus the slopes in front of them that should stay in view.
  if (([[4.7, -2.4, 1.9], [7.4, -2.5, 1.9], [10.2, 0.6, 1.3], [0, 0.9, 2.3], [-0.9, 5.4, 1.5], [-5.4, -1.6, 2.6], [5, 4, 2.4], [-4.2, 2.6, 2.1], [6.6, 1.2, 1.7], [2, 4.2, 1.7], [-2.2, 6, 1.5], [-2.4, 3.6, 1], [-1, 2.9, 1.5]]).some(([a, b, d]) => near([a, b], d))) return true
  // Keep the view open between each camera and the girl.
  if (scenes.some(({ spot, from }, i) => {
    if (!i) return false
    const dx = from[0] - spot[0], dz = from[2] - spot[1]
    const t = MathUtils.clamp(((x - spot[0]) * dx + (z - spot[1]) * dz) / (dx * dx + dz * dz), 0, 1)
    return Math.hypot(x - spot[0] - dx * t, z - spot[1] - dz * t) < 0.8 + t * 1.3
  })) return true
  for (let i = 0; i <= 80; i++) { const p = trail.getPointAt(i / 80); if (near([p.x, p.z], 0.6)) return true }
  return false
}

const path = Array.from({ length: 161 }, (_, i) => trail.getPointAt(i / 160))
const onPath = (x: number, z: number) => path.some((p) => Math.hypot(p.x - x, p.z - z) < 0.36)

function Woods() {
  const [trunks, light, dark, pink, reeds, wild] = useMemo(() => {
    const trunks: Placed[] = [], light: Placed[] = [], dark: Placed[] = [], pink: Placed[] = [], reeds: Placed[] = [], wild: Placed[] = []
    for (let i = 0; i < 1500 && trunks.length < 105; i++) {
      const x = (noise(i * 7.3, 1.5) * 1.5 - 0.75) * 15, z = (noise(2.5, i * 5.7) * 1.5 - 0.75) * 9.6
      const y = height(x, z)
      if (y < 0.2 || noise(x * 0.5 + 20, z * 0.5) < 0.4 || crowded(x, z)) continue
      if (trunks.some(({ p }) => Math.hypot(p[0] - x, p[2] - z) < 0.5)) continue
      const s = 0.32 + noise(x * 9, z * 9) * 0.24
      trunks.push({ p: [x, y + s * 0.5, z], s: [s * 0.2, s * 1.3, s * 0.2] })
      ;(trunks.length % 6 === 0 ? pink : noise(x * 4, z * 4 + 3) > 0.5 ? dark : light).push({ p: [x, y + s * 1.7, z], s: [s, s * 1.2, s], r: [0, x * 9, 0] })
    }
    // Pale flowers on the dark water of the harbor.
    for (let i = 0; i < 420; i++) {
      const a = i * 2.4, d = 1.5 + noise(i * 1.7, 3) * 1.9
      const x = 9.4 + Math.cos(a) * d * 1.15, z = 4 + Math.sin(a) * d * 0.85
      const y = height(x, z), s = 0.1 + noise(i * 3.1, 8) * 0.1
      // They grow in drifts, on the bank and just off it.
      if (noise(x * 1.3 + 5, z * 1.3) < 0.46 || onPath(x, z) || Math.hypot(x / LAKE.x, z / LAKE.z) > 0.9) continue
      reeds.push({ p: [x, y < 0 ? 0.03 : y + 0.1, z], s: [s, s, s], r: [y < 0 ? 0 : 0.5, i, 0] })
    }
    // Wild yellow lilies: drifts on the island, and a border growing out of the page edges.
    const grow = (x: number, z: number, y: number, s: number) => wild.push({ p: [x, y, z], s: [s, s, s], r: [0, x * 7 + z * 3, 0] })
    for (let i = 0; i < 1400 && wild.length < 95; i++) {
      const x = (noise(i * 3.3, 7.5) * 1.5 - 0.75) * 15, z = (noise(4.5, i * 4.1) * 1.5 - 0.75) * 9.6, y = height(x, z)
      if (y < 0.18 || noise(x * 0.8 + 40, z * 0.8) < 0.5 || onPath(x, z)) continue
      if (lilies.some(({ spot }) => Math.hypot(spot[0] - x, spot[1] - z) < 0.75) || Math.hypot(x - 4.9, z + 2.4) < 1.5 || Math.hypot(x - 0.2, z - 1) < 1.9 || Math.hypot(x + 0.9, z - 5.3) < 0.9) continue
      if (wild.some(({ p }) => Math.hypot(p[0] - x, p[2] - z) < 0.3)) continue
      grow(x, z, y - 0.02, 0.36 + noise(x * 8, z * 8) * 0.22)
    }
    for (let i = 0; i < 64; i++) {
      const t = i / 64, front = i % 4 !== 3, side = i % 2 ? 1 : -1
      const x = front ? (t * 2 - 1) * 14.2 : side * (13.6 + noise(i, 6) * 0.8), z = front ? 9.5 + noise(i, 2) * 0.9 : (t * 2 - 1) * 9.6
      if (front && Math.abs(x) < 3.4) continue
      grow(x, z, 0, 0.8 + noise(i * 2.3, 5) * 0.75)
    }
    return [trunks, light, dark, pink, reeds, wild]
  }, [])
  const [pale, blue] = useMemo(() => [reeds.filter((_, i) => i % 3), reeds.filter((_, i) => !(i % 3))], [reeds])
  const cores = useMemo(() => [...light, ...dark, ...pink].map((t): Placed => ({ ...t, s: [t.s![0] * 0.8, t.s![1] * 0.8, t.s![2] * 0.8] })), [light, dark, pink])
  return (
    <>
      <Many items={trunks} color={C.walnut}><cylinderGeometry args={[0.7, 1, 1, 5]} /></Many>
      <Many items={light} color="#A8CB92" soft><primitive object={crown} attach="geometry" /></Many>
      <Many items={dark} color="#83B89A" soft><primitive object={crown} attach="geometry" /></Many>
      <Many items={cores} color="#8DB88E"><primitive object={leaf} attach="geometry" /></Many>
      <Many items={pale} color={C.paper} soft shadow={false}><primitive object={blossom} attach="geometry" /></Many>
      <Many items={pink} color="#F6BFC4" soft><primitive object={crown} attach="geometry" /></Many>
      <Many items={wild} color="#FFFFFF" soft painted shadow={false}><primitive object={lilyBloom} attach="geometry" /></Many>
      <Many items={blue} color="#F5B5BD" soft shadow={false}><primitive object={blossom} attach="geometry" /></Many>
    </>
  )
}

function Trail({ whole }: { whole: boolean }) {
  const [planks, side] = useMemo(() => {
    const out: Placed[] = [], side: Placed[] = []
    const n = Math.round(trail.getLength() / 0.34)
    for (let i = 0; i <= n; i++) {
      const p = trail.getPointAt(i / n), t = trail.getTangentAt(i / n)
      out.push({ p: [p.x, walkHeight(p.x, p.z) + 0.03, p.z], s: [0.4, 0.07, 0.17], r: [0, Math.atan2(t.x, t.z) + (noise(i, 2) - 0.5) * 0.3, 0] })
    }
    // The side path to Basecamp.
    for (let z = -1.1; z < 0.5; z += 0.36) side.push({ p: [-0.3, walkHeight(-0.3, z) + 0.03, z], s: [0.32, 0.06, 0.15] })
    return [out, side]
  }, [])
  // Planks are laid just ahead of the marker as the page scrolls.
  const shown = useCallback(() => (whole ? 1 : trailU(live.e) + 0.07), [whole])
  return (
    <>
      <Many items={planks} color="#F1DDBB" shadow={false} shown={shown}><boxGeometry /></Many>
      <Many items={side} color="#F1DDBB" shadow={false}><boxGeometry /></Many>
    </>
  )
}

// ---------- Places ----------

const Box = ({ p, s, c, r }: { p: V3; s: V3; c: string; r?: V3 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><meshLambertMaterial color={c} /></mesh>
)
const Rod = ({ p, h, w = 0.04, c = C.walnut, r, sides = 6 }: { p: V3; h: number; w?: number; c?: string; r?: V3; sides?: number }) => (
  <mesh position={p} rotation={r} castShadow><cylinderGeometry args={[w, w, h, sides]} /><meshLambertMaterial color={c} flatShading /></mesh>
)
const Cone = ({ p, w, h, c, sides = 4, r }: { p: V3; w: number; h: number; c: string; sides?: number; r?: V3 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><coneGeometry args={[w, h, sides]} /><meshLambertMaterial color={c} flatShading /></mesh>
)

const Flag = ({ spot, c = C.paper }: { spot: Spot; c?: string }) => (
  <group position={at(spot)}><Rod p={[0, 0.4, 0]} h={0.8} w={0.02} /><Box p={[0.18, 0.68, 0]} s={[0.34, 0.2, 0.02]} c={c} /></group>
)

function Trailhead() {
  return (
    <group position={at([-8.9, 2.9])} rotation-y={0.35}>
      <Rod p={[0, 0.6, 0]} h={1.2} w={0.06} />
      <Box p={[0.12, 1.02, 0.06]} s={[0.9, 0.24, 0.07]} c={C.walnut} r={[0, 0, 0.05]} />
      <Box p={[-0.08, 0.7, 0.06]} s={[0.75, 0.2, 0.07]} c={C.walnut} r={[0, 0, -0.06]} />
      <Box p={[0.12, 1.02, 0.1]} s={[0.6, 0.03, 0.01]} c={C.paper} r={[0, 0, 0.05]} />
      <Box p={[-0.08, 0.7, 0.1]} s={[0.5, 0.03, 0.01]} c={C.paper} r={[0, 0, -0.06]} />
    </group>
  )
}

function Ridge() {
  return (
    <>
      {([[-5.4, -2.4], [-4.1, -2], [-6.7, -1.9], [-4.6, -0.8], [-6.9, -0.2]] as Spot[]).map((s, i) => <Flag key={i} spot={s} c={i % 2 ? C.mist : C.paper} />)}
      {/* Survey tripod */}
      <group position={at([-4.3, 0.1])}>
        <Rod p={[-0.12, 0.28, 0.05]} h={0.6} w={0.02} r={[0, 0, -0.35]} /><Rod p={[0.12, 0.28, 0.05]} h={0.6} w={0.02} r={[0, 0, 0.35]} /><Rod p={[0, 0.28, -0.1]} h={0.6} w={0.02} r={[0.35, 0, 0]} />
        <Box p={[0, 0.62, 0]} s={[0.16, 0.14, 0.24]} c={C.forest} />
      </group>
    </>
  )
}

/** The house. Clicking it opens the list of every project. */
function House({ still }: { still: boolean }) {
  const wheel = useRef<Group>(null), smoke = useRef<Group>(null), home = useRef<Group>(null)
  const last = useRef(live.scroll)
  const [hover, setHover] = useState(false)
  useEffect(() => {
    if (!hover) return
    document.body.style.cursor = 'pointer'
    return () => { document.body.style.cursor = '' }
  }, [hover])
  useFrame((_, dt) => {
    if (!still) wheel.current!.rotation.x += dt * 0.3 + (live.scroll - last.current) * 9
    last.current = live.scroll
    smoke.current!.children.forEach((c, i) => {
      const t = still ? 0.2 + i * 0.25 : (live.time * 0.16 + i / 4) % 1
      c.position.set(Math.sin(t * 5 + i) * 0.14 + t * 0.3, t * 1.5, 0); c.scale.setScalar(0.09 + Math.sin(t * Math.PI) * 0.15)
    })
    const g = home.current!
    g.scale.setScalar(g.scale.x + ((hover ? 1.05 : 1) - g.scale.x) * (still ? 1 : 1 - Math.exp(-10 * dt)))
  })
  const roof = [[0.62, 0.98, 1], [-0.62, 0.98, -1]] as const
  return (
    <group position={[4.9, height(4.9, -2.4), -2.4]}>
      <group ref={home}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true) }} onPointerOut={() => setHover(false)}
        onClick={(e) => { e.stopPropagation(); if (e.delta < 6) window.location.hash = '#/projects' }}>
        <Box p={[0, 0.72, 0]} s={[1.7, 1.75, 1.45]} c={C.paper} />
        <Box p={[0, 0.06, 0]} s={[1.82, 0.34, 1.56]} c={C.mist} />
        {/* Gable and roof */}
        <mesh position={[0, 1.6, -0.72]} castShadow>
          <extrudeGeometry args={[gable, { depth: 1.44, bevelEnabled: false }]} /><meshLambertMaterial color={C.paper} />
        </mesh>
        {roof.map(([x, , d]) => (
          <group key={d} position={[x * 0.86, 2.02, 0]} rotation-z={-d * 0.8}>
            <Box p={[0, 0, 0]} s={[1.5, 0.12, 1.85]} c={C.lake} />
            {[-0.5, 0, 0.5].map((k) => <Box key={k} p={[k, 0.075, 0]} s={[0.2, 0.03, 1.86]} c="#A9C0EE" />)}
          </group>
        ))}
        <Box p={[0.55, 2.55, -0.3]} s={[0.26, 0.7, 0.26]} c={C.rose} /><Box p={[0.55, 2.92, -0.3]} s={[0.34, 0.08, 0.34]} c={C.paper} />
        <group ref={smoke} position={[0.55, 3.02, -0.3]}>{[0, 1, 2, 3].map((i) => <mesh key={i}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#FFFFFF" /></mesh>)}</group>
        {/* Round-topped door, windows and flower boxes */}
        <Box p={[0.32, 0.5, 0.74]} s={[0.46, 0.7, 0.06]} c={C.rose} />
        <mesh position={[0.32, 0.85, 0.74]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.23, 0.23, 0.06, 20]} /><meshLambertMaterial color={C.rose} /></mesh>
        <mesh position={[0.45, 0.55, 0.79]}><sphereGeometry args={[0.03, 8, 8]} /><meshLambertMaterial color={C.butter} /></mesh>
        <Pane p={[-0.38, 0.85, 0.735]} /><Pane p={[0, 1.78, 0.735]} round />
        <Box p={[-0.38, 0.56, 0.82]} s={[0.56, 0.12, 0.16]} c={C.lake} />
        {[-0.56, -0.44, -0.32, -0.2].map((x, i) => <mesh key={x} position={[x, 0.67, 0.83]}><sphereGeometry args={[0.065, 10, 8]} /><meshLambertMaterial color={i % 2 ? C.rose : '#FFFFFF'} /></mesh>)}
      </group>
      <group position={[-1.32, 0.3, 0]}>
        <Rod p={[0.3, 0, 0]} h={0.9} w={0.07} r={[0, 0, Math.PI / 2]} />
        <group ref={wheel}>
          {[-0.17, 0.17].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-y={Math.PI / 2} castShadow><torusGeometry args={[0.82, 0.06, 6, 28]} /><meshLambertMaterial color={C.walnut} /></mesh>)}
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i * Math.PI) / 5
            return <Box key={i} p={[0, Math.cos(a) * 0.84, Math.sin(a) * 0.84]} s={[0.42, 0.05, 0.26]} c={i % 2 ? C.walnut : C.rose} r={[-a + Math.PI / 2, 0, 0]} />
          })}
          {[0, 1, 2].map((i) => <Box key={i} p={[0, 0, 0]} s={[0.08, 1.6, 0.08]} c={C.walnut} r={[(i * Math.PI) / 3, 0, 0]} />)}
        </group>
      </group>
    </group>
  )
}

const gable = new Shape([new Vector2(-0.85, 0), new Vector2(0.85, 0), new Vector2(0, 0.88)])

/** A window that glows after dark. */
function Pane({ p, round }: { p: V3; round?: boolean }) {
  const ref = useRef<MeshBasicMaterial>(null)
  const day = useMemo(() => new Color('#A9C5F2'), []), lit = useMemo(() => new Color('#FFE59A'), [])
  useFrame(() => { ref.current!.color.lerpColors(day, lit, live.night) })
  return (
    <group position={p}>
      {round
        ? <><mesh position-z={0.005}><circleGeometry args={[0.25, 24]} /><meshLambertMaterial color="#FFFFFF" /></mesh><mesh position-z={0.012}><circleGeometry args={[0.19, 24]} /><meshBasicMaterial ref={ref} /></mesh></>
        : <><Box p={[0, 0, 0]} s={[0.5, 0.52, 0.04]} c="#FFFFFF" /><mesh position-z={0.024}><planeGeometry args={[0.4, 0.42]} /><meshBasicMaterial ref={ref} /></mesh></>}
      <Box p={[0, 0, 0.02]} s={[0.035, round ? 0.4 : 0.44, 0.03]} c="#FFFFFF" /><Box p={[0, 0, 0.02]} s={[round ? 0.4 : 0.42, 0.035, 0.03]} c="#FFFFFF" />
    </group>
  )
}

function Scaffold({ spot }: { spot: Spot }) {
  return (
    <group position={at([spot[0] + 0.05, spot[1] - 0.5])}>
      {[-0.38, 0.38].map((x) => <Rod key={x} p={[x, 0.45, 0]} h={1} w={0.03} />)}
      <Rod p={[0, 0.36, 0]} h={0.86} w={0.025} r={[0, 0, Math.PI / 2]} /><Rod p={[0, 0.46, 0]} h={1.05} w={0.02} r={[0, 0, 0.82]} />
      <Box p={[0, 0.88, 0.05]} s={[0.72, 0.26, 0.05]} c={C.paper} />
    </group>
  )
}

function Boat({ p, r = 0, s = 1, still }: { p: Spot; r?: number; s?: number; still: boolean }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => { if (!still) ref.current!.position.y = Math.sin(clock.elapsedTime * 0.9 + p[0] * 3) * 0.035 })
  return (
    <group ref={ref} position={[p[0], 0, p[1]]} rotation-y={r} scale={s}>
      <mesh position={[0, 0.12, 0]} scale={[1, 0.5, 0.42]} rotation-x={Math.PI} castShadow><sphereGeometry args={[0.6, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color={C.walnut} flatShading /></mesh>
      <mesh position={[0, 0.125, 0]} rotation-x={-Math.PI / 2} scale={[1, 0.42, 1]}><circleGeometry args={[0.55, 12]} /><meshLambertMaterial color="#DDBB9C" /></mesh>
      <Rod p={[0, 0.6, 0]} h={1} w={0.025} />
      <Cone p={[0.2, 0.68, 0]} w={0.32} h={0.8} c={C.paper} sides={3} r={[0, 0.5, 0]} />
    </group>
  )
}

/** The lamp comes on as the light fades. */
function Lamp({ still }: { still: boolean }) {
  const beam = useRef<Group>(null)
  useFrame(() => {
    beam.current!.visible = live.night > 0.03
    if (!still) beam.current!.rotation.y = 2.4 + Math.sin(live.time * 0.35) * 0.8
  })
  return (
    <group ref={beam} position={[0, 2.7, 0]} rotation-y={2.4}>
      <Beam />
    </group>
  )
}

function Harbor({ still }: { still: boolean }) {
  return (
    <>
      <group position={at([10.2, 0.6], -0.1)}>
        <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.32, 0.52, 2.4, 10]} /><meshLambertMaterial color={C.paper} flatShading /></mesh>
        <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.395, 0.44, 0.5, 10]} /><meshLambertMaterial color={C.lake} flatShading /></mesh>
        <mesh position={[0, 2.45, 0]} castShadow><cylinderGeometry args={[0.46, 0.46, 0.1, 10]} /><meshLambertMaterial color={C.forest} /></mesh>
        <mesh position={[0, 2.7, 0]}><cylinderGeometry args={[0.24, 0.24, 0.42, 8]} /><meshBasicMaterial color={C.paper} /></mesh>
        <Cone p={[0, 3.08, 0]} w={0.42} h={0.38} c={C.forest} sides={10} />
        <Lamp still={still} />
      </group>
      <Boat p={[8.3, 3.8]} r={0.5} still={still} /><Boat p={[9.7, 4.9]} r={-0.5} s={0.8} still={still} /><Boat p={[10.6, 3.5]} r={1.9} s={0.7} still={still} />
      {/* Jetty */}
      <Box p={[7.2, 0.2, 3.35]} s={[1.5, 0.07, 0.4]} c={C.walnut} r={[0, -0.2, 0]} />
      <Rod p={[7.8, 0, 3.65]} h={0.6} /><Rod p={[7.85, 0, 3.3]} h={0.6} />
      {/* Poster wall */}
      <group position={at([4.3, 3.6])} rotation-y={0.25}>
        <Rod p={[-0.65, 0.45, 0]} h={0.95} /><Rod p={[0.65, 0.45, 0]} h={0.95} />
        <Box p={[0, 0.62, 0]} s={[1.5, 0.62, 0.06]} c={C.walnut} />
        <Box p={[-0.45, 0.63, 0.04]} s={[0.34, 0.46, 0.02]} c={C.paper} /><Box p={[0, 0.62, 0.04]} s={[0.36, 0.42, 0.02]} c={C.mist} /><Box p={[0.45, 0.64, 0.04]} s={[0.32, 0.46, 0.02]} c={C.meadow} />
      </group>
    </>
  )
}

function Basecamp() {
  return (
    <group position={[0, height(0, 0.9), 0.9]}>
      <Cone p={[-1.15, 0.55, -0.3]} w={0.85} h={1.15} c={C.paper} r={[0, Math.PI / 4, 0]} />
      <Cone p={[-1.02, 0.3, 0.12]} w={0.32} h={0.62} c={C.forest} sides={3} r={[0, 0.2, 0]} />
      {/* Campfire stage and microphone */}
      <Box p={[1.05, 0.12, -0.1]} s={[1.3, 0.24, 0.9]} c={C.walnut} />
      <Rod p={[1.05, 0.52, 0.05]} h={0.6} w={0.02} c={C.forest} />
      <mesh position={[1.05, 0.86, 0.05]}><icosahedronGeometry args={[0.075, 1]} /><meshLambertMaterial color={C.forest} /></mesh>
      {[0, 1, 2].map((i) => <Rod key={i} p={[0, 0.08, 0.75]} h={0.5} w={0.045} r={[Math.PI / 2, 0, (i * Math.PI) / 3]} />)}
      <Cone p={[0, 0.28, 0.75]} w={0.12} h={0.36} c={C.paper} sides={5} />
      {/* Tool rack */}
      <group position={[0, 0, -0.7]}>
        <Rod p={[-0.5, 0.45, 0]} h={0.95} /><Rod p={[0.5, 0.45, 0]} h={0.95} />
        <Box p={[0, 0.82, 0]} s={[1.15, 0.08, 0.08]} c={C.walnut} /><Box p={[0, 0.46, 0]} s={[1.15, 0.06, 0.06]} c={C.walnut} />
        {[-0.36, -0.12, 0.12, 0.36].map((x, i) => <Box key={x} p={[x, 0.65, 0.05]} s={[0.17, 0.17, 0.04]} c={[C.mist, C.paper, C.meadow, C.lake][i]} />)}
      </group>
    </group>
  )
}

function Lookout() {
  return (
    <group position={at([-0.9, 5.3])}>
      {[[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].map(([x, z]) => <Rod key={`${x}${z}`} p={[x, 0.55, z]} h={1.6} w={0.05} />)}
      <Box p={[0, 0.5, 0]} s={[1.3, 0.09, 1.1]} c={C.walnut} />
      <Box p={[0, 0.8, 0.45]} s={[1.2, 0.05, 0.05]} c={C.walnut} /><Box p={[0, 0.8, -0.45]} s={[1.2, 0.05, 0.05]} c={C.walnut} />
      <Cone p={[0, 1.6, 0]} w={1.05} h={0.6} c={C.forest} r={[0, Math.PI / 4, 0]} />
    </group>
  )
}

// ---------- Lilies ----------

function LilyPlant({ spot, open, size = 1, label, sub, href, still, active, named, stop = 2 }: {
  spot: Spot; /** 0 is a bud, 1 is in full bloom. */ open: number; size?: number; label: string; sub?: string; href: string; still: boolean; active?: boolean; named?: boolean; stop?: number
}) {
  const head = useRef<Mesh>(null)
  const plant = useRef<Group>(null)
  const [hover, setHover] = useState(false)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [open, hover, active, named, invalidate])
  useEffect(() => {
    if (!hover) return
    document.body.style.cursor = 'pointer'
    return () => { document.body.style.cursor = '' }
  }, [hover])
  useFrame(({ clock }, dt) => {
    const k = still ? 1 : 1 - Math.exp(-3.5 * dt)
    const m = head.current!.morphTargetInfluences!
    m[0] += (open - m[0]) * k
    const g = plant.current!
    const near = still || active ? 1 : 0.72 + 0.28 * MathUtils.clamp(1.6 - Math.abs(live.e - stop - 0.5) * 0.9, 0, 1)
    g.scale.setScalar(g.scale.x + (size * near * (hover || active || named ? 1.25 : 1) - g.scale.x) * k)
    if (!still) g.rotation.z = Math.sin(clock.elapsedTime * 0.8 + spot[0] * 2) * 0.05
  })
  return (
    <group position={at(spot)}>
      <group ref={plant} scale={size}>
        <mesh ref={head} args={[lilyHead]} scale={1.25} castShadow><meshLambertMaterial vertexColors emissive="#F5C518" emissiveIntensity={0.12} /></mesh>
      </group>
      <mesh
        position={[0, 0.6 * size, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => { e.stopPropagation(); if (e.delta < 6) window.location.hash = href }}
      >
        <sphereGeometry args={[0.55 * size, 8, 6]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {(hover || named) && !active && (
        <Html position={[0, 1.35 * size, 0]} center zIndexRange={[3, 0]} style={{ pointerEvents: 'none' }}>
          <div className="lily-label" aria-hidden="true"><strong>{label}</strong>{sub && <span>{sub}</span>}</div>
        </Html>
      )}
    </group>
  )
}

const areaStop = { data: 1, automation: 3, strategy: 5 }

function Lilies({ opened, view, highlight }: { opened: string[]; view: View; highlight?: string }) {
  const isLive = (p: Project) => p.status === 'Live'
  return (
    <>
      {lilies.map(({ project: p, spot }) => (
        <LilyPlant key={p.id} spot={spot} open={!isLive(p) ? 0 : opened.includes(p.id) || view.story === p.id ? 1 : 0.62} size={p.flagship ? 1.15 : 0.9} label={p.name}
          sub={isLive(p) ? undefined : 'Coming soon'} href={`#/story/${p.id}`} still={view.still} active={view.story === p.id} named={highlight === p.id} stop={areaStop[p.area]} />
      ))}
      {lilies.filter(({ project }) => !isLive(project)).map(({ project, spot }) => <Scaffold key={project.id} spot={spot} />)}
      {talkSpots.map((s, i) => <LilyPlant key={i} spot={s} open={0.62} size={0.75} label={i ? 'Second talk' : 'First talk'} href="#/talks" still={view.still} />)}
    </>
  )
}

// ---------- Marker, labels and camera ----------

const labelLift: Partial<Record<StopId, number>> = { automation: 3.1, contact: 0.3, strategy: 2, data: 3.1, basecamp: 1.9, trailhead: 1.8 }
const labelSpot: Record<StopId, Spot> = { ...stopSpots, automation: [5.6, -2.4], contact: [-0.6, 6.9], data: [-5.4, -2.2], strategy: [8.2, 3.4], trailhead: [-8.8, 3] }

function Labels({ hidden }: { hidden: (id: StopId) => boolean }) {
  return stops.map((s) => {
    const [x, z] = labelSpot[s.id]
    return (
      <Html key={s.id} position={[x, Math.max(height(x, z), 0) + (labelLift[s.id] ?? 2) * (s.id === 'data' ? 0.45 : 1), z]} center zIndexRange={[2, 0]}>
        {/* Mouse shortcut only: the header menu holds the same links for keyboards and screen readers. */}
        <a className="place-label" hidden={hidden(s.id)} href={`#/${s.to}`} tabIndex={-1} aria-hidden="true"><strong>{s.name}</strong><span>{s.note}</span></a>
      </Html>
    )
  })
}

/** Tells visitors the house opens something. The header has the same link for keyboards. */
function HouseSign({ shown }: { shown: boolean }) {
  return (
    <Html position={[4.9, height(4.9, -2.4) + 2.75, -1.6]} center zIndexRange={[2, 0]}>
      <a className="place-label door-sign" hidden={!shown} href="#/projects" tabIndex={-1} aria-hidden="true"><strong>All my projects</strong><span>Click the house</span></a>
    </Html>
  )
}

function CameraRig({ view }: { view: View }) {
  const s = useRef({ look: new Vector3(...scenes[0].look), from: new Vector3(...scenes[0].from), yaw: 0, pitch: 0 })
  const tmp = useRef({ look: new Vector3(), from: new Vector3(), b: new Vector3(), arm: new Vector3() })
  useFrame(({ camera, size }, dt) => {
    const t = tmp.current, c = s.current
    const spot = view.story && lilies.find((l) => l.project.id === view.story)?.spot
    let far = 0
    if (spot) {
      t.look.set(...at(spot, 0.6))
      t.from.copy(t.look).add(t.b.set(0.6, 1.7, 6))
    } else {
      const e = live.e, [i, f] = between(e)
      t.look.set(...scenes[i].look).lerp(t.b.set(...scenes[i + 1].look), f)
      t.from.set(...scenes[i].from).lerp(t.b.set(...scenes[i + 1].from), f)
      far = Math.max(0, 1 - e)
      // While the drawing comes to life, the camera swings down from above the page.
      const open = view.still ? 1 : MathUtils.smoothstep(live.scroll, 0, 0.45)
      t.from.y += (1 - open) * 4 * far; t.from.z -= (1 - open) * 2.5 * far
      // Lift a little between stops, so hills never block the view.
      if (i > 0) t.from.y += Math.sin(f * Math.PI) * 1.8
    }
    const k = view.still ? 1 : 1 - Math.exp(-6 * Math.min(dt, 0.1))
    c.look.lerp(t.look, k); c.from.lerp(t.from, k)
    c.yaw += (view.drag.current.yaw - c.yaw) * (view.still ? 1 : 1 - Math.exp(-9 * dt))
    c.pitch += (view.drag.current.pitch - c.pitch) * (view.still ? 1 : 1 - Math.exp(-9 * dt))
    // Narrow windows step back so the island still fits beside the text.
    const aspect = size.width / size.height
    const fit = MathUtils.lerp(Math.max(1, 1.7 / aspect), Math.max(1.12, 2.5 / aspect), far)
    t.arm.copy(c.from).sub(c.look).multiplyScalar(fit).applyAxisAngle(t.b.set(0, 1, 0), c.yaw)
    t.arm.y *= 1 + c.pitch
    camera.position.copy(c.look).add(t.arm)
    camera.lookAt(c.look)
    // The picture moves away from the text.
    ;(camera as PerspectiveCamera).setViewOffset(size.width, size.height, size.width * MathUtils.lerp(-0.2, 0.2, live.side), 0, size.width, size.height)
  })
  return null
}

/** Runs first each frame: reads the scroll, then sets the light, weather and lift. */
function Director({ view, children }: { view: View; children: ReactNode }) {
  const gl = useThree((s) => s.gl)
  const world = useRef<Group>(null)
  const sun = useRef<DirectionalLight>(null)
  const fill = useRef<HemisphereLight>(null)
  const drawn = useRef(-1)
  useEffect(() => { gl.shadowMap.autoUpdate = false }, [gl])
  const area = projects.find((p) => p.id === view.story)?.area
  const place = area ? sceneIndex(area) : undefined
  useFrame((_, dt) => {
    direct(view.progress.current, place, view.still, Math.min(dt, 0.1))
    world.current!.scale.y = live.lift
    sun.current!.color.copy(live.sun); sun.current!.intensity = live.sunPower
    fill.current!.intensity = live.fill
    // Shadows only change while the land is rising.
    if (Math.abs(live.lift - drawn.current) > 0.002) { gl.shadowMap.needsUpdate = true; drawn.current = live.lift }
  })
  return (
    <>
      <hemisphereLight ref={fill} args={['#ffffff', '#f3ead6', 1.9]} />
      <directionalLight ref={sun} position={[-9, 13, 6]} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05}>
        <orthographicCamera attach="shadow-camera" args={[-17, 17, 13, -13, 1, 45]} />
      </directionalLight>
      <group ref={world}>{children}</group>
    </>
  )
}

function Wake({ view, wake }: { view: View; wake: RefObject<() => void> }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => { wake.current = invalidate; return () => { wake.current = () => {} } }, [invalidate, wake])
  useEffect(() => invalidate(), [view, invalidate])
  return null
}

export default function Scene({ view, opened, scene, highlight, visible, wake, onReady, onLost }: {
  view: View; opened: string[]; scene: number; highlight?: string; visible: boolean
  wake: RefObject<() => void>; onReady: () => void; onLost: () => void
}) {
  return (
    <Canvas flat shadows="percentage" dpr={[1, 1.5]} camera={{ fov: 34, near: 0.5, far: 140, position: scenes[0].from }}
      frameloop={!visible ? 'never' : view.still ? 'demand' : 'always'}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', onLost)
        requestAnimationFrame(() => requestAnimationFrame(onReady))
      }}>
      <Director view={view}>
        <Land /><Woods /><Tufts clear={onPath} /><Trail whole={!!view.story} /><Fish still={view.still} />
        <Trailhead /><Ridge /><House still={view.still} /><Harbor still={view.still} /><Basecamp /><Lookout />
        <Lilies opened={opened} view={view} highlight={highlight} />
        <Girl still={view.still} />
        <Bunny behind={0.045} size={0.95} still={view.still} /><Bunny behind={0.075} size={0.75} still={view.still} />
        <Bunny spot={[-6.6, 1.5]} turn={0.6} still={view.still} /><Bunny spot={[2.9, 2]} turn={0.4} size={0.85} still={view.still} /><Bunny spot={[8.3, -0.5]} turn={-0.6} size={0.9} still={view.still} />
        <Labels hidden={() => !!view.story || scene > 0} />
        <HouseSign shown={!view.story && scenes[scene].stop === 'automation'} />
      </Director>
      <Book /><Clouds /><Rain />
      <CameraRig view={view} />
      <Wake view={view} wake={wake} />
      <Paint />
    </Canvas>
  )
}
