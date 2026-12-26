import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  PlaneGeometry, SRGBColorSpace, ShaderMaterial, SphereGeometry, Vector3, type Mesh,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LAKE, height, noise, smooth } from './land.ts'
import { live } from './live.ts'

const PAGE = { x: 14.6, z: 10.5, y: -0.05 }

const glslNoise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }`

// ---------- The sketchbook ----------

/** Music staves, stars, clover and a lace edge, pencilled on the page margins. */
function pageArt() {
  const w = 2048, h = Math.round((w * PAGE.z) / PAGE.x), c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = '#FFF9E6'; g.fillRect(0, 0, w, h)
  const star = (x: number, y: number, s: number, color: string) => {
    g.fillStyle = color; g.beginPath()
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - 0.3, q = i % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) }
    g.fill()
  }
  const clover = (x: number, y: number, s: number) => {
    g.fillStyle = '#86BCA2'
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.6; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.56, 0, 7); g.fill() }
  }
  // Staves
  g.lineWidth = 2.5
  for (const y0 of [96, h - 96 - 80]) for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(240,160,170,.75)'; g.beginPath(); g.moveTo(90, y0 + i * 20); g.lineTo(w - 90, y0 + i * 20); g.stroke() }
  for (let i = 0; i < 15; i++) { star(150 + i * 126, 100 + noise(i, 4) * 70, 15, i % 2 ? '#8FB0EA' : '#7CCBC2'); (i % 3 ? clover : star)(170 + i * 124, h - 172 + noise(i, 9) * 70, i % 3 ? 17 : 16, '#F6CF5B') }
  for (let i = 0; i < 9; i++) { star(92 + noise(i, 2) * 40, 270 + i * 115, 14, '#F6CF5B'); star(w - 130 + noise(i, 3) * 40, 270 + i * 115, 14, '#F3A7B0') }
  // Lace edge
  g.strokeStyle = '#8FABE4'; g.lineWidth = 3
  const m = 44
  const scallop = (x: number, y: number, a: number) => { g.beginPath(); g.arc(x, y, 12, a, a + Math.PI); g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.stroke() }
  g.strokeRect(m, m, w - m * 2, h - m * 2)
  for (let x = m + 13; x < w - m; x += 24.5) { scallop(x, m, Math.PI); scallop(x, h - m, 0) }
  for (let y = m + 13; y < h - m; y += 24.5) { scallop(m, y, Math.PI / 2); scallop(w - m, y, -Math.PI / 2) }
  // The fold between the two pages
  const fold = g.createLinearGradient(w / 2 - 60, 0, w / 2 + 60, 0)
  fold.addColorStop(0, 'rgba(120,135,190,0)'); fold.addColorStop(0.5, 'rgba(120,135,190,.4)'); fold.addColorStop(1, 'rgba(120,135,190,0)')
  g.fillStyle = fold; g.fillRect(w / 2 - 60, 0, 120, h)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8
  return t
}

export function Book() {
  const art = useMemo(pageArt, [])
  const page = useMemo(() => {
    const g = new PlaneGeometry(PAGE.x * 2, PAGE.z * 2, 64, 40)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i)
      // Flat under the island. The outer corners curl, and the pages dip into the fold.
      const curl = smooth(13.3, PAGE.x, Math.abs(x)) * (0.2 + 0.7 * smooth(2, PAGE.z, Math.abs(z)))
      const dip = (1 - smooth(0, 0.9, Math.abs(x))) * smooth(9, 9.8, Math.abs(z)) * 0.14
      p.setY(i, PAGE.y + curl - dip)
    }
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <>
      <mesh geometry={page} receiveShadow><meshLambertMaterial map={art} side={DoubleSide} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, -0.32 - i * 0.22, 0]}><boxGeometry args={[(PAGE.x - 0.12 + (i % 2) * 0.1) * 2, 0.17, (PAGE.z - 0.1 + (i % 2) * 0.08) * 2]} /><meshLambertMaterial color={i % 2 ? '#EADFC6' : '#FFF6E0'} /></mesh>
      ))}
      <mesh position={[0, -1.28, 0]}><boxGeometry args={[(PAGE.x + 0.5) * 2, 0.24, (PAGE.z + 0.45) * 2]} /><meshLambertMaterial color="#7C9BDD" /></mesh>
    </>
  )
}

// ---------- Water ----------

export function Water() {
  const material = useMemo(() => new ShaderMaterial({
    transparent: true,
    uniforms: { time: { value: 0 }, night: { value: 0 }, light: { value: new Color() }, deep: { value: new Color('#5FA9BE') }, lake: { value: new Color('#86CFCB') }, mist: { value: new Color('#E8F8F2') } },
    vertexShader: 'varying vec2 p; void main() { vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      uniform float time, night; uniform vec3 deep, lake, mist, light; varying vec2 p;
      ${glslNoise}
      void main() {
        // An uneven edge, like a wash of blue on paper
        float r = length(p / vec2(${LAKE.x.toFixed(1)}, ${LAKE.z.toFixed(1)})) + (noise(p * .8) - .5) * .09 + (noise(p * 3.) - .5) * .02;
        float a = smoothstep(.975, .955, r);
        if (a < .02) discard;
        float slow = noise(p * vec2(.35, .8) + vec2(time * .05, 0.));
        float dabs = noise(p * vec2(1.1, 4.2) + vec2(time * .16, slow * 3.));
        vec3 c = mix(lake, deep, clamp(smoothstep(.4, .85, slow) * .5 + night * .3, 0., .8));
        c = mix(c, mist, smoothstep(.72, .84, dabs) * (.6 - night * .25));
        c = mix(c, deep, smoothstep(.9, .97, r) * .4);
        gl_FragColor = vec4(c * light, a);
      }`,
  }), [])
  useFrame(() => {
    const u = material.uniforms
    u.time.value = live.time; u.night.value = live.night
    u.light.value.copy(live.sun).multiplyScalar(0.62 + live.sunPower * 0.22)
  })
  return <mesh rotation-x={-Math.PI / 2} scale={[LAKE.x, LAKE.z, 1]} material={material}><circleGeometry args={[1, 72]} /></mesh>
}

