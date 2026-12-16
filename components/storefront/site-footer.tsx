import Link from 'next/link'
import { STORE_CONTACT } from '@/lib/store-config'

export function SiteFooter() {
  const { whatsapp, phone, email } = STORE_CONTACT
  return <footer className="site-footer">
    <div className="wrap footer-main">
      <div className="footer-brand"><Link className="wordmark" href="/"><span>halisi</span><small>GOOD TECH. NO GUESSWORK.</small></Link><p>Itel prices were taken from the Jumia Itel Store listing on 26 November 2026 and may have changed. Product pictures marked “Illustration” are not photos of the exact item.</p></div>
      <div className="footer-column"><strong>Shop</strong><Link href="/shop">All products</Link><Link href="/shop?deals=1">Deals</Link><Link href="/shop?saved=1">Saved items</Link></div>
      <div className="footer-column"><strong>Help</strong><Link href="/help#delivery">Delivery</Link><Link href="/help#payment">Payment</Link><Link href="/help#orders">Before you order</Link></div>
      <div className="footer-column"><strong>Contact</strong>
        {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp us</a>}
        {phone && <a href={`tel:${phone}`}>{phone}</a>}
        {email && <a href={`mailto:${email}`}>{email}</a>}
        {!whatsapp && !phone && !email && <span>Contact details coming soon</span>}
      </div>
    </div>
    <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Halisi Brand</span></div>
  </footer>
}
