import { useState } from 'react'
import {
  areas, awards, communication, education, otherWork, person, projects, settings, skillWords, tools,
  type Area, type Project,
} from '../content.ts'
import { ComingSoon, Lily, Tags, Text, areaClass, dateRange, month } from './bits.tsx'
import { IslandMap } from './IslandMap.tsx'

const areaIds = Object.keys(areas) as Area[]
const canBloom = (p: Project, opened: string[]) => p.status === 'Live' && opened.includes(p.id)

export function Home({ opened }: { opened: string[] }) {
  return (
    <>
      <section className="hero" id="trailhead" tabIndex={-1}>
        <div className="hero-text">
          <h1>{person.headline}</h1>
          <p className="intro">{person.intro}</p>
          <p className="actions">
            <a className="button" href="#/map">Explore the map</a>
            <a className="button quiet" href="#/work">See the work as a list</a>
          </p>
          <p className="mandarin">
            <a href={`#/work/${person.mandarin.project}`}>{person.mandarin.text} <span lang="zh-Hans">{person.mandarin.hanzi}</span></a>
          </p>
        </div>
        <IslandMap><figcaption>{person.tagline}</figcaption></IslandMap>
      </section>

      <div id="work" tabIndex={-1}>
        <h2 className="visually-hidden">The work</h2>
        {areaIds.map((a) => <AreaSection key={a} area={a} opened={opened} />)}
      </div>
      <Skills />
      <Stage />
      <Timeline />
      <Contact />
    </>
  )
}

