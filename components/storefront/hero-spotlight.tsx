'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice, isRealPhoto, savingAmount } from '@/lib/catalog'

export function HeroSpotlight({ products }: { products: StoreProduct[] }) {
  const [index, setIndex] = useState(0)
  const featured = products[index] ?? products[0]
  if (!featured) return null
  const saving = savingAmount(featured)

  return <section className="hero hero-ink">
    <div className="wrap hero-grid">
      <div className="hero-copy">
        <div className="hero-kicker"><span className="hero-kicker-dot" /> GOOD TECH. NO GUESSWORK.</div>
        <h1>Find tech that fits <em>your life.</em></h1>
        <p>Phones, TVs, audio and home appliances, priced in shillings. Pay with M-Pesa.</p>
        <div className="hero-cta-row">
          <Link className="primary-button" href="/#products">Explore the catalog <ArrowRight size={15} /></Link>
          <Link className="ghost-button" href="/shop?deals=1">See deals</Link>
        </div>
        <div className="hero-price">
          <strong>{formatPrice(featured.priceAmount, featured.currencyCode)}</strong>
          {saving > 0 && <><s>{formatPrice(featured.compareAtPriceAmount!)}</s><b className="hero-save">Save {formatPrice(saving)}</b></>}
        </div>
      </div>
      <div className="hero-visual">
        <Link className="hero-frame" href={`/products/${featured.slug}`} aria-label={`View ${featured.name}`}>
          {featured.imageUrl && <Image src={featured.imageUrl} alt={featured.name} fill priority sizes="(max-width: 760px) 92vw, 540px" />}
          {!isRealPhoto(featured.imageUrl) && <span className="hero-illustration">Illustration</span>}
        </Link>
        <div className="hero-caption-row">
          <Link href={`/products/${featured.slug}`}><strong>{featured.name}</strong> <ArrowUpRight size={14} /></Link>
          <div className="hero-dots">{products.map((product, i) => <button key={product.id} type="button" aria-label={`Show ${product.name}`} aria-pressed={i === index} onClick={() => setIndex(i)} />)}</div>
        </div>
      </div>
    </div>
  </section>
}
