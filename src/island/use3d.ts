import { useCallback, useState, useSyncExternalStore } from 'react'

const roomy = window.matchMedia('(min-width: 900px) and (min-height: 540px)')
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const watch = (q: MediaQueryList) => (cb: () => void) => { q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }
const watchRoomy = watch(roomy), watchCalm = watch(calm)

/** ?map=3d or ?map=2d in the address overrides the check, which helps when testing. */
const forced = new URLSearchParams(window.location.search).get('map')

const capable = (() => {
  if (forced) return forced === '3d'
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
})()

/** Phones and weaker devices keep the illustrated 2D map. */
export function use3d() {
  const [failed, setFailed] = useState(false)
  const wide = useSyncExternalStore(watchRoomy, () => roomy.matches)
  const giveUp = useCallback(() => setFailed(true), [])
  return { on3d: capable && wide && !failed, giveUp }
}
export const useCalm = () => useSyncExternalStore(watchCalm, () => calm.matches)