// ---------- Grass ----------

interface Blade { x: number; y: number; z: number; h: number; w: number; turn: number; tone: number }

function Grass({ blades, root, mid, tip }: { blades: Blade[]; root: string; mid: string; tip: string }) {
  const { geometry, material } = useMemo(() => {
    const g = new InstancedBufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.42, 0.4, 0, 0.42, 0.4, 0, -0.24, 0.75, 0, 0.24, 0.75, 0, 0, 1, 0], 3))
    g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6])
    g.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(blades.flatMap((b) => [b.x, b.y, b.z, b.turn])), 4))
    g.setAttribute('form', new InstancedBufferAttribute(new Float32Array(blades.flatMap((b) => [b.w, b.h, b.tone])), 3))
    g.instanceCount = blades.length
    const m = new ShaderMaterial({
      side: DoubleSide,
      uniforms: { time: { value: 0 }, light: { value: new Color() }, root: { value: new Color(root) }, mid: { value: new Color(mid) }, tip: { value: new Color(tip) } },
      vertexShader: /* glsl */ `
        attribute vec4 spot; attribute vec3 form; uniform float time; varying float up, tone;
        void main() {
          up = position.y; tone = form.z;
          float bend = up * up * form.y;
          vec3 v = vec3(position.x * form.x, position.y * form.y, bend * .34);
          float c = cos(spot.w), s = sin(spot.w);
          v.xz = mat2(c, -s, s, c) * v.xz;
          v.xz += vec2(sin(time * 1.1 + spot.x * .5 + spot.z * .3), cos(time * .8 + spot.x * .4)) * bend * .07;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(v + spot.xyz, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 root, mid, tip, light; varying float up, tone;
        void main() {
          vec3 c = mix(root, mid, smoothstep(0., .6, up));
          c = mix(c, tip, smoothstep(.45, 1., up) * tone);
          gl_FragColor = vec4(c * light, 1.);
        }`,
    })
    return { geometry: g, material: m }
  }, [blades, root, mid, tip])
  useFrame(() => {
    material.uniforms.time.value = live.time
    material.uniforms.light.value.copy(live.sun).multiplyScalar(0.45 + live.sunPower * 0.32)
  })
  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])
  return <mesh geometry={geometry} material={material} frustumCulled={false} />
}

