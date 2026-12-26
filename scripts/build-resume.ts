// Fills resume/template.tex from src/content.ts. LaTeX then compiles the result.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { settings } from '../src/content.ts'
import { resumeBody } from './latex.ts'

const root = new URL('../resume/', import.meta.url)
const template = readFileSync(new URL('template.tex', root), 'utf8')
const file = settings.resumeFile.replace('.pdf', '.tex')
mkdirSync(new URL('build/', root), { recursive: true })
// A function, so "$" in the text is not read as a replacement pattern.
writeFileSync(new URL(`build/${file}`, root), template.replace('%%BODY%%', () => resumeBody()))
console.log(`Wrote resume/build/${file}`)
