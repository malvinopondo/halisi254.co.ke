import { paymentStatus } from '@/lib/mpesa'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? ''
  if (!/^[\w-]{10,80}$/.test(id)) return Response.json({ error: 'Invalid request.' }, { status: 400 })
  const status = await paymentStatus(id).catch(() => 'pending' as const)
  return Response.json({ status }, { headers: { 'Cache-Control': 'no-store' } })
}
