import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { projects, tools } from '../src/content.ts'
import { dates, resumeBody, tex } from '../scripts/latex.ts'

test('escapes every LaTeX special character', () => {
  assert.equal(tex('50% & #1 _x_ $5 {a} ~ ^ \\'), '50\\% \\& \\#1 \\_x\\_ \\$5 \\{a\\} \\textasciitilde{} \\textasciicircum{} \\textbackslash{}')
  assert.equal(tex('by **75%**'), 'by \\textbf{75\\%}')
})

test('refuses characters the resume font cannot show', () => {
  assert.throws(() => tex('你好'), /can't be typeset/)
})

test('formats dates', () => {
  assert.equal(dates({ start: '2026-03' }), 'March 2026 – Present')
  assert.equal(dates({ start: '2024-09', end: '2024-09' }), 'September 2024')
})

test('the resume leaves out placeholders and phone numbers', () => {
  const body = resumeBody()
  assert.ok(!body.includes('[ADD'))
  assert.ok(!/\+63|\b09\d{2}/.test(body))
})

test('unlaunched projects are marked and carry no link', () => {
  for (const p of projects.filter((p) => p.status !== 'Live')) {
    assert.equal(p.url, undefined, `${p.name} has a link but is not Live`)
    assert.ok(resumeBody().includes(`\\entry{${tex(p.name)}}{In development}`), p.name)
  }
})

test('ids are unique, tools exist and image files are present', () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length)
  for (const p of projects) {
    for (const t of p.tools) assert.ok(tools.some((x) => x.id === t), `${p.id}: unknown tool ${t}`)
    for (const i of p.images) assert.ok(existsSync(`public/${i.src}`), i.src)
  }
})
