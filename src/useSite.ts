import { useEffect, useState, useSyncExternalStore } from 'react'
import { projects } from './content.ts'

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

/** Routes live in the hash (#/work/fillr, #/data), so the site needs no server setup. */
export const useRoute = () => useSyncExternalStore(subscribe, () => window.location.hash.replace(/^#\/?/, ''))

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