function AreaSection({ area, opened }: { area: Area; opened: string[] }) {
  const items = projects.filter((p) => p.area === area)
  const flagship = items.find((p) => p.flagship)!
  return (
    <section className={`region ${areaClass(area)}`} id={area} tabIndex={-1} aria-labelledby={`${area}-title`}>
      <header>
        <h3 id={`${area}-title`}>{areas[area].name}</h3>
        <p className="place">{areas[area].place}</p>
        <p>{areas[area].line}</p>
      </header>
      <div>
        <Flagship project={flagship} opened={opened} />
        <ul className="stories">
          {items.filter((p) => p !== flagship).map((p) => (
            <li key={p.id}>
              <Lily open={canBloom(p, opened)} />
              <div>
                <h4><a href={`#/work/${p.id}`}>{p.title}</a></h4>
                <p className="meta">{[p.role, dateRange(p)].filter(Boolean).join(', ')}</p>
                <p>{p.summary}</p>
                <Tags project={p} />
                <ComingSoon project={p} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Flagship({ project: p, opened }: { project: Project; opened: string[] }) {
  const cover = p.images[0]
  return (
    <article className="flagship">
      <div className="flagship-text">
        <Lily open={canBloom(p, opened)} size={56} />
        <h4><a href={`#/work/${p.id}`}>{p.title}</a></h4>
        <p className="meta">{[p.role, dateRange(p)].filter(Boolean).join(', ')}</p>
        <p>{p.summary}</p>
        <Tags project={p} />
        <ComingSoon project={p} />
      </div>
      {cover ? (
        <img src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} loading="lazy" />
      ) : p.facts && (
        <dl className="facts">
          {p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
        </dl>
      )}
    </article>
  )
}

function Skills() {
  const [picked, setPicked] = useState<string>()
  const tool = tools.find((t) => t.id === picked)
  const used = projects.filter((p) => picked && p.tools.includes(picked))
  const note = tool?.note && (settings.showPlaceholders || !tool.note.includes('[ADD')) ? tool.note : undefined
  return (
    <section className="page skills" id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <h2 id="skills-title">Skills</h2>
      <p>Pick a tool to see where I used it.</p>
      <div className="rack">
        {areaIds.map((a) => (
          <div key={a} className={areaClass(a)}>
            <h3>{areas[a].name}</h3>
            <ul className="logos">
              {tools.filter((t) => t.area === a).map((t) => (
                <li key={t.id}>
                  <button type="button" aria-pressed={picked === t.id} aria-controls="tool-proof" onClick={() => setPicked(picked === t.id ? undefined : t.id)}>
                    {t.logo && <img src={`logos/${t.logo}`} alt="" width="28" height="28" />}
                    {t.name}
                  </button>
                </li>
              ))}
            </ul>
            <p>{skillWords[a].join(', ')}</p>
          </div>
        ))}
      </div>
      <div id="tool-proof" className="proof" role="status">
        {tool && (
          <>
            <p><strong>{tool.name}</strong>{note && <>: <Text>{note}</Text></>}</p>
            {used.length > 0 && <ul>{used.map((p) => <li key={p.id}><a href={`#/work/${p.id}`}>{p.title}</a></li>)}</ul>}
            {!used.length && !note && <p>I’m still choosing a project to show for this one.</p>}
          </>
        )}
      </div>
    </section>
  )
}

function Stage() {
  return (
    <section className="page stage" id="talks" tabIndex={-1} aria-labelledby="talks-title">
      <div>
        <h2 id="talks-title">{communication.title}</h2>
        <p>{communication.intro}</p>
        <ul className="talks">
          {communication.talks.map((t) => (
            <li key={t.title}>
              <Lily open={!t.detail.includes('[ADD')} />
              <div><h3>{t.title}</h3><p className="meta">{t.by}</p><p><Text>{t.detail}</Text></p></div>
            </li>
          ))}
        </ul>
      </div>
      <dl className="signs">
        {communication.signs.filter((s) => settings.showPlaceholders || !s.proof.includes('[ADD')).map((s) => (
          <div key={s.skill}>
            <dt>{s.skill}</dt>
            <dd><Text>{s.proof}</Text>{s.project && <> <a href={`#/work/${s.project}`}>Read the story</a></>}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const toMonths = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5)) - 1
const FROM = toMonths('2022-07')
const TO = toMonths('2026-12') + 1

function Timeline() {
  const rows = [
    { name: education.name, note: education.note, start: education.start, end: education.end as string | undefined, area: '' },
    ...projects.filter((p) => p.start).map((p) => ({ name: p.name, note: p.role, start: p.start!, end: p.end, area: p.area as string, href: `#/work/${p.id}` })),
    ...otherWork.map((w) => ({ name: w.name, note: w.role, start: w.start, end: w.end as string | undefined, area: '' })),
  ].sort((a, b) => a.start.localeCompare(b.start)) as { name: string; note: string; start: string; end?: string; area: string; href?: string }[]
  const pct = (m: number) => ((m - FROM) / (TO - FROM)) * 100
  return (
    <section className="page" id="timeline" tabIndex={-1} aria-labelledby="timeline-title">
      <h2 id="timeline-title">How the work overlapped</h2>
      <div className="timeline">
        <div className="years" aria-hidden="true">
          {[2023, 2024, 2025, 2026].map((y) => <span key={y} style={{ left: `${pct(y * 12)}%` }}>{y}</span>)}
        </div>
        <ol>
          {rows.map((r) => {
            const left = pct(toMonths(r.start))
            const width = pct(r.end ? toMonths(r.end) + 1 : TO) - left
            return (
              <li key={r.name}>
                <div className="row-text">
                  {r.href ? <a href={r.href}>{r.name}</a> : <strong>{r.name}</strong>}
                  <span>{r.note}</span>
                  <span>{dateRange(r)}</span>
                </div>
                <div className="track" aria-hidden="true"><i className={r.area && areaClass(r.area as Area)} style={{ left: `${left}%`, width: `${width}%` }} /></div>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="also">
        <div>
          <h3>Awards and training</h3>
          <ul>{awards.map((a) => <li key={a.title}>{a.title}<span>{[a.by, a.date && month(a.date)].filter(Boolean).join(', ')}</span></li>)}</ul>
        </div>
        <div>
          <h3>Right now</h3>
          <p><a href={`#/work/${person.mandarin.project}`}>{person.mandarin.text} <span lang="zh-Hans">{person.mandarin.hanzi}</span></a></p>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">What I’m looking for</h2>
        <p className="intro">{person.lookingFor}</p>
        <p><Text>{person.availability}</Text></p>
        <p className="actions">
          <a className="button" href={`mailto:${person.email}`}>Email me</a>
          <a className="button quiet" href={`./${settings.resumeFile}`} download>Download my resume</a>
        </p>
        <p className="links">{person.email}<a href={person.linkedin}>LinkedIn</a><a href={person.github}>GitHub</a></p>
      </div>
    </section>
  )
}
