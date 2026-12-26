import {
  Bank, Cards, Certificate, ChartBar, ChatCircleText, Database, Envelope, FlowArrow, Flower, GithubLogo, GraduationCap, Handshake,
  House, LinkedinLogo, MapTrifold, Medal, Megaphone, Microphone, Newspaper, PaintBrush, Path, PresentationChart, Scroll,
  ShieldCheck, Smiley, Sparkle, Storefront, Tent, Tree, Trophy, UsersThree, type Icon,
} from '@phosphor-icons/react'
import type { Area } from '../content.ts'

const byProject: Record<string, Icon> = {
  'bank-records': Bank, 'slime-mould-roads': Path, 'map-stories': MapTrifold, trendseeker: Newspaper, 'one-registry': Scroll,
  'zi-flash': Cards, fillr: Handshake, hack4gov: Trophy, opensff: Megaphone, 'project-smile': Smiley, merchkins: Storefront,
  'balik-bakawan': Tree, posters: PaintBrush,
}
const byArea: Record<Area, Icon> = { data: ChartBar, automation: FlowArrow, strategy: Megaphone }
const bySkill: Record<string, Icon> = {
  'Public speaking': Microphone, Hosting: UsersThree, Presenting: PresentationChart, Pitching: ChatCircleText,
}

/** New projects without an icon of their own get a flower. */
export function ProjectIcon({ id, size = 28 }: { id: string; size?: number }) {
  const I = byProject[id] ?? Flower
  return <I size={size} weight="duotone" aria-hidden="true" />
}
export function AreaIcon({ area, size = 26 }: { area: Area; size?: number }) {
  const I = byArea[area]
  return <I size={size} weight="duotone" aria-hidden="true" />
}
export function SkillIcon({ name, size = 26 }: { name: string; size?: number }) {
  const I = bySkill[name] ?? Sparkle
  return <I size={size} weight="duotone" aria-hidden="true" />
}
export { Certificate, Database, Envelope, GithubLogo, GraduationCap, House, LinkedinLogo, Medal, ShieldCheck, Tent }
