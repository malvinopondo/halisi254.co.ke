import 'server-only'

// Sends order rows to your Google Sheet (or any webhook). See MPESA-SETUP.md.
export async function recordOrder(row: Record<string, string | number>) {
  const url = process.env.ORDER_WEBHOOK_URL
  if (!url) throw new Error('ORDER_WEBHOOK_URL is not set.')
  // Stop customer text being read as a spreadsheet formula.
  const safe = Object.fromEntries(Object.entries(row).map(([key, value]) => [key, typeof value === 'string' && /^[=+\-@]/.test(value) ? `'${value}` : value]))
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(safe), cache: 'no-store', signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`Order webhook returned ${response.status}.`)
}
