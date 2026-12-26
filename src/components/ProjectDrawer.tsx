import { useEffect, useRef, useState } from 'react'
import { areas, projects, type Area } from '../content.ts'
import { ComingSoon, areaClass, dateRange } from './bits.tsx'
import { AreaIcon, House, ProjectIcon } from './icons.tsx'

/** Every project, on a sheet that covers three quarters of the screen from the left. */
export function ProjectDrawer({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [only, setOnly] = useState<Area>()
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal() }, [])
  const shown = projects.filter((p) => !only || p.area === only)
  return (
    <dialog ref={ref} className="drawer" aria-labelledby="drawer-title" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="drawer-body">
        <header>
          <h2 id="drawer-title"><House size={40} weight="duotone" aria-hidden="true" />All my <em className="script">projects</em></h2>
          <button className="button quiet small" type="button" onClick={onClose}>Close</button>
        </header>
        <div className="filters" role="group" aria-label="Show projects by area">
          <button type="button" aria-pressed={!only} onClick={() => setOnly(undefined)}>Everything</button>
          {(Object.keys(areas) as Area[]).map((a) => <button key={a} type="button" className={areaClass(a)} aria-pressed={only === a} onClick={() => setOnly(a)}><AreaIcon area={a} size={20} />{areas[a].name}</button>)}
        </div>
        <ul className="tiles">
          {shown.map((p) => (
            <li key={p.id} className={`${areaClass(p.area)}${p.flagship ? ' big' : ''}`}>
              <ProjectIcon id={p.id} size={p.flagship ? 52 : 40} />
              <h3><a href={`#/story/${p.id}`}>{p.title}</a></h3>
              <p>{p.summary}</p>
              <p className="meta">{[p.role, dateRange(p)].filter(Boolean).join(', ')}</p>
              <ComingSoon project={p} />
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  )
}
