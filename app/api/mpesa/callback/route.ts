import { paymentStatus } from '@/lib/mpesa'
import { recordOrder } from '@/lib/orders'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Callback = { Body?: { stkCallback?: { CheckoutRequestID?: string; ResultCode?: number; CallbackMetadata?: { Item?: Array<{ Name: string; Value?: string | number }> } } } }

export async function POST(request: Request) {
  const secret = process.env.MPESA_CALLBACK_SECRET
  if (!secret || new URL(request.url).searchParams.get('token') !== secret) return new Response(null, { status: 404 })

  const result = ((await request.json().catch(() => null)) as Callback | null)?.Body?.stkCallback
  if (!result?.CheckoutRequestID) return new Response(null, { status: 400 })

  const items = result.CallbackMetadata?.Item ?? []
  const value = (name: string) => items.find((item) => item.Name === name)?.Value ?? ''
  // Confirm a claimed success with Safaricom before marking the order paid.
  const status = result.ResultCode === 0
    ? (await paymentStatus(result.CheckoutRequestID).catch(() => 'pending')) === 'paid' ? 'PAID' : 'check M-Pesa statement'
    : 'not paid'
  await recordOrder({ checkoutRequestId: result.CheckoutRequestID, status, receipt: String(value('MpesaReceiptNumber')), amountPaid: value('Amount') })
    .catch((error) => console.error('order record', result.CheckoutRequestID, value('MpesaReceiptNumber'), error))

  return Response.json({ ResultCode: 0, ResultDesc: 'Accepted' })
}
