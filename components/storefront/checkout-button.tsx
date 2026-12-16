'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { formatPrice } from '@/lib/catalog'
import { useCart, type CartLine } from '@/components/storefront/cart-provider'

export function CheckoutButton({ items }: { items: CartLine[] }) {
  const { clearCart } = useCart()
  const [open, setOpen] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/checkout').then((response) => response.json()).then((data) => setOpen(Boolean(data.open))).catch(() => setOpen(false))
  }, [])

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('Sending the M-Pesa prompt…')
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'), phone: form.get('phone'), address: form.get('address'),
          items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        }),
      })
      const order = await response.json() as { checkoutRequestId?: string; reference?: string; total?: number; error?: string }
      if (!response.ok || !order.checkoutRequestId) throw new Error(order.error || 'Payment could not be started.')
      setMessage(`Check your phone and enter your M-Pesa PIN to pay ${formatPrice(order.total!)}.`)

      for (let attempt = 0; attempt < 18; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 5000))
        const { status } = await fetch(`/api/checkout/status?id=${encodeURIComponent(order.checkoutRequestId)}`).then((r) => r.json()).catch(() => ({ status: 'pending' }))
        if (status === 'paid') {
          window.alert(`Payment received. Your order number is ${order.reference}.`)
          clearCart()
          return
        }
        if (status === 'failed') throw new Error('The payment was not completed. You have not been charged for this attempt.')
      }
      setMessage(`We have not received confirmation yet. If you were charged, do not pay again. Contact us with order ${order.reference}.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Payment could not be started.')
      setBusy(false)
    }
  }

  if (!open) return <p className="checkout-note">{open === null ? 'Loading checkout…' : 'M-Pesa checkout is not open yet.'}</p>

  return (
    <form className="checkout-form" onSubmit={pay}>
      <input name="name" aria-label="Full name" placeholder="Full name" autoComplete="name" required minLength={2} maxLength={80} />
      <input name="phone" type="tel" aria-label="M-Pesa phone number" placeholder="M-Pesa number, e.g. 0712 345 678" autoComplete="tel" required />
      <input name="address" aria-label="Delivery address" placeholder="Delivery address (town, street, building)" autoComplete="street-address" required minLength={5} maxLength={200} />
      <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Waiting for M-Pesa…' : 'Pay with M-Pesa'}</button>
      {message && <p className="checkout-note" role="status">{message}</p>}
    </form>
  )
}
