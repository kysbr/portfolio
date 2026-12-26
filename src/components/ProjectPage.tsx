import { useRef } from 'react'
import { areas, projects, settings, tools, type Picture, type Project } from '../content.ts'
import { ProjectIcon } from './icons.tsx'
import { ComingSoon, Paragraphs, Tags, areaClass, dateRange, visible } from './bits.tsx'

const beats = [
  ['terrain', 'The terrain'],
  ['route', 'The route'],
  ['find', 'The find'],
  ['forward', 'What I carried forward'],
] as const

export function ProjectPage({ project: p, panel = false }: { project: Project; panel?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  const live = p.status === 'Live'
  const toolNames = tools.filter((t) => p.tools.includes(t.id)).map((t) => t.name)
  // In the map's side panel the page already has an h1.
  const Title = panel ? 'h2' : 'h1'
  const Beat = panel ? 'h3' : 'h2'
  return (
    <article className={`page story ${areaClass(p.area)}`}>
      {!panel && <p className="crumb"><a href={`#/${p.area}`}>{areas[p.area].name}</a></p>}
      <header>
        <span className="story-icon"><ProjectIcon id={p.id} size={56} /></span>
        <div>
          <Title className="story-title">{p.title}</Title>
          <p className="meta">{[p.role, p.org, dateRange(p)].filter(Boolean).join(', ')}</p>
          <Tags project={p} />
          <ComingSoon project={p} />
        </div>
      </header>
      <p className="actions">
        {live && p.url && <a className="button" href={p.url}>Visit site</a>}
        {!live && <button className="button" type="button" onClick={() => dialog.current?.showModal()}>See how it works</button>}
        {p.links?.map((l) => <a key={l.href} className="button quiet" href={l.href}>{l.label}</a>)}
      </p>

      {p.facts && (
        <dl className="facts">
          {p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
        </dl>
      )}

      {beats.map(([key, title]) => visible(p.story[key]) && (
        <section key={key} className="beat">
          <Beat>{title}</Beat>
          <div>
            <Paragraphs items={p.story[key]} />
            {key === 'route' && live && p.steps && <Steps project={p} />}
            {key === 'find' && p.table && (
              <div className="table-wrap" tabIndex={0} role="region" aria-label={p.table.caption}>
                <table>
                  <caption>{p.table.caption}</caption>
                  <thead><tr>{p.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>{p.table.rows.map(([h, ...cells]) => <tr key={h}><th scope="row">{h}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      ))}

      {live && p.images.length > 0 && <Pictures images={p.images} />}
      {toolNames.length > 0 && <p className="used">Made with {toolNames.join(', ')}.</p>}
      <p className="next">Next story: <a href={`#/${panel ? 'story' : 'work'}/${next.id}`}>{next.title}</a></p>

      {!live && (
        <dialog ref={dialog} aria-labelledby="how-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
          <div className="dialog-body">
            <form method="dialog"><button className="button quiet small">Close</button></form>
            <h2 id="how-title">How {p.name} works</h2>
            {p.steps && <Steps project={p} />}
            <Pictures images={p.images} />
            {!p.images.length && settings.showPlaceholders && <p><mark className="todo">[ADD: screenshots or a short recording]</mark></p>}
          </div>
        </dialog>
      )}
    </article>
  )
}

function Steps({ project: p }: { project: Project }) {
  return <ol className="steps">{p.steps!.map((s) => <li key={s.title}><strong>{s.title}</strong><span>{s.text}</span></li>)}</ol>
}

function Pictures({ images }: { images: Picture[] }) {
  return images.map((i) => (
    <figure key={i.src} className="picture">
      <img src={i.src} alt={i.alt} width={i.width} height={i.height} loading="lazy" />
      <figcaption>{i.caption}</figcaption>
    </figure>
  ))
}
