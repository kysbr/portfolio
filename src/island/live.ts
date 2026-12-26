import { Color, MathUtils } from 'three'
import { scenes } from './scenes.ts'

/** What the scene looks like right now. The Director updates it each frame; everything else reads it. */
export const live = {
  time: 0,
  /** Eased scene position: 0 is the intro, the last number is the contact scene. */
  e: 0,
  scroll: 0,
  /** 0 is a flat drawing on the page, 1 is the full landscape. */
  lift: 0.3,
  /** How far the paint has spread over the drawing, in island units. */
  wash: 0,
  rain: 0,
  night: 0,
  /** 0 when text is on the left, 1 when it is on the right. */
  side: 0,
  sky: new Color(scenes[0].sky),
  high: new Color(scenes[0].high),
  sun: new Color(scenes[0].sun),
  sunPower: 1.7,
  fill: 2.2,
}

const last = scenes.length - 1
const air = scenes.map((s) => ({ ...s, sky: new Color(s.sky), high: new Color(s.high), sun: new Color(s.sun) }))

/** Rests at each scene before moving on. The first rests longer, while the drawing comes to life. */
export const ease = (progress: number) => {
  const i = Math.min(Math.floor(progress), last - 1)
  return i + MathUtils.smoothstep(progress - i, i ? 0.22 : 0.42, 0.95)
}
export const between = (e: number): [i: number, t: number] => {
  const i = Math.max(0, Math.min(Math.floor(e), last - 1))
  return [i, e - i]
}

const goal = new Color()
/** `place` holds the light of one scene while a story is open. */
export function direct(progress: number, place: number | undefined, still: boolean, dt: number) {
  const k = still ? 1 : 1 - Math.exp(-5 * dt)
  const to = (from: number, target: number) => from + (target - from) * k
  if (!still) live.time += dt
  live.scroll = to(live.scroll, progress)
  live.e = ease(live.scroll)
  const [i, t] = between(place ?? live.e)
  const a = air[i], b = air[i + 1]
  live.sky.lerp(goal.lerpColors(a.sky, b.sky, t), k)
  live.high.lerp(goal.lerpColors(a.high, b.high, t), k)
  live.sun.lerp(goal.lerpColors(a.sun, b.sun, t), k)
  live.sunPower = to(live.sunPower, MathUtils.lerp(a.sunPower, b.sunPower, t))
  live.fill = to(live.fill, MathUtils.lerp(a.fill, b.fill, t))
  live.rain = to(live.rain, still ? 0 : MathUtils.lerp(a.rain ?? 0, b.rain ?? 0, t))
  live.night = to(live.night, MathUtils.lerp(+!!a.night, +!!b.night, t))
  live.side = to(live.side, place === undefined ? MathUtils.lerp(+(a.text === 'right'), +(b.text === 'right'), t) : 0)
  const whole = still || place !== undefined
  live.lift = to(live.lift, whole ? 1 : 0.3 + 0.7 * MathUtils.smoothstep(live.scroll, 0.03, 0.46))
  live.wash = to(live.wash, whole ? 34 : 12 + 22 * MathUtils.smoothstep(live.scroll, 0, 0.42))
}
