'use client'

export function AskDuckButton() {
  return <button type="button" className="primary-button" onClick={() => window.dispatchEvent(new Event('halisi:open-duck'))}>Ask Duck</button>
}
