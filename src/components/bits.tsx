import { settings, type Area, type Project } from '../content.ts'

const isPlaceholder = (t: string) => t.includes('[ADD')

/** Text from the content file. Placeholders are marked, or hidden with the setting. */
export function Text({ children }: { children: string }) {
  if (!isPlaceholder(children)) return <>{children}</>
  return settings.showPlaceholders ? <mark className="todo">{children}</mark> : null
}

export function Paragraphs({ items }: { items: string[] }) {
  return items
    .filter((t) => settings.showPlaceholders || !isPlaceholder(t))
    .map((t) => (
      <p key={t}>
        <Text>{t}</Text>
      </p>
    ))
}

export const visible = (items: string[]) => items.some((t) => settings.showPlaceholders || !isPlaceholder(t))

/** Closed until the story has been opened. Projects that aren't live stay in bud. */
export function Lily({ open, size = 40 }: { open: boolean; size?: number }) {
  return (
    <svg className="lily" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 39c0-8 0-10 0-16" stroke="#4F6F43" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M20 35c-6 0-9-3-10-7 5 0 9 2 10 7z" fill="#4F6F43" />
      {open ? (
        <g stroke="#6B4A35" strokeWidth=".7" strokeLinejoin="round" fill="#F2C94C">
          <path d="M20 23C13 22 5 18 3 10c8 0 14 5 17 13z" />
          <path d="M20 23c7-1 15-5 17-13-8 0-14 5-17 13z" />
          <path d="M20 23C13 17 11 8 14 2c6 5 8 13 6 21z" />
          <path d="M20 23c7-6 9-15 6-21-6 5-8 13-6 21z" />
          <path d="M20 24c-5-3-7-8-6-13 5 2 7 7 6 13zM20 24c5-3 7-8 6-13-5 2-7 7-6 13z" />
          <path d="M20 22l-3-8M20 22v-9M20 22l3-8" fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g stroke="#6B4A35" strokeWidth=".7" strokeLinejoin="round" fill="#F2C94C">
          <path d="M20 25c-6-5-6-14 0-21 6 7 6 16 0 21z" />
          <path d="M20 25c-2-6-2-13 0-21" fill="none" />
        </g>
      )}
    </svg>
  )
}

export function Tags({ project }: { project: Project }) {
  const [main, ...rest] = project.tags
  return (
    <p className="tags">
      <strong>{main}</strong>
      {rest.length > 0 && <>, with {rest.join(' and ').toLowerCase()}</>}
    </p>
  )
}

export function ComingSoon({ project }: { project: Project }) {
  if (project.status === 'Live') return null
  return (
    <p className="sign">
      Coming soon <span>Status: {project.status.toLowerCase()}</span>
    </p>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const month = (ym: string) => `${MONTHS[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`
export const dateRange = (p: { start?: string; end?: string }) => {
  if (!p.start) return p.end ? month(p.end) : ''
  if (p.start === p.end) return month(p.start)
  return `${month(p.start)} to ${p.end ? month(p.end) : 'now'}`
}

export const areaClass = (a: Area) => `area-${a}`
