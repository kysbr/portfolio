import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, type Group } from 'three'
import { trail, trailAt, walkHeight } from './land.ts'
import { lilyFlower } from './lily.ts'
import { between, live } from './live.ts'

type V3 = [number, number, number]
const skin = '#FBE0CF', hair = '#232B4A', coat = '#C2AD97', cream = '#FFF6E2', blue = '#7C9BDD', blush = '#F29CA6', shoe = '#8A6552', white = '#FFFFFF'

const Ball = ({ p, s, c, r, glow = 0 }: { p: V3; s: V3 | number; c: string; r?: V3; glow?: number }) => (
  <mesh position={p} rotation={r} scale={s} castShadow><sphereGeometry args={[1, 20, 14]} /><meshLambertMaterial color={c} emissive={c} emissiveIntensity={glow} /></mesh>
)
const Limb = ({ p, h, w, c, r }: { p: V3; h: number; w: number; c: string; r?: V3 }) => (
  <mesh position={p} rotation={r} castShadow><capsuleGeometry args={[w, h, 4, 10]} /><meshLambertMaterial color={c} /></mesh>
)
const Bow = ({ p, s, r }: { p: V3; s: number; r?: V3 }) => (
  <group position={p} rotation={r} scale={s}>
    <Ball p={[-0.6, 0.08, 0]} s={[0.55, 0.36, 0.2]} c={blue} r={[0, 0, -0.35]} /><Ball p={[0.6, 0.08, 0]} s={[0.55, 0.36, 0.2]} c={blue} r={[0, 0, 0.35]} />
    <Ball p={[-0.32, -0.62, 0]} s={[0.17, 0.52, 0.1]} c={blue} r={[0, 0, -0.35]} /><Ball p={[0.32, -0.62, 0]} s={[0.17, 0.52, 0.1]} c={blue} r={[0, 0, 0.35]} />
    <Ball p={[0, 0, 0.08]} s={0.24} c="#6484CB" />
  </group>
)

/** Where along the trail someone is, given the eased scene position. */
export const trailU = (e: number) => {
  const [i, t] = between(e)
  return MathUtils.lerp(trailAt[i], trailAt[i + 1], t)
}

