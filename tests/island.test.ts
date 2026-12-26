import assert from 'node:assert/strict'
import { test } from 'node:test'
import { projects, type Area } from '../src/content.ts'
import { height, lilySpot, stopSpots, talkSpots, trailAt } from '../src/island/land.ts'
import { scenes } from '../src/island/scenes.ts'

test('stops and lilies stand on dry land, each in its own place', () => {
  const count: Partial<Record<Area, number>> = {}
  const lilies = projects.map((p) => {
    const n = count[p.area] ?? 0
    count[p.area] = n + 1
    return [p.id, lilySpot(p.area, n)] as const
  })
  const all = [...lilies, ...Object.entries(stopSpots), ...talkSpots.map((s, i) => [`talk ${i}`, s] as const)]
  for (const [name, [x, z]] of all) assert.ok(height(x, z) > 0.1, `${name} is in the water (${height(x, z).toFixed(2)})`)
  assert.equal(new Set(lilies.map(([, s]) => s.join())).size, projects.length)
})

test('the trail visits every scene in scroll order', () => {
  assert.equal(new Set(scenes.map((s) => s.id)).size, scenes.length)
  for (let i = 1; i < trailAt.length; i++) assert.ok(trailAt[i] > trailAt[i - 1], `${scenes[i].id} comes before ${scenes[i - 1].id}`)
})
