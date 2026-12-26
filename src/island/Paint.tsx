import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BufferGeometry, Color, DepthTexture, Float32BufferAttribute, HalfFloatType, Matrix4, Mesh, OrthographicCamera, Scene,
  ShaderMaterial, Vector2, Vector3, WebGLRenderTarget,
} from 'three'
import { live } from './live.ts'

/**
 * Turns the 3D picture into a painting. Each pixel takes the colour of its calmest neighbouring
 * patch (a Kuwahara filter), which leaves brush-like dabs. Where the paint has not spread yet,
 * the island shows as ink lines on paper.
 */
const fragmentShader = /* glsl */ `
  uniform sampler2D tColor, tDepth;
  uniform mat4 unproject;
  uniform vec3 eye, sky, high, paper, ink;
  uniform vec2 texel;
  uniform float wash, brush, side, night, veil, time;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float luma(vec3 c) { return sqrt(dot(max(c, 0.), vec3(.3, .59, .11))); }
  vec3 tap(vec2 o) { return texture2D(tColor, vUv + o * texel).rgb; }

  vec3 paint() {
    if (brush < .5) return tap(vec2(0));
    // The brush leans with the noise, so dabs do not line up in a grid.
    float a = noise(vUv / texel * .006) * 3.1;
    mat2 turn = mat2(cos(a), -sin(a), sin(a), cos(a));
    vec3 best = vec3(0); float least = 1e9;
    for (int q = 0; q < 4; q++) {
      vec2 dir = vec2(q == 0 || q == 3 ? 1. : -1., q < 2 ? 1. : -1.);
      vec3 sum = vec3(0), sq = vec3(0);
      for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
        vec3 c = tap(turn * (vec2(i, j) * dir) * vec2(1.05, .7));
        sum += c; sq += c * c;
      }
      sum /= 16.; sq = abs(sq / 16. - sum * sum);
      float v = sq.r + sq.g + sq.b;
      if (v < least) { least = v; best = sum; }
    }
    return best;
  }

  float fbm(vec2 p) { float a = 0., w = .5; for (int i = 0; i < 5; i++) { a += w * noise(p); p = p * 2.03 + 7.; w *= .5; } return a; }
  vec3 air(vec3 dir) {
    float up = dir.y;
    vec3 c = mix(sky, high, smoothstep(-.12, .3, up) * .95);
    // Below the book the sky deepens again, so the pages stand out.
    c = mix(c, high, smoothstep(-.15, -.75, up) * .8);
    // Painted cumulus: flat underneath, piled up on top.
    vec2 p = vec2(atan(dir.x, -dir.z) * 3.4 + time * .006, up * 9.);
    float n = fbm(p * 1.15 + 3.) + (fbm(p * 4.) - .5) * .16;
    float body = smoothstep(.53, .59, n - abs(up - .1) * .75);
    float lit = smoothstep(-.06, .12, n - fbm((p + vec2(-.18, .3)) * 1.15 + 3.));
    c = mix(c, mix(mix(sky, high, .25), vec3(1.), .55 + lit * .45), body * (1. - night * .82));
    if (night > .02) {
      vec2 g = vec2(atan(dir.x, -dir.z) * 16., up * 18.), cell = floor(g);
      vec2 q = fract(g) - .5 - (vec2(hash(cell), hash(cell + 9.)) - .5) * .7;
      float a = atan(q.y, q.x), star = smoothstep(.11, .07, length(q) * (1. + .42 * cos(a * 5. + hash(cell) * 6.)));
      c = mix(c, vec3(1., .93, .6), star * step(.62, hash(cell + 3.)) * night);
    }
    return c;
  }

  void main() {
    float depth = texture2D(tDepth, vUv).r;
    vec4 w = unproject * vec4(vec3(vUv, depth) * 2. - 1., 1.);
    vec3 world = w.xyz / w.w;
    vec3 c = paint();

    bool onPage = depth < 1. && abs(world.x) < 14.6 && abs(world.z) < 10.5 && world.y > -.3
      && (world.y < .75 || length(world.xz / vec2(13.2, 9.)) < 1.);
    if (onPage) {
      float d = distance(world.xz, vec2(-7., 1.)) + (noise(world.xz * .9) - .5) * 3.2 + (noise(world.xz * 3.5) - .5) * .9;
      float dry = smoothstep(wash - .5, wash + .1, d);
      if (dry > 0.) {
        float gx = 0., gy = 0.;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          float l = luma(tap(vec2(i, j) * 1.3));
          gx += l * float(i) * (j == 0 ? 2. : 1.); gy += l * float(j) * (i == 0 ? 2. : 1.);
        }
        float line = smoothstep(.09, .42, length(vec2(gx, gy)));
        // Pencil hatching in the darker parts.
        float dark = 1. - smoothstep(.22, .6, luma(c));
        float hatch = smoothstep(.62, .9, sin((vUv.x / texel.x + vUv.y / texel.y) * .55 + noise(world.xz * 2.) * 2.) * .5 + .5) * dark;
        vec3 drawing = mix(paper * (.97 + noise(world.xz * 6.) * .04), ink, clamp(line * .8 + hatch * .3, 0., .86));
        c = mix(c, drawing, dry);
      }
      // Pigment gathers at the wet edge.
      float rim = smoothstep(wash - 1.3, wash - .45, d) * (1. - dry);
      c *= 1. - rim * .28;
    }

    if (depth >= 1.) c = air(normalize(world - eye));
    else c = mix(c, mix(sky, high, .3), smoothstep(24., 80., distance(world, eye)) * (onPage ? .25 : .8));

    // Mist gathers behind the text, on whichever side it sits.
    float reach = mix(vUv.x, 1. - vUv.x, side);
    float mist = smoothstep(.56, .3, reach + (noise(vUv * vec2(3., 5.) + time * .02) - .5) * .12) * veil;
    c = mix(c, sky, mist);

    // Coloured-pencil grain: short slanted strokes on toothy paper
    vec2 px = vUv / texel;
    float strokes = noise(vec2(px.x * .9 + px.y * .55, px.y * .16 - px.x * .1));
    float tooth = noise(px * .8);
    c *= .965 + .045 * strokes + .03 * tooth;
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`

