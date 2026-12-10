import { createHash } from 'node:crypto'
import Stripe from 'stripe'
import { deliveryRates, directInventoryIsVerified } from '@/lib/delivery'
import { getProductByVariantId } from '@/lib/catalog'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 12_000
const MAX_CART_LINES = 20
const MAX_QUANTITY_PER_VARIANT = 10
const MAX_TOTAL_QUANTITY = 20
const JUMIA_PRODUCT_ID = /^jumia-[a-z0-9-]+$/
const REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

type CartRequest = {
  idempotencyKey: string
  items: Array<{ variantId: string; quantity: number }>
}

function amountToMinorUnits(amount: string, currencyCode: string, allowZero = false) {
  if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(amount)) throw new Error('Invalid amount.')
  const fractionDigits = new Intl.NumberFormat('en', { style: 'currency', currency: currencyCode }).resolvedOptions().maximumFractionDigits ?? 2
  const [whole, fraction = ''] = amount.split('.')
  if (fraction.slice(fractionDigits).replace(/0/g, '').length > 0) throw new Error('Amount precision exceeds the currency precision.')
  const scale = 10 ** fractionDigits
  const fractionalAmount = Number((fraction + '0'.repeat(fractionDigits)).slice(0, fractionDigits) || '0')
  const minor = Number(whole) * scale + fractionalAmount
  if (!Number.isSafeInteger(minor) || (!allowZero && minor <= 0) || minor < 0) throw new Error('Amount is outside the supported range.')
  return minor
}

function parseCart(body: unknown): CartRequest | null {
  if (!body || typeof body !== 'object' || !('idempotencyKey' in body) || !('items' in body)) return null
  const candidate = body as { idempotencyKey?: unknown; items?: unknown }
  if (typeof candidate.idempotencyKey !== 'string' || !REQUEST_ID.test(candidate.idempotencyKey)) return null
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
    idempotencyKey: candidate.idempotencyKey,
    items: [...quantities.entries()].map(([variantId, quantity]) => ({ variantId, quantity })).sort((a, b) => a.variantId.localeCompare(b.variantId)),
  }
}

function checkoutError(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) {
    return checkoutError('Checkout requests must come from this storefront.', 403)
  }

  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return checkoutError('Checkout requests must use JSON.', 415)
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0)
  if (contentLength > MAX_BODY_BYTES) return checkoutError('Your cart is too large to check out.', 413)

  const rawBody = await request.text()
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return checkoutError('Your cart is too large to check out.', 413)
  }
  const body: unknown = await Promise.resolve().then(() => JSON.parse(rawBody)).catch(() => null)
  const cart = parseCart(body)
  if (!cart) return checkoutError('Your cart is invalid. Refresh it and try again.', 400)

  if (!deliveryRates.length) {
    return checkoutError('Checkout is paused until Halisi adds verified Kenyan delivery rates.', 409)
  }
  if (!directInventoryIsVerified) {
    return checkoutError('Checkout is paused until Halisi confirms direct-store inventory.', 409)
  }

  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) return checkoutError('Secure checkout is not configured yet.', 503)

  try {
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = []
    for (const item of cart.items) {
      const listing = getProductByVariantId(item.variantId)
      if (!listing || !listing.product.availableForSale || !listing.variant.availableForSale) {
        return checkoutError('One or more products are no longer listed. Refresh your cart.', 409)
      }
      if (listing.variant.currencyCode !== 'KES') {
        return checkoutError('The catalog price must be in KES before checkout can open.', 409)
      }
      lineItems.push({
        quantity: item.quantity,
        price_data: {
          currency: 'kes',
          unit_amount: amountToMinorUnits(listing.variant.priceAmount, 'KES'),
          product_data: {
            name: (listing.variant.title === 'Standard' ? listing.product.name : `${listing.product.name} — ${listing.variant.title}`).slice(0, 250),
          },
        },
      })
    }

    for (const rate of deliveryRates) {
      if (rate.currencyCode !== 'KES') return checkoutError('Delivery rates must be configured in KES.', 503)
    }

    const idempotencyKey = createHash('sha256')
      .update(`${cart.idempotencyKey}:${JSON.stringify(cart.items)}`)
      .digest('hex')
    const stripe = new Stripe(secretKey)
    const originUrl = new URL(request.url).origin
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      ui_mode: 'hosted_page',
      line_items: lineItems,
      shipping_address_collection: { allowed_countries: ['KE'] },
      shipping_options: deliveryRates.map((rate) => ({
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: rate.name,
          fixed_amount: {
            amount: amountToMinorUnits(rate.amount, rate.currencyCode, true),
            currency: rate.currencyCode.toLowerCase(),
          },
        },
      })),
      phone_number_collection: { enabled: true },
      success_url: `${originUrl}/?checkout=returned`,
      cancel_url: `${originUrl}/?checkout=cancelled`,
      metadata: { storefront: 'halisi', currency: 'KES' },
    }, { idempotencyKey: `halisi-${idempotencyKey}` })

    if (!session.url) return checkoutError('Stripe did not return a hosted checkout link.', 502)
    return Response.json({ url: session.url }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return checkoutError('Secure checkout could not be started. Please try again.', 502)
  }
}
