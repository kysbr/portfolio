import type { Area, Project } from '../src/content.ts'
import * as content from '../src/content.ts'

const SPECIAL: Record<string, string> = {
  '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '$': '\\$', '&': '\\&', '%': '\\%',
  '#': '\\#', _: '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}',
  '–': '--', '—': '---', '’': "'", '‘': '`', '“': '``', '”': "''", '…': '\\ldots{}',
}

/** Escape text for LaTeX, turning **bold** and *italic* into LaTeX commands. */
export function tex(text: string): string {
  // The template's font covers Latin letters only. Fail loudly rather than drop characters.
  const odd = text.match(/[^\u0020-\u017F\u01CD-\u01DC–—’‘“”…]/u)
  if (odd) throw new Error(`"${odd[0]}" can't be typeset in the resume. Text: "${text}"`)
  const escaped = text.replace(/[\\{}$&%#_^~–—’‘“”…]/g, (c) => SPECIAL[c])
  return escaped.replace(/\*\*(.+?)\*\*/g, '\\textbf{$1}').replace(/\*(.+?)\*/g, '\\textit{$1}')
}

const texUrl = (url: string) => url.replace(/[%#&~_\\{}]/g, (c) => (c === '~' ? '\\~{}' : `\\${c}`))
export const isPlaceholder = (text: string) => text.includes('[ADD')

const MONTHS = 'January February March April May June July August September October November December'.split(' ')
const month = (ym: string, short = false) => {
  const [y, m] = ym.split('-')
  const name = MONTHS[Number(m) - 1]
  return `${short ? name.slice(0, 3) : name} ${y}`
}

export function dates(item: { start?: string; end?: string }): string {
  if (item.start && item.start === item.end) return month(item.start)
  if (item.start) return `${month(item.start)} – ${item.end ? month(item.end) : 'Present'}`
  return item.end ? month(item.end) : ''
}

const bullets = (items: string[]) =>
  ['\\begin{itemize}', ...items.filter((b) => !isPlaceholder(b)).map((b) => `  \\item ${tex(b)}`), '\\end{itemize}'].join('\n')

const entry = (title: string, when: string, org: string, place: string, items: string[]) =>
  `\\entry{${tex(title)}}{${tex(when)}}{${tex(org)}}{${tex(place)}}\n${bullets(items)}`

const jobs = (entries: string[]) => entries.join('\n\n\\vspace{\\jobgap}\n')

function projectEntry(p: Project): string {
  const when = p.status === 'Live' ? dates(p) : 'In development'
  // A job is headed by its role; a project is headed by its name.
  return p.start && p.org
    ? entry(p.role, when, p.org, p.location ?? '', p.resume)
    : entry(p.name, when, [p.role, p.org].filter(Boolean).join(', '), p.location ?? '', p.resume)
}

export function resumeBody(c: typeof content = content): string {
  const { person, education, projects, areas, otherWork, communication, tools, skillWords, awards } = c
  const out: string[] = []
  const section = (name: string, body: string) => out.push(`\\section{${tex(name)}}\n${body}`)

  out.push(
    `{\\color{accent}\\bfseries\\fontsize{24}{27}\\selectfont ${tex(person.name)}}\\par\\vspace{5pt}\n` +
      `{\\color{muted}\\mailicon\\href{mailto:${texUrl(person.email)}}{${tex(person.email)}}\\hspace{18pt}` +
      `\\profileicon\\href{${texUrl(person.linkedin)}}{${tex(person.linkedin.replace(/^https:\/\/(www\.)?|\/$/g, ''))}}}\\par\\vspace{6pt}\n` +
      tex(person.intro),
  )

  section('Education', entry(education.degree, dates(education), education.school, education.location, education.resume))

  for (const area of Object.keys(areas) as Area[]) {
    const entries = projects.filter((p) => p.area === area && p.resume.some((b) => !isPlaceholder(b))).map(projectEntry)
    if (entries.length) section(areas[area].name, jobs(entries))
  }

  section(
    'Communication',
    bullets(communication.resume) +
      '\n\n\\vspace{\\jobgap}\n' +
      jobs(otherWork.map((w) => entry(w.role, dates(w), w.org, w.location, w.resume))),
  )

  const line = (label: string, items: string[]) => `\\textbf{${tex(label)}:} ${tex(items.join(', '))}\\par\\vspace{2.5pt}`
  section(
    'Skills',
    [
      ...(Object.keys(areas) as Area[]).map((a) => line(areas[a].name, skillWords[a])),
      line('Communication', communication.signs.map((s, i) => (i ? s.skill.toLowerCase() : s.skill))),
      line('Tools', tools.map((t) => t.name)),
    ].join('\n'),
  )

  section(
    'Awards and Training',
    awards
      .map((a) => `\\textbf{${tex(a.title)}}\\hfill{\\color{muted}${a.date ? month(a.date, true) : ''}}\\par\n{\\color{muted}${tex(a.by)}}`)
      .join('\\par\\vspace{4pt}\n'),
  )
  return out.join('\n\n')
}
