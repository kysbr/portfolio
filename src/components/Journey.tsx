import { useEffect, useRef, useState, type ReactNode } from 'react'
import { areas, awards, communication, education, otherWork, person, projects, settings, skillWords, tools, type Area, type Project } from '../content.ts'
import { scenes, type SceneId } from '../island/scenes.ts'
import { ComingSoon, Text, areaClass, dateRange, month } from './bits.tsx'
import { AreaIcon, Certificate, Envelope, GithubLogo, GraduationCap, LinkedinLogo, Medal, ProjectIcon, SkillIcon, Tent } from './icons.tsx'

const areaIds = Object.keys(areas) as Area[]
const flagshipOf = (a: Area) => projects.find((p) => p.area === a && p.flagship)!

/** The words set in the decorative font. Each must appear in the project's title. */
const accents: Record<string, string> = { 'bank-records': 'on the map', trendseeker: 'news first', opensff: 'steady signal' }

function Title({ children, accent }: { children: string; accent?: string }) {
  const i = accent ? children.indexOf(accent) : -1
  if (i < 0) return <>{children}</>
  return <>{children.slice(0, i)}<em className="script">{accent}</em>{children.slice(i + accent!.length)}</>
}

/** Text appears as its scene arrives. `seen` also starts the numbers counting. */
function Scene({ id, children, className = '' }: { id: SceneId; children: (seen: boolean) => ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSeen(true) }, { threshold: 0.25 })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  const scene = scenes.find((s) => s.id === id)!
  return (
    <section className={`scene text-${scene.text}${scene.night ? ' night' : ''} ${className}`} id={`scene-${id}`} tabIndex={-1} style={{ '--sky': scene.sky } as React.CSSProperties}>
      <div className={`scene-text${seen ? ' seen' : ''}`} ref={ref}>{children(seen)}</div>
    </section>
  )
}

/** Counts up to the first number in the value, such as "2,000+" or "6.9%". */
function Count({ value, run }: { value: string; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const found = value.match(/[\d,.]*\d/)
    if (!run || !found || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const goal = Number(found[0].replaceAll(',', '')), digits = found[0].split('.')[1]?.length ?? 0
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1300)), v = goal * (1 - (1 - t) ** 3)
      ref.current!.textContent = t === 1 ? value : value.replace(found[0], v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, run])
  return <><span className="visually-hidden">{value}</span><span aria-hidden="true" ref={ref}>{value}</span></>
}

function Facts({ facts, run }: { facts?: Project['facts']; run: boolean }) {
  if (!facts) return null
  return <dl className="facts">{facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd><Count value={f.value} run={run} /></dd></div>)}</dl>
}

function Eyebrow({ area }: { area: Area }) {
  return <p className="eyebrow"><AreaIcon area={area} /><strong>{areas[area].name}</strong><span>{areas[area].place}</span></p>
}

function FlagshipScene({ area }: { area: Area }) {
  const p = flagshipOf(area)
  return (
    <Scene id={area} className={areaClass(area)}>
      {(seen) => (
        <>
          <Eyebrow area={area} />
          <h2><Title accent={accents[p.id]}>{p.title}</Title></h2>
          <p className="lead">{p.summary}</p>
          <p className="meta">{[p.role, dateRange(p)].filter(Boolean).join(', ')}</p>
          <ComingSoon project={p} />
          <Facts facts={p.facts} run={seen} />
          {!p.facts && p.steps && <ol className="mini-steps">{p.steps.map((s) => <li key={s.title}>{s.title}</li>)}</ol>}
          <p className="actions"><a className="button" href={`#/story/${p.id}`} data-story={p.id}>Read the story</a></p>
        </>
      )}
    </Scene>
  )
}