/** Kyla's guide: a soft chibi girl with a low bun, a taupe coat and a blue ribbon. */
export function Girl({ still }: { still: boolean }) {
  const root = useRef<Group>(null), body = useRef<Group>(null), head = useRef<Group>(null)
  const legL = useRef<Group>(null), legR = useRef<Group>(null), armL = useRef<Group>(null), armR = useRef<Group>(null)
  const eyes = useRef<Group>(null)
  const s = useRef({ u: 0, pace: 0, step: 0, turn: 0 })
  useFrame(({ camera }, dt) => {
    const m = s.current, u = trailU(live.e)
    const speed = Math.abs(u - m.u) / Math.max(dt, 0.001)
    const forward = u >= m.u ? 1 : -1
    m.u = u
    m.pace += ((still ? 0 : Math.min(1, speed * 22)) - m.pace) * (1 - Math.exp(-8 * dt))
    m.step += dt * 11 * m.pace
    const p = trail.getPointAt(u), t = trail.getTangentAt(u)
    const g = root.current!
    g.position.set(p.x, walkHeight(p.x, p.z) + 0.05 + Math.abs(Math.sin(m.step)) * 0.07 * m.pace, p.z)
    // Faces the way she walks, and turns to the visitor when she stops.
    const walk = Math.atan2(t.x * forward, t.z * forward)
    const face = Math.atan2(camera.position.x - p.x, camera.position.z - p.z)
    const goal = m.pace > 0.25 ? walk : face
    m.turn += Math.atan2(Math.sin(goal - m.turn), Math.cos(goal - m.turn)) * (still ? 1 : 1 - Math.exp(-6 * dt))
    g.rotation.y = m.turn
    const swing = Math.sin(m.step) * 0.75 * m.pace
    legL.current!.rotation.x = swing; legR.current!.rotation.x = -swing
    const hello = still ? 0.6 : (1 - m.pace) * MathUtils.smoothstep(Math.sin(live.time * 0.7), 0.1, 0.5)
    armL.current!.rotation.x = -swing * 0.8
    armR.current!.rotation.x = swing * 0.8
    armR.current!.rotation.z = 0.35 + hello * (2 + (still ? 0 : Math.sin(live.time * 9) * 0.22))
    body.current!.scale.y = 1 + (still ? 0 : Math.sin(live.time * 2.2) * 0.012)
    head.current!.rotation.z = still ? 0.05 : Math.sin(live.time * 1.1) * 0.06
    eyes.current!.scale.y = !still && live.time % 3.7 < 0.12 ? 0.1 : 1
  })
  return (
    <group ref={root}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}><circleGeometry args={[0.36, 20]} /><meshBasicMaterial color="#5C7A55" transparent opacity={0.35} /></mesh>
      <group scale={0.86}>
        {[[legL, -0.13], [legR, 0.13]].map(([ref, x]) => (
          <group key={x as number} ref={ref as typeof legL} position={[x as number, 0.42, 0]}>
            <Limb p={[0, -0.14, 0]} h={0.2} w={0.085} c={cream} /><Ball p={[0, -0.33, 0.05]} s={[0.1, 0.075, 0.15]} c={shoe} />
          </group>
        ))}
        <group ref={body}>
          <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.24, 0.42, 0.36, 20]} /><meshLambertMaterial color={cream} /></mesh>
          <Ball p={[0, 0.74, 0]} s={[0.33, 0.3, 0.29]} c={coat} />
          <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.31, 0.38, 0.24, 20, 1, false, 0.32, Math.PI * 2 - 0.64]} /><meshLambertMaterial color={coat} /></mesh>
          <Ball p={[0, 0.78, 0.17]} s={[0.12, 0.17, 0.14]} c={cream} />
          <Bow p={[0, 0.9, 0.3]} s={0.14} />
          {/* Satchel */}
          <mesh position={[0, 0.76, 0]} rotation={[0, 0, 0.72]}><torusGeometry args={[0.335, 0.018, 6, 26]} /><meshLambertMaterial color={shoe} /></mesh>
          <mesh position={[-0.35, 0.52, 0.12]} rotation={[0, -0.5, 0]} castShadow><boxGeometry args={[0.24, 0.2, 0.1]} /><meshLambertMaterial color="#A97E63" /></mesh>
          <Ball p={[-0.375, 0.51, 0.18]} s={0.025} c="#F7EFC0" />
          <group ref={armL} position={[-0.29, 0.86, 0]} rotation-z={-0.35}><Limb p={[0, -0.16, 0]} h={0.2} w={0.085} c={coat} /><Ball p={[0, -0.34, 0]} s={0.075} c={skin} /></group>
          <group ref={armR} position={[0.29, 0.86, 0]} rotation-z={0.35}><Limb p={[0, -0.16, 0]} h={0.2} w={0.085} c={coat} /><Ball p={[0, -0.34, 0]} s={0.075} c={skin} /></group>
        </group>
        <group ref={head} position={[0, 1.3, 0]}>
          <Ball p={[0, 0, 0.02]} s={[0.43, 0.385, 0.38]} c={skin} glow={0.28} />
          {/* Hair: a cap, a fringe, loose side strands and a low bun */}
          <mesh position={[0, 0.045, -0.035]} rotation-x={-0.52} scale={[1.04, 1, 1]} castShadow><sphereGeometry args={[0.448, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshLambertMaterial color={hair} /></mesh>
          <Ball p={[0, -0.04, -0.13]} s={[0.42, 0.36, 0.31]} c={hair} />
          {[-0.27, -0.145, 0, 0.145, 0.27].map((x, i) => <Ball key={x} p={[x, 0.2 - Math.abs(x) * 0.12, 0.33 - Math.abs(x) * 0.34]} s={[0.095, 0.15, 0.06]} c={hair} r={[-0.35, 0, (i - 2) * 0.13]} />)}
          <Ball p={[-0.39, -0.1, 0.13]} s={[0.055, 0.24, 0.075]} c={hair} r={[0, 0, -0.08]} /><Ball p={[0.39, -0.1, 0.13]} s={[0.055, 0.24, 0.075]} c={hair} r={[0, 0, 0.08]} />
          <Ball p={[0.22, -0.2, -0.38]} s={0.18} c={hair} /><Bow p={[0.36, -0.06, -0.32]} s={0.13} r={[0, 1.1, 0]} />
          {/* A yellow lily tucked behind her ear */}
          <group position={[-0.34, 0.2, 0.2]} rotation={[0.9, -0.5, 0.75]} scale={0.36}><mesh geometry={lilyFlower} position-y={-0.66} castShadow><meshLambertMaterial vertexColors emissive="#F5C518" emissiveIntensity={0.15} /></mesh></group>
          <group ref={eyes} position={[0, -0.035, 0]}>
            {[-0.165, 0.165].map((x) => (
              <group key={x} position={[x, 0, 0.362]} rotation-y={x * 1.3}>
                <Ball p={[0, 0, 0]} s={[0.062, 0.088, 0.03]} c="#2B2F4E" /><Ball p={[0.02, 0.032, 0.025]} s={[0.024, 0.028, 0.012]} c={white} /><Ball p={[-0.02, -0.035, 0.025]} s={0.012} c={white} />
              </group>
            ))}
          </group>
          <Ball p={[-0.27, -0.135, 0.292]} s={[0.085, 0.052, 0.03]} c={blush} r={[0, -0.6, 0]} /><Ball p={[0.27, -0.135, 0.292]} s={[0.085, 0.052, 0.03]} c={blush} r={[0, 0.6, 0]} />
          <mesh position={[0, -0.135, 0.378]} rotation={[0.2, 0, Math.PI]}><torusGeometry args={[0.042, 0.011, 6, 12, Math.PI]} /><meshLambertMaterial color="#C75B6B" /></mesh>
        </group>
      </group>
    </group>
  )
}

