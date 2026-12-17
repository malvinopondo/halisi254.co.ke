import 'server-only'

const env = (name: string) => process.env[name]?.trim() ?? ''

export function checkoutIsOpen() {
  const missing = ['MPESA_CONSUMER_KEY', 'MPESA_CONSUMER_SECRET', 'MPESA_SHORTCODE', 'MPESA_PASSKEY', 'MPESA_CALLBACK_SECRET', 'ORDER_WEBHOOK_URL'].filter((name) => !env(name))
  if (env('STOCK_CONFIRMED') !== 'true') missing.push('STOCK_CONFIRMED=true')
  // Shows in Vercel logs (names only, never values) so setup problems are easy to find.
  if (missing.length) console.warn(`Checkout closed. Missing: ${missing.join(', ')}`)
  return missing.length === 0
}

const baseUrl = () => env('MPESA_ENV') === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke'

async function accessToken() {
  const basic = Buffer.from(`${env('MPESA_CONSUMER_KEY')}:${env('MPESA_CONSUMER_SECRET')}`).toString('base64')
  const response = await fetch(`${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${basic}` }, cache: 'no-store', signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`M-Pesa authorisation failed (${response.status}).`)
  const data = await response.json() as { access_token?: string }
  if (!data.access_token) throw new Error('M-Pesa returned no access token.')
  return data.access_token
}

function credentials() {
  // Kenyan time, formatted YYYYMMDDHHmmss
  const timestamp = new Date(Date.now() + 3 * 3600_000).toISOString().replace(/\D/g, '').slice(0, 14)
  const shortcode = env('MPESA_SHORTCODE')
  return {
    BusinessShortCode: shortcode,
    Password: Buffer.from(`${shortcode}${env('MPESA_PASSKEY')}${timestamp}`).toString('base64'),
    Timestamp: timestamp,
  }
}

async function post(path: string, body: Record<string, unknown>) {
  const response = await fetch(`${baseUrl()}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(15_000),
  })
  return { ok: response.ok, data: await response.json() as Record<string, string | undefined> }
}

export async function sendStkPush({ phone, amount, reference, origin }: { phone: string; amount: number; reference: string; origin: string }) {
  const till = env('MPESA_TILL_NUMBER') // set only for a Buy Goods till
  const { ok, data } = await post('/mpesa/stkpush/v1/processrequest', {
    ...credentials(),
    TransactionType: till ? 'CustomerBuyGoodsOnline' : 'CustomerPayBillOnline',
    Amount: amount,
    PartyA: phone,
    PartyB: till || env('MPESA_SHORTCODE'),
    PhoneNumber: phone,
    CallBackURL: `${origin}/api/mpesa/callback?token=${encodeURIComponent(env('MPESA_CALLBACK_SECRET'))}`,
    AccountReference: reference,
    TransactionDesc: 'Halisi order',
  })
  if (!ok || data.ResponseCode !== '0' || !data.CheckoutRequestID) throw new Error(data.errorMessage ?? 'M-Pesa did not accept the request.')
  return data.CheckoutRequestID
}

export async function paymentStatus(checkoutRequestId: string): Promise<'paid' | 'failed' | 'pending'> {
  const { ok, data } = await post('/mpesa/stkpushquery/v1/query', { ...credentials(), CheckoutRequestID: checkoutRequestId })
  if (!ok || data.ResultCode === undefined || String(data.ResultCode) === '4999') return 'pending'
  return String(data.ResultCode) === '0' ? 'paid' : 'failed'
}