function MoreScene({ area, id, onPoint }: { area: Area; id: SceneId; onPoint: (id?: string) => void }) {
  return (
    <Scene id={id} className={areaClass(area)}>
      {() => (
        <>
          <h2>More from <em className="script">{areas[area].place.replace('The ', 'the ')}</em></h2>
          <ul className="rows">
            {projects.filter((p) => p.area === area && !p.flagship).map((p) => (
              <li key={p.id} onPointerEnter={() => onPoint(p.id)} onPointerLeave={() => onPoint()}>
                <ProjectIcon id={p.id} size={32} />
                <div>
                  <a href={`#/story/${p.id}`} data-story={p.id} onFocus={() => onPoint(p.id)} onBlur={() => onPoint()}>{p.title}</a>
                  <p>{p.summary}</p>
                  <ComingSoon project={p} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Scene>
  )
}

function Skills() {
  const [picked, setPicked] = useState<string>()
  const tool = tools.find((t) => t.id === picked)
  const used = projects.filter((p) => picked && p.tools.includes(picked))
  const note = tool?.note && (settings.showPlaceholders || !tool.note.includes('[ADD')) ? tool.note : undefined
  return (
    <Scene id="skills">
      {() => (
        <>
          <p className="eyebrow"><Tent size={26} weight="duotone" aria-hidden="true" /><strong>Skills</strong><span>Basecamp</span></p>
          <h2>What’s in my <em className="script">satchel</em></h2>
          <div className="kit">
            {areaIds.map((a) => (
              <div key={a} className={areaClass(a)}>
                <h3>{areas[a].name}</h3>
                <ul>
                  {tools.filter((t) => t.area === a).map((t) => (
                    <li key={t.id}>
                      <button type="button" aria-pressed={picked === t.id} aria-controls="tool-proof" onClick={() => setPicked(picked === t.id ? undefined : t.id)}>
                        {t.logo && <img src={`logos/${t.logo}`} alt="" width="26" height="26" />}{t.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <p>{skillWords[a].join(', ')}</p>
              </div>
            ))}
          </div>
          <div id="tool-proof" className="proof" role="status">
            {!tool && <p>Pick a tool to see where I used it.</p>}
            {tool && <p><strong>{tool.name}</strong>{note ? <>: <Text>{note}</Text></> : used.length ? ': ' : ': I’m still choosing a project to show for this one.'}
              {used.map((p, i) => <span key={p.id}>{i > 0 && ', '}{note && !i && ' '}<a href={`#/story/${p.id}`}>{p.name}</a></span>)}</p>}
          </div>
        </>
      )}
    </Scene>
  )
}

function Talks() {
  return (
    <Scene id="talks">
      {() => (
        <>
          <p className="eyebrow"><SkillIcon name="Public speaking" /><strong>Communication</strong><span>The campfire stage</span></p>
          <h2><Title accent="many rooms">{communication.title}</Title></h2>
          <p className="lead">{communication.intro}</p>
          <ul className="rows">
            {communication.signs.filter((s) => settings.showPlaceholders || !s.proof.includes('[ADD')).map((s) => (
              <li key={s.skill}>
                <SkillIcon name={s.skill} size={30} />
                <div>
                  <h3>{s.skill}</h3>
                  <p><Text>{s.proof}</Text>{s.project && <> <a href={`#/story/${s.project}`}>Read the story</a></>}</p>
                  {s.skill === 'Public speaking' && communication.talks.map((t) => (settings.showPlaceholders || !t.detail.includes('[ADD')) && <p key={t.title}>{t.title}: <Text>{t.detail}</Text></p>)}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Scene>
  )
}

function Learning() {
  return (
    <Scene id="learning">
      {() => (
        <>
          <p className="eyebrow"><GraduationCap size={26} weight="duotone" aria-hidden="true" /><strong>Learning</strong><span>{education.school}</span></p>
          <h2>{education.name}, <em className="script">cum laude</em></h2>
          <p className="lead">DOST-SEI merit scholar, {education.start.slice(0, 4)} to {education.end.slice(0, 4)}.</p>
          <ul className="rows">
            {awards.map((a) => (
              <li key={a.title}>
                {a.title.startsWith('Champion') ? <Medal size={30} weight="duotone" aria-hidden="true" /> : <Certificate size={30} weight="duotone" aria-hidden="true" />}
                <div><h3>{a.title}</h3><p>{[a.by, a.date && month(a.date)].filter(Boolean).join(', ')}</p></div>
              </li>
            ))}
            {otherWork.map((w) => (
              <li key={w.name}><SkillIcon name="Hosting" size={30} /><div><h3>{w.role}, {w.name}</h3><p>{dateRange(w)}</p></div></li>
            ))}
          </ul>
        </>
      )}
    </Scene>
  )
}

function Contact() {
  return (
    <Scene id="contact">
      {() => (
        <>
          <h2>Let’s make something <em className="script">together</em></h2>
          <p className="lead">{person.lookingFor}</p>
          <p><Text>{person.availability}</Text></p>
          <p className="mail"><a href={`mailto:${person.email}`}><Envelope size={26} weight="duotone" aria-hidden="true" />{person.email}</a></p>
          <p className="actions">
            <a className="button" href={`./${settings.resumeFile}`} download>Download my resume</a>
            <a className="button quiet" href={person.linkedin}><LinkedinLogo size={20} weight="duotone" aria-hidden="true" />LinkedIn</a>
            <a className="button quiet" href={person.github}><GithubLogo size={20} weight="duotone" aria-hidden="true" />GitHub</a>
          </p>
          <p className="small-print">© 2026 {person.name}. Logos belong to their owners. <a href="#/">Back to the top</a></p>
        </>
      )}
    </Scene>
  )
}

/** Every scene's text, in scroll order. The 3D page and the phone page share it. */
export function Journey({ onPoint, picture }: { onPoint: (id?: string) => void; picture?: ReactNode }) {
  return (
    <div className="journey">
      <Scene id="intro">
        {() => (
          <>
            <h1><span>{person.name}</span> <em className="script">Portfolio</em></h1>
            <p className="headline">{person.headline}</p>
            <p className="lead">{person.intro}</p>
            <p className="actions">
              <a className="button" href="#/data">Start the walk</a>
              <a className="button quiet" href="#/projects">See all projects</a>
            </p>
            <p className="mandarin"><a href={`#/story/${person.mandarin.project}`}>{person.mandarin.text} <span lang="zh-Hans">{person.mandarin.hanzi}</span></a></p>
            {picture}
          </>
        )}
      </Scene>
      {areaIds.map((a) => [<FlagshipScene key={a} area={a} />, <MoreScene key={`${a}-more`} area={a} id={`${a}-more`} onPoint={onPoint} />])}
      <Skills />
      <Talks />
      <Learning />
      <Contact />
    </div>
  )
}
