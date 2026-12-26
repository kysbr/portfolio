import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { projects } from './content.ts'

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

/** Routes live in the hash (#/work/fillr, #/data), so the site needs no server setup. */
export const useRoute = () => useSyncExternalStore(subscribe, () => window.location.hash.replace(/^#\/?/, ''))

/** A route plus a counter, so following the same link twice still moves the page. */
export interface Visit { route: string; n: number }

export function useVisit(): Visit {
  const route = useRoute()
  const [n, setN] = useState(0)
  useEffect(() => {
    const again = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="#/"]')
      if (link && link.getAttribute('href') === window.location.hash) setN((v) => v + 1)
    }
    document.addEventListener('click', again)
    return () => document.removeEventListener('click', again)
  }, [])
  return useMemo(() => ({ route, n }), [route, n])
}

const KEY = 'opened-stories'
const read = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Which lilies have bloomed. Kept in this browser only; nothing is sent anywhere. */
export function useOpened(current?: string) {
  const [opened, setOpened] = useState(read)
  useEffect(() => {
    if (!current || !projects.some((p) => p.id === current)) return
    setOpened((prev) => {
      if (prev.includes(current)) return prev
      const next = [...prev, current]
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // Private browsing: lilies still bloom until the tab closes.
      }
      return next
    })
  }, [current])
  return opened
}
