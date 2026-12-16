import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Help | Halisi Brand', description: 'Delivery, payment and ordering information for Halisi Brand.' }

export default function HelpPage() {
  return <main className="wrap help-page">
    <h1>Help</h1>
    <section id="delivery"><h2>Delivery</h2><p>Delivery within Kenya is a flat KES 500 per order.</p></section>
    <section id="payment"><h2>Payment</h2><p>You pay with M-Pesa. Enter your Safaricom number at checkout, then approve the prompt on your phone with your PIN. Halisi never sees your PIN.</p></section>
    <section id="orders"><h2>Before you order</h2><p>Please check warranty terms with us before buying.</p></section>
  </main>
}
