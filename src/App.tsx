import { useEffect, useRef } from 'react'
import { projects, settings } from './content.ts'
import { Home } from './components/Home.tsx'
import { ProjectPage } from './components/ProjectPage.tsx'
import { useOpened, useRoute } from './useSite.ts'

export function App() {
  const route = useRoute()
  const id = route.startsWith('work/') ? route.slice(5) : undefined
  const project = projects.find((p) => p.id === id)
  const opened = useOpened(project?.id)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    document.title = project ? `${project.title} | Kyla Ronquillo` : 'Kyla Ronquillo: data, automation, design and strategy'
    const isFirst = first.current
    first.current = false
    if (id) {
      window.scrollTo(0, 0)
      if (!isFirst) main.current?.focus({ preventScroll: true })
      return
    }
    const target = route ? document.getElementById(route) : null
    if (target) {
      target.scrollIntoView()
      // Move keyboard and screen reader users along with the view.
      target.focus({ preventScroll: true })
    } else if (!isFirst) window.scrollTo(0, 0)
  }, [route, id, project])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <header className="bar">
        <a className="brand" href="#/">Kyla Ronquillo</a>
        <nav aria-label="Main">
          <a className="wide" href="#/data">Data</a>
          <a className="wide" href="#/automation">Automation</a>
          <a className="wide" href="#/strategy">Design and strategy</a>
          <a className="wide" href="#/skills">Skills</a>
          <a className="wide" href="#/contact">Contact</a>
          <a href="#/work">Work list</a>
          <a className="button small" href={`./${settings.resumeFile}`} download>Resume</a>
        </nav>
      </header>
      <main ref={main} id="main" tabIndex={-1}>
        {id ? project ? <ProjectPage key={id} project={project} /> : <NotFound /> : <Home opened={opened} />}
      </main>
      <footer>
        <p>Same fox, new terrain.</p>
        <p>Logos belong to their owners.</p>
      </footer>
    </>
  )
}

function NotFound() {
  return (
    <section className="page">
      <h1>This trail doesn’t go anywhere</h1>
      <p>The story may have moved. <a href="#/work">See the work as a list</a>.</p>
    </section>
  )
}
