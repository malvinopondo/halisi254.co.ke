import { randomBytes } from 'node:crypto'
import { getProductByVariantId } from '@/lib/catalog'
import { deliveryRates } from '@/lib/delivery'
import { checkoutIsOpen, sendStkPush } from '@/lib/mpesa'
import { recordOrder } from '@/lib/orders'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 12_000
const MAX_CART_LINES = 20
const MAX_QUANTITY_PER_VARIANT = 10
const MAX_TOTAL_QUANTITY = 20
const JUMIA_PRODUCT_ID = /^jumia-[a-z0-9-]+$/

type CartRequest = {
  name: string
  phone: string
  address: string
  items: Array<{ variantId: string; quantity: number }>
}

function normalizePhone(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const match = value.replace(/[\s()-]/g, '').match(/^(?:\+?254|0)([17]\d{8})$/)
  return match ? `254${match[1]}` : null
}

function parseCart(body: unknown): CartRequest | null {
  if (!body || typeof body !== 'object' || !('items' in body)) return null
  const candidate = body as { items?: unknown; name?: unknown; phone?: unknown; address?: unknown }
  const name = typeof candidate.name === 'string' ? candidate.name.trim() : ''
  const address = typeof candidate.address === 'string' ? candidate.address.trim() : ''
  const phone = normalizePhone(candidate.phone)
  if (name.length < 2 || name.length > 80 || address.length < 5 || address.length > 200 || !phone) return null
  if (!Array.isArray(candidate.items) || candidate.items.length < 1 || candidate.items.length > MAX_CART_LINES) return null

  const quantities = new Map<string, number>()
  for (const item of candidate.items) {
    if (!item || typeof item !== 'object' || !('variantId' in item) || !('quantity' in item)) return null
    const line = item as { variantId?: unknown; quantity?: unknown }
    if (typeof line.variantId !== 'string' || !JUMIA_PRODUCT_ID.test(line.variantId)) return null
    if (!Number.isInteger(line.quantity) || Number(line.quantity) < 1 || Number(line.quantity) > MAX_QUANTITY_PER_VARIANT) return null
    const quantity = (quantities.get(line.variantId) ?? 0) + Number(line.quantity)
    if (quantity > MAX_QUANTITY_PER_VARIANT) return null
    quantities.set(line.variantId, quantity)
  }

  const totalQuantity = [...quantities.values()].reduce((sum, quantity) => sum + quantity, 0)
  if (totalQuantity > MAX_TOTAL_QUANTITY) return null

  return {
    name,
    phone,
    address,
    items: [...quantities.entries()].map(([variantId, quantity]) => ({ variantId, quantity })).sort((a, b) => a.variantId.localeCompare(b.variantId)),
  }
}

// Best-effort guard against repeated prompts to one phone (per server instance).
const lastPrompt = new Map<string, number>()

function checkoutError(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function GET() {
  return Response.json({ open: checkoutIsOpen() }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) return checkoutError('Checkout requests must come from this storefront.', 403)
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return checkoutError('Checkout requests must use JSON.', 415)

  const rawBody = await request.text()
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) return checkoutError('Your cart is too large to check out.', 413)
  const body: unknown = await Promise.resolve().then(() => JSON.parse(rawBody)).catch(() => null)
  const cart = parseCart(body)
  if (!cart) return checkoutError('Check your name, Safaricom number, delivery address and cart, then try again.', 400)
  if (!checkoutIsOpen()) return checkoutError('Online checkout is not open yet.', 409)

  let total = deliveryRates.reduce((sum, rate) => sum + Number(rate.amount), 0)
  const lines: string[] = []
  for (const item of cart.items) {
    const listing = getProductByVariantId(item.variantId)
    if (!listing || !listing.product.availableForSale || !listing.variant.availableForSale || listing.variant.currencyCode !== 'KES') {
      return checkoutError('One or more products are no longer available. Refresh your cart.', 409)
    }
    total += Math.round(Number(listing.variant.priceAmount)) * item.quantity
    lines.push(`${item.quantity} x ${listing.product.name}`)
  }

  if (Date.now() - (lastPrompt.get(cart.phone) ?? 0) < 60_000) return checkoutError('A prompt was just sent to this number. Wait a minute before trying again.', 429)
  lastPrompt.set(cart.phone, Date.now())

  const reference = `HL${randomBytes(4).toString('hex').toUpperCase()}`
  const order = { reference, name: cart.name, phone: cart.phone, address: cart.address, items: lines.join('; '), total }
  try {
    // Record first, so no one is charged for an order we could not save.
    await recordOrder({ ...order, status: 'started' })
    const checkoutRequestId = await sendStkPush({ phone: cart.phone, amount: total, reference, origin })
    await recordOrder({ reference, checkoutRequestId, status: 'prompt sent' }).catch((error) => console.error('order record', reference, checkoutRequestId, error))
    return Response.json({ checkoutRequestId, reference, total }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('checkout', reference, error)
    lastPrompt.delete(cart.phone)
    return checkoutError('We could not start the M-Pesa payment. Please try again.', 502)
  }
}
