'use client'

import { useState } from 'react'
import { ArrowUpRight, LockKeyhole } from 'lucide-react'
import { checkoutIsConfigured } from '@/lib/delivery'
import type { CartLine } from '@/components/storefront/cart-provider'

export function CheckoutButton({ items }: { items: CartLine[] }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function startCheckout() {
    if (busy || !items.length || !checkoutIsConfigured) return
    setBusy(true)
    setError('')

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: crypto.randomUUID(),
          items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        }),
      })
      const result = await response.json() as { url?: string; error?: string }
      if (!response.ok || !result.url) throw new Error(result.error || 'Checkout could not be started.')
      window.location.assign(result.url)
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : 'Checkout could not be started.')
      setBusy(false)
    }
  }

  return (
    <div className="checkout-action">
      <button className="primary-button checkout-button" type="button" onClick={startCheckout} disabled={busy || !items.length || !checkoutIsConfigured}>
        <LockKeyhole size={15} />
        {busy ? 'Opening secure checkout…' : checkoutIsConfigured ? 'Continue to secure checkout' : 'Awaiting stock confirmation'}
        <ArrowUpRight size={14} />
      </button>
      {!checkoutIsConfigured && <p className="checkout-note">Flat-rate delivery is KES 500. Checkout is paused until Halisi confirms direct-store stock.</p>}
      {error && <p className="checkout-error" role="alert">{error}</p>}
    </div>
  )
}