export function Paint() {
  const gl = useThree((s) => s.gl), size = useThree((s) => s.size), dpr = useThree((s) => s.viewport.dpr)
  const setDpr = useThree((s) => s.setDpr)
  const slow = useRef({ time: 0, frames: 0, step: 0 })
  const kit = useMemo(() => {
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4, depthTexture: new DepthTexture(1, 1) })
    const material = new ShaderMaterial({
      fragmentShader,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      depthTest: false, depthWrite: false,
      uniforms: {
        tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, unproject: { value: new Matrix4() },
        eye: { value: new Vector3() }, sky: { value: live.sky }, paper: { value: new Color('#FFFAEA') }, ink: { value: new Color('#4A62A8') },
        texel: { value: new Vector2() }, wash: { value: 0 }, high: { value: live.high }, side: { value: 0 }, night: { value: 0 }, veil: { value: 0 }, time: { value: 0 }, brush: { value: 1 },
      },
    })
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    g.setAttribute('uv', new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))
    const quad = new Mesh(g, material)
    quad.frustumCulled = false
    const scene = new Scene()
    scene.add(quad)
    return { target, material, scene, camera: new OrthographicCamera(), g }
  }, [])
  useEffect(() => {
    kit.target.setSize(Math.round(size.width * dpr), Math.round(size.height * dpr))
    // Dab size follows screen size, not pixel density.
    kit.material.uniforms.texel.value.set(1 / size.width, 1 / size.height).multiplyScalar(0.92)
  }, [kit, size, dpr])
  useEffect(() => () => { kit.target.dispose(); kit.material.dispose(); kit.g.dispose() }, [kit])

  // A priority above 0 means this draws the frame instead of the default renderer.
  useFrame(({ scene, camera, size }, dt) => {
    const u = kit.material.uniforms
    u.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    u.eye.value.copy(camera.position)
    u.wash.value = live.wash
    u.side.value = live.side; u.night.value = live.night; u.time.value = live.time
    // On narrow windows the text covers more of the picture.
    u.veil.value = size.width < 1100 ? 0.96 : 0.9
    gl.setRenderTarget(kit.target)
    // Edge pixels blend with this, so outlines against the sky stay clean.
    gl.setClearColor(live.sky, 1)
    gl.render(scene, camera)
    gl.setRenderTarget(null)
    gl.render(kit.scene, kit.camera)

    // Slower computers get a coarser picture first, then no brush effect.
    const s = slow.current
    if (dt < 0.25) { s.time += dt; s.frames++ }
    if (s.frames === 90) {
      if (s.time / 90 > 0.026 && s.step < 2) {
        if (s.step++ === 0) setDpr(1)
        else u.brush.value = 0
      }
      s.time = s.frames = 0
    }
  }, 1)
  return null
}
