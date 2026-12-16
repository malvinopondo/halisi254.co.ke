'use client'

import { useSyncExternalStore } from 'react'
import { Heart } from 'lucide-react'

const KEY = 'halisi-saved-v1'
const EVENT = 'halisi:saved'

function read() {
  try { return window.localStorage.getItem(KEY) ?? '[]' } catch { return '[]' }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => { window.removeEventListener(EVENT, onChange); window.removeEventListener('storage', onChange) }
}

export function useSaved(): string[] {
  const raw = useSyncExternalStore(subscribe, read, () => '[]')
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch { return [] }
}

export function WishlistButton({ slug, name }: { slug: string; name: string }) {
  const saved = useSaved()
  const isSaved = saved.includes(slug)
  function toggle() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(isSaved ? saved.filter((item) => item !== slug) : [...saved, slug]))
      window.dispatchEvent(new Event(EVENT))
    } catch {}
  }
  return <button type="button" className={`save-button ${isSaved ? 'is-saved' : ''}`} aria-pressed={isSaved} aria-label={`${isSaved ? 'Remove' : 'Save'} ${name}`} onClick={toggle}>
    <Heart size={17} fill={isSaved ? 'currentColor' : 'none'} />
  </button>
}