const rand = (i: number, s: number) => { const n = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return n - Math.floor(n) }

/** Short tufts on the island, kept off the water, sand and trail. */
export function Tufts({ clear }: { clear: (x: number, z: number) => boolean }) {
  const blades = useMemo(() => {
    const out: Blade[] = []
    for (let i = 0; i < 2600; i++) {
      const x = (rand(i, 11) - 0.5) * 24, z = (rand(i, 12) - 0.5) * 15, y = height(x, z)
      if (y < 0.24 || noise(x * 0.9, z * 0.9) < 0.42 || clear(x, z)) continue
      for (let k = 0; k < 4; k++) out.push({ x: x + (rand(i, 20 + k) - 0.5) * 0.24, y: y - 0.02, z: z + (rand(i, 30 + k) - 0.5) * 0.24, h: 0.13 + rand(i, 40 + k) * 0.2, w: 0.035, turn: rand(i, 50 + k) * 6.3, tone: rand(i, 60 + k) })
    }
    return out
  }, [clear])
  return <Grass blades={blades} root="#8DB077" mid="#A6C78A" tip="#DDEBB4" />
}

// ---------- Foliage ----------

/** A leafy crown: many small leaves whose shading follows the whole crown, so it reads as soft. */
export const crown = (() => {
  const pos: number[] = [], nor: number[] = []
  const n = 210
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y)
    const taper = y > 0 ? 1 - y * 0.42 : 1
    const c = new Vector3(Math.cos(a) * q * taper, y > 0 ? y * 1.35 : y * 0.8, Math.sin(a) * q * taper).multiplyScalar(0.86 + rand(i, 1) * 0.22)
    const normal = new Vector3(Math.cos(a) * q, y + 0.25, Math.sin(a) * q).normalize()
    const u = new Vector3(rand(i, 2) - 0.5, rand(i, 3) - 0.5, rand(i, 4) - 0.5).cross(normal).normalize()
    const v = new Vector3().crossVectors(normal, u).addScaledVector(normal, (rand(i, 5) - 0.5) * 0.9).normalize()
    const s = 0.23 + rand(i, 6) * 0.1
    const A = c.clone().addScaledVector(u, s), B = c.clone().addScaledVector(v, s * 0.6), D = c.clone().addScaledVector(u, -s), E = c.clone().addScaledVector(v, -s * 0.6)
    for (const p of [A, B, D, A, D, E, A, D, B, A, E, D]) { pos.push(p.x, p.y, p.z); nor.push(normal.x, normal.y, normal.z) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  return g
})()