/** A bunny. Given `behind`, it hops along the trail after her; otherwise it sits and looks about. */
export function Bunny({ behind, spot, turn = 0, size = 1, still }: { behind?: number; spot?: [number, number]; turn?: number; size?: number; still: boolean }) {
  const root = useRef<Group>(null), ears = useRef<Group>(null)
  const s = useRef({ x: NaN, z: 0, hop: 0, pace: 0 })
  const lane = useMemo(() => new CatmullRomCurve3(trail.points), [])
  useFrame((_, dt) => {
    const m = s.current, g = root.current!
    let x = spot?.[0] ?? 0, z = spot?.[1] ?? 0
    if (behind) {
      const u = MathUtils.clamp(trailU(live.e) - behind, 0, 1), p = lane.getPointAt(u), t = lane.getTangentAt(u)
      x = p.x + t.z * 0.5; z = p.z - t.x * 0.5
    }
    if (Number.isNaN(m.x)) { m.x = x; m.z = z }
    const dx = x - m.x, dz = z - m.z, far = Math.hypot(dx, dz), k = still ? 1 : 1 - Math.exp(-4 * dt)
    m.x += dx * k; m.z += dz * k
    m.pace += (Math.min(1, far * 5) - m.pace) * (still ? 1 : 1 - Math.exp(-8 * dt))
    m.hop += dt * 10 * m.pace
    const up = still ? 0 : Math.abs(Math.sin(m.hop)) * m.pace
    g.position.set(m.x, walkHeight(m.x, m.z) + up * 0.28, m.z)
    if (behind && far > 0.02) g.rotation.y = Math.atan2(dx, dz)
    else if (!behind) g.rotation.y = turn + (still ? 0 : Math.sin(live.time * 0.5 + turn) * 0.3)
    g.rotation.x = still ? 0 : -Math.cos(m.hop) * 0.25 * m.pace
    ears.current!.rotation.x = -0.15 - up * 0.7 + (still ? 0 : Math.sin(live.time * 3 + turn * 5) * 0.05)
  })
  const fur = '#FFFDF2'
  return (
    <group ref={root} scale={size} rotation-y={turn}>
      <Ball p={[0, 0.2, -0.05]} s={[0.17, 0.17, 0.23]} c={fur} /><Ball p={[0, 0.35, 0.16]} s={[0.135, 0.125, 0.14]} c={fur} />
      <group ref={ears} position={[0, 0.43, 0.12]}>
        {[-0.055, 0.055].map((x) => <group key={x} rotation-z={-x * 3}><Ball p={[x, 0.15, 0]} s={[0.042, 0.17, 0.028]} c={fur} /><Ball p={[x, 0.15, 0.02]} s={[0.022, 0.12, 0.014]} c="#F7C2C6" /></group>)}
      </group>
      {[-0.085, 0.085].map((x) => <Ball key={x} p={[x, 0.37, 0.265]} s={0.022} c="#2B2F4E" />)}
      {[-0.1, 0.1].map((x) => <Ball key={x} p={[x, 0.325, 0.255]} s={[0.032, 0.02, 0.015]} c={blush} />)}
      <Ball p={[0, 0.34, 0.3]} s={[0.018, 0.013, 0.012]} c={blush} />
      <Ball p={[0, 0.23, -0.29]} s={0.07} c={white} />
      {[-0.09, 0.09].map((x) => <Ball key={x} p={[x, 0.05, 0.1]} s={[0.05, 0.05, 0.085]} c={fur} />)}
      {[-0.12, 0.12].map((x) => <Ball key={x} p={[x, 0.07, -0.12]} s={[0.065, 0.07, 0.13]} c={fur} />)}
    </group>
  )
}

