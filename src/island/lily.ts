import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'

/**
 * A lily built petal by petal. Each petal follows a curve that opens outward and curls back at
 * the tip. Bud and bloom share the same points, so one can grow into the other.
 */
const STEPS = 7
const heart = new Color('#C7C65A'), yellow = new Color('#FFD233'), pale = new Color('#FFF0A0'), green = new Color('#86A873'), rust = new Color('#9A5B3C')

function build(open: number, stem: boolean) {
  const pos: number[] = [], col: number[] = []
  const c = new Color()
  const tri = (a: Vector3, b: Vector3, d: Vector3, ca: Color, cb: Color, cd: Color) => {
    for (const [p, k] of [[a, ca], [b, cb], [d, cd], [a, ca], [d, cd], [b, cb]] as const) { pos.push(p.x, p.y, p.z); col.push(k.r, k.g, k.b) }
  }
  const up = new Vector3(0, 1, 0)
  for (let i = 0; i < 6; i++) {
    const inner = i % 2, a = (i * Math.PI) / 3
    const rows: Vector3[][] = [], tint: Color[][] = []
    let r = 0.035, y = 0.62
    for (let k = 0; k <= STEPS; k++) {
      const t = k / STEPS
      // Angle away from straight up: a trumpet at first, then curling over.
      const lean = open ? 0.3 + t * t * (inner ? 1.75 : 2.35) : 0.4 - t * 0.7
      if (k) { const l = (open ? 0.6 : 0.36) / STEPS; r += Math.sin(lean) * l; y += Math.cos(lean) * l }
      const w = (inner ? 0.15 : 0.115) * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)) ** 0.8 * (open ? 1 : 0.6)
      const mid = new Vector3(Math.max(r, 0.005), y, 0), side = new Vector3(0, 0, w)
      const lift = new Vector3(-Math.cos(lean), Math.sin(lean), 0).multiplyScalar(w * 0.28)
      rows.push([mid.clone().sub(side).add(lift), mid, mid.clone().add(side).add(lift)].map((p) => p.applyAxisAngle(up, a)))
      const edge = c.copy(yellow).lerp(pale, 0.35 + t * 0.4).clone()
      const centre = heart.clone().lerp(yellow, Math.min(1, t * 2.6))
      tint.push([edge, centre, edge])
    }
    for (let k = 0; k < STEPS; k++) for (let j = 0; j < 2; j++) {
      tri(rows[k][j], rows[k + 1][j], rows[k + 1][j + 1], tint[k][j], tint[k + 1][j], tint[k + 1][j + 1])
      tri(rows[k][j], rows[k + 1][j + 1], rows[k][j + 1], tint[k][j], tint[k + 1][j + 1], tint[k][j + 1])
    }
    // Stamen
    const reach = open ? 0.17 : 0.02, high = open ? 0.36 : 0.2
    const foot = new Vector3(0.012, 0.64, 0).applyAxisAngle(up, a + 0.5), tip = new Vector3(reach, 0.64 + high, 0).applyAxisAngle(up, a + 0.5)
    const s = new Vector3(0, 0, 0.009).applyAxisAngle(up, a + 0.5), n = new Vector3(0, 0, 0.032).applyAxisAngle(up, a + 0.5)
    tri(foot.clone().sub(s), foot.clone().add(s), tip, green, green, green)
    tri(tip.clone().sub(n), tip.clone().add(n), tip.clone().add(new Vector3(0, 0.035, 0)), rust, rust, rust)
  }
  if (stem) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, q = (j: number, y: number) => new Vector3(Math.cos(a + j) * 0.026, y, Math.sin(a + j) * 0.026)
      tri(q(0, 0), q(0, 0.64), q(1.57, 0.64), green, green, green); tri(q(0, 0), q(1.57, 0.64), q(1.57, 0), green, green, green)
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4, y = 0.08 + i * 0.085, l = 0.3 - i * 0.025, d = new Vector3(Math.cos(a), 0, Math.sin(a)), s = new Vector3(-d.z, 0, d.x).multiplyScalar(0.045)
      const o = new Vector3(0, y, 0), m = o.clone().addScaledVector(d, l * 0.55).add(new Vector3(0, 0.12, 0)), e = o.clone().addScaledVector(d, l).add(new Vector3(0, 0.08, 0))
      tri(o, m.clone().sub(s), m.clone().add(s), green, green, green); tri(m.clone().sub(s), e, m.clone().add(s), green, green, green)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(col, 3))
  // Lit mostly from above, which keeps thin petals bright on both sides.
  g.setAttribute('normal', new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 0.9 : 0.25)), 3))
  return g
}

/** Morphs from bud (0) to bloom (1). */
export const lilyHead = (() => {
  const g = build(0, true)
  g.morphAttributes.position = [build(1, true).attributes.position as Float32BufferAttribute]
  return g
})()
export const lilyBloom = build(1, true)
/** The flower alone, without a stem. */
export const lilyFlower = build(1, false)
