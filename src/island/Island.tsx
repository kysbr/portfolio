import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ProjectPage } from '../components/ProjectPage.tsx'
import type { Project } from '../content.ts'
import { scenes } from './scenes.ts'
import { useCalm } from './use3d.ts'

const SceneView = lazy(() => import('./Scene.tsx'))

class Guard extends Component<{ onError: () => void; children: ReactNode }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.broken ? null : this.props.children }
}

/** The 3D picture. It stays still on screen while the text in `track` scrolls over it. */
export function Island({ track, scene, onScene, story, opened, highlight, giveUp }: {
  track: RefObject<HTMLDivElement | null>; scene: number; onScene: (n: number) => void; story?: Project; opened: string[]; highlight?: string; giveUp: () => void
}) {
  const progress = useRef(0)
  const drag = useRef({ yaw: 0, pitch: 0 })
  const wake = useRef(() => {})
  const bar = useRef<HTMLDivElement>(null)
  const still = useCalm()
  const [start, setStart] = useState(false)
  const [ready, setReady] = useState(false)
  const view = useMemo(() => ({ progress, drag, story: story?.id, still }), [story, still])
  const onReady = useCallback(() => setReady(true), [])

  // The page and its text come first. The 3D code loads once the browser is free.
  useEffect(() => {
    const begin = () => setStart(true)
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(begin, { timeout: 1500 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(begin, 300)
    return () => clearTimeout(id)
  }, [])

  // Scrolling moves the girl, the camera, the light and the weather.
  useEffect(() => {
    const read = () => {
      const sections = [...track.current!.querySelectorAll<HTMLElement>('.scene')]
      const y = window.scrollY - track.current!.offsetTop
      let p = 0
      for (let i = 0; i < sections.length - 1; i++) {
        const a = sections[i].offsetTop, b = sections[i + 1].offsetTop
        if (y >= a) p = i + Math.min(1, (y - a) / (b - a))
      }
      if (Math.round(p) !== Math.round(progress.current)) drag.current = { yaw: 0, pitch: 0 }
      progress.current = p
      bar.current!.style.transform = `scaleX(${p / (scenes.length - 1)})`
      onScene(Math.round(p))
      wake.current()
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read) }
  }, [track, onScene])

  // Dragging turns the island a little, never upside down.
  const hold = useRef<{ x: number; y: number; yaw: number; pitch: number }>(undefined)
  const clamp = (v: number, m: number) => Math.min(m, Math.max(-m, v))
  return (
    <>
      <div className="stage3d" style={{ background: scenes[scene].sky }}
        onPointerDown={(e) => { hold.current = { x: e.clientX, y: e.clientY, ...drag.current } }}
        onPointerMove={(e) => {
          const h = hold.current
          if (!h || !e.buttons) return
          drag.current = { yaw: clamp(h.yaw - (e.clientX - h.x) * 0.0035, 0.5), pitch: clamp(h.pitch + (e.clientY - h.y) * 0.002, 0.3) }
          wake.current()
        }}
        onPointerUp={() => { hold.current = undefined }} onPointerLeave={() => { hold.current = undefined }}>
        {start && (
          <div className="canvas-wrap" data-ready={ready || undefined}>
            <Guard onError={giveUp}>
              <Suspense fallback={null}>
                <SceneView view={view} opened={opened} scene={scene} highlight={highlight} visible wake={wake} onReady={onReady} onLost={giveUp} />
              </Suspense>
            </Guard>
          </div>
        )}
      </div>
      <div className={`hud${scenes[scene].night ? ' night' : ''}${story ? ' away' : ''}`} aria-hidden="true">
        <span>{scenes[scene].name}</span><i><b ref={bar} /></i>
      </div>
    </>
  )
}

/** A story, opened beside its lily. */
export function StoryPanel({ story, onClose }: { story: Project; onClose: () => void }) {
  return (
    <aside className="panel" role="dialog" aria-label={story.title} tabIndex={-1} ref={(el) => { el?.focus({ preventScroll: true }) }}
      onKeyDown={(e) => { if (e.key === 'Escape' && !(e.target as HTMLElement).closest('dialog')) onClose() }}>
      <p className="panel-bar">
        <button type="button" className="button quiet small" onClick={onClose}>Close story</button>
        <span><a href="#/projects">All projects</a><a href={`#/work/${story.id}`}>Open as a page</a></span>
      </p>
      <ProjectPage project={story} panel />
    </aside>
  )
}
