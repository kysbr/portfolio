import { useCallback, useEffect, useRef, useState } from 'react'
import { person, projects, settings } from './content.ts'
import { IslandMap } from './components/IslandMap.tsx'
import { Journey } from './components/Journey.tsx'
import { ProjectDrawer } from './components/ProjectDrawer.tsx'
import { ProjectPage } from './components/ProjectPage.tsx'
import { Island, StoryPanel } from './island/Island.tsx'
import { sceneIndex, scenes } from './island/scenes.ts'
import { use3d } from './island/use3d.ts'
import { useOpened, useVisit } from './useSite.ts'

const menu = [['data', 'Data'], ['automation', 'Automation'], ['strategy', 'Design and strategy'], ['skills', 'Skills'], ['contact', 'Contact']] as const

/**
 * Routes: #/<scene> scrolls to a scene, #/projects opens the project list, #/story/<id> opens a
 * story beside the map (or as a page without 3D), and #/work/<id> is always a full page.
 */
export function App() {
  const visit = useVisit()
  const { on3d, giveUp } = use3d()
  const { route } = visit
  const [scene, setScene] = useState(0)
  const [highlight, setHighlight] = useState<string>()
  const named = route.match(/^(story|work)\/(.+)$/)
  const project = projects.find((p) => p.id === named?.[2])
  const panel = on3d && named?.[1] === 'story' && !!project
  const page = !!named && !panel
  const drawer = route === 'projects' || route === 'work'
  const opened = useOpened(project?.id)
  const main = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const before = useRef({ story: '', page: false, drawer: false })

  useEffect(() => {
    document.title = project ? `${project.title} | ${person.name}` : `${person.name} | Portfolio`
    const isFirst = first.current, was = before.current
    first.current = false
    before.current = { story: panel ? project!.id : '', page, drawer }
    if (page) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (!isFirst) main.current?.focus({ preventScroll: true })
      return
    }
    if (panel) {
      // Bring the story's own part of the island into view behind it.
      const here = scenes[Math.min(scenes.length - 1, Math.round(window.scrollY / Math.max(1, track.current!.offsetHeight) * scenes.length))]
      if (!here.id.startsWith(project!.area) && (isFirst || was.page || was.drawer)) document.getElementById(`scene-${project!.area}`)?.scrollIntoView({ behavior: 'instant' })
      return
    }
    if (drawer) return
    if (was.story && route.startsWith('here')) {
      // Closing a story returns to the link that opened it, without moving the page.
      document.querySelector<HTMLElement>(`[data-story="${was.story}"]`)?.focus({ preventScroll: true })
      return
    }
    if (route.startsWith('here')) return
    const target = document.getElementById(`scene-${sceneIndex(route) >= 0 ? route : 'intro'}`)
    if (route || !isFirst) {
      target?.scrollIntoView()
      target?.focus({ preventScroll: true })
    }
  }, [visit, route, page, panel, project, drawer])

  // Leaves the page where it is: closing something should not scroll.
  const close = useCallback(() => { window.location.hash = '#/here' }, [])
  const dark = on3d && !page && scenes[scene].night
  const here = scenes[scene].id
  return (
    <div className={on3d && !page ? 'world' : 'flat'}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <header className={`bar${dark ? ' night' : ''}`}>
        <a className="brand" href="#/">{person.name}</a>
        <nav aria-label="Main">
          {menu.map(([id, name]) => <a key={id} className="wide" href={`#/${id}`} aria-current={on3d && !page && here.replace('-more', '').replace('talks', 'skills') === id ? 'location' : undefined}>{name}</a>)}
          <a href="#/projects">Projects</a>
          <a className="button small" href={`./${settings.resumeFile}`} download>Resume</a>
        </nav>
      </header>
      <main ref={main} id="main" tabIndex={-1}>
        {page ? project ? <ProjectPage key={project.id} project={project} /> : <NotFound /> : (
          <>
            {on3d && <Island track={track} scene={scene} onScene={setScene} story={panel ? project : undefined} opened={opened} highlight={highlight} giveUp={giveUp} />}
            <div ref={track} className={`track${panel ? ' away' : ''}`}>
              <Journey onPoint={setHighlight} picture={on3d ? undefined : <IslandMap />} />
            </div>
            {panel && <StoryPanel key={project!.id} story={project!} onClose={close} />}
          </>
        )}
        {drawer && <ProjectDrawer onClose={close} />}
      </main>
    </div>
  )
}

function NotFound() {
  return (
    <section className="page">
      <h1>This trail doesn’t go anywhere</h1>
      <p>The story may have moved. <a href="#/projects">See all projects</a>.</p>
    </section>
  )
}