/** Pale little fish that circle in the lake, as if painted on the water. */
export function Fish({ still }: { still: boolean }) {
  const refs = useRef<(Group | null)[]>([])
  const paths = useMemo(() => [[-10.9, 0.6, 0.7, 1], [-7.8, 6.1, 0.8, -1], [-3, 7.75, 0.55, 1], [2.6, 7.7, 0.6, -1], [6.2, 6.7, 0.7, 1], [8.9, 3, 0.7, -1], [10.9, 4.1, 0.6, 1], [9.4, -4.3, 0.6, 1], [-9.4, -4.2, 0.6, -1]] as const, [])
  useFrame(() => {
    paths.forEach(([x, z, r, d], i) => {
      const a = (still ? 0 : live.time * 0.35) * d + i * 2, g = refs.current[i]!
      g.position.set(x + Math.cos(a) * r, 0.035, z + Math.sin(a) * r * 0.6)
      g.rotation.y = -a + (d > 0 ? Math.PI : 0) + Math.sin(live.time * 5 + i) * 0.12
    })
  })
  return paths.map((_, i) => (
    <group key={i} ref={(g) => { refs.current[i] = g }} scale={1.25}>
      <Ball p={[0, 0, 0.05]} s={[0.1, 0.025, 0.24]} c="#FFFDF6" />
      <Ball p={[-0.055, 0, -0.27]} s={[0.05, 0.015, 0.15]} c="#FFFDF6" r={[0, 0.5, 0]} /><Ball p={[0.055, 0, -0.27]} s={[0.05, 0.015, 0.15]} c="#FFFDF6" r={[0, -0.5, 0]} />
      <Ball p={[-0.11, 0, 0.1]} s={[0.08, 0.012, 0.045]} c="#FFFDF6" r={[0, 0.6, 0]} /><Ball p={[0.11, 0, 0.1]} s={[0.08, 0.012, 0.045]} c="#FFFDF6" r={[0, -0.6, 0]} />
    </group>
  ))
}
