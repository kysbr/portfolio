import type { Area } from '../content.ts'

export type StopId = 'trailhead' | Area | 'contact' | 'basecamp'

/** Places on the island. `to` is the scene each one opens. */
export const stops: { id: StopId; name: string; note: string; to: string }[] = [
  { id: 'trailhead', name: 'Trailhead', note: 'Start here', to: 'intro' },
  { id: 'data', name: 'Survey Ridge', note: 'Data', to: 'data' },
  { id: 'automation', name: 'The Millworks', note: 'Automation', to: 'automation' },
  { id: 'strategy', name: 'Lantern Harbor', note: 'Design and strategy', to: 'strategy' },
  { id: 'contact', name: 'The Lookout', note: 'Contact', to: 'contact' },
  { id: 'basecamp', name: 'Basecamp', note: 'Skills and talks', to: 'skills' },
]