/** A small open flower, seen mostly from above. */
export const blossom = (() => {
  const pos: number[] = [], nor: number[] = []
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5, p = (r: number, t: number, y: number) => [Math.cos(a + t) * r, y, Math.sin(a + t) * r]
    const o = [0, 0, 0], l = p(0.72, 0.5, 0.28), m = p(1.05, 0, 0.42), k = p(0.72, -0.5, 0.28)
    for (const v of [o, l, m, o, m, k, o, m, l, o, k, m]) { pos.push(...v); nor.push(0, 1, 0) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  return g
})()

/** Light from the lighthouse: brightest at the lamp, gone at the far end. */
export function Beam() {
  const material = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { amount: { value: 0 }, color: { value: new Color('#FBF3D9') } },
    vertexShader: 'varying float far; void main() { far = 1. - uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float far; uniform float amount; uniform vec3 color; void main() { gl_FragColor = vec4(color, amount * .42 * pow(clamp(1. - far, 0., 1.), 1.7)); }',
  }), [])
  useFrame(() => { material.uniforms.amount.value = live.night })
  return <mesh position={[5, -0.35, 0]} rotation-z={Math.PI / 2 - 0.07} material={material}><coneGeometry args={[1.1, 10, 24, 1, true]} /></mesh>
}

/** Soft clouds drifting around and below the book. */
const puff = new SphereGeometry(1, 16, 12)

export function Clouds() {
  const ref = useRef<Mesh>(null)
  const puffs = useMemo(() => {
    const out: BufferGeometry[] = []
    const spots: [number, number, number, number][] = [
      [-17, -3.4, 8, 2.6], [17.5, -3, 9, 2.7], [-20, -2.5, -6, 3.2], [21, -2, -5, 3.4], [2, -4.4, 15, 2.4], [-9, -5, 16, 2.2], [11, -5, 16.5, 2.3], [0, -3, -17, 3.4],
      [-30, 3, -20, 4], [-12, 5.5, -34, 4.4], [12, 4, -32, 4.6], [31, 5, -20, 4.2], [-38, 1, 4, 4.4], [38, 2, 6, 4.4], [24, 9, -34, 3.2], [-26, 10, -34, 3.2], [27, -6, 22, 4], [-28, -6, 20, 4],
    ]
    spots.forEach(([x, y, z, s], n) => {
      for (let i = 0; i < 11; i++) {
        const a = rand(n * 20 + i, 1) * 6.3, d = Math.sqrt(rand(n * 20 + i, 2)), k = 1 - d * 0.55
        const q = s * (0.42 + 0.45 * k)
        out.push(puff.clone().scale(q, q * 0.8, q).translate(x + Math.cos(a) * d * s * 1.75, y + rand(n * 20 + i, 3) * s * 0.75 * k, z + Math.sin(a) * d * s * 0.9))
      }
    })
    return mergeGeometries(out)
  }, [])
  useFrame(() => { ref.current!.position.x = Math.sin(live.time * 0.05) * 1.6 })
  return (
    <mesh ref={ref} geometry={puffs}><meshLambertMaterial color="#FFFFFF" emissive="#C9D8F6" emissiveIntensity={0.28} /></mesh>
  )
}

/** Rain, falling only while the trail passes the mill. */
export function Rain() {
  const ref = useRef<Mesh>(null)
  const { geometry, material } = useMemo(() => {
    const seeds: number[] = [], end: number[] = []
    for (let i = 0; i < 700; i++) for (const k of [0, 1]) { seeds.push(rand(i, 1) * 26 - 8, rand(i, 2), rand(i, 3) * 20 - 8); end.push(k) }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(seeds, 3))
    g.setAttribute('end', new Float32BufferAttribute(end, 1))
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { time: { value: 0 }, amount: { value: 0 }, color: { value: new Color('#7F9ADB') } },
      vertexShader: 'attribute float end; uniform float time; void main() { float y = 11. * fract(position.y - time * 1.3); gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x + end * .05, y + end * .55, position.z, 1.); }',
      fragmentShader: 'uniform float amount; uniform vec3 color; void main() { gl_FragColor = vec4(color, amount * .5); }',
    })
    return { geometry: g, material: m }
  }, [])
  useFrame(() => {
    material.uniforms.time.value = live.time
    material.uniforms.amount.value = live.rain
    ref.current!.visible = live.rain > 0.02
  })
  return <lineSegments ref={ref as never} geometry={geometry} material={material} frustumCulled={false} />
}
