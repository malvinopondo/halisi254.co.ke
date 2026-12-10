'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, CircleHelp, CreditCard, PackageCheck, ShieldCheck, Sparkles } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice } from '@/lib/catalog'
import { ProductCard } from '@/components/storefront/product-card'

type HomepageProps = {
  products: StoreProduct[]
  catalogUnavailable: boolean
  catalogCurrencyIssue: boolean
}

export function Homepage({ products, catalogUnavailable, catalogCurrencyIssue }: HomepageProps) {
  const categories = useMemo(() => Array.from(new Set(products.map((product) => product.category))).sort(), [products])
  const [activeCategory, setActiveCategory] = useState('All')
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const featuredProducts = products.slice(0, 4)
  const featured = featuredProducts[featuredIndex] ?? featuredProducts[0]
  const visibleProducts = activeCategory === 'All'
    ? products
    : products.filter((product) => product.category === activeCategory)

  function selectCategory(category: string) {
    setActiveCategory(category)
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return <main>
    <section className="hero hero-ink">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="hero-kicker-dot" /> GOOD TECH. NO GUESSWORK.</div>
          <h1>Find tech that fits <em>your life.</em></h1>
          <p>Explore Itel products from the public Jumia store listing. We show the observed prices clearly and flag what still needs direct-store confirmation.</p>
          <div className="hero-cta-row">
            <Link className="primary-button" href="#products">Explore the catalog <ArrowRight size={15} /></Link>
            <a className="hero-note" href="#how-it-works"><span><CircleHelp size={14} /></span>How shopping works</a>
          </div>
          {featured && <div className="hero-price"><span>Jumia listed price</span><strong>{formatPrice(featured.priceAmount, featured.currencyCode)}</strong></div>}
          {!featured && <div className="hero-price"><span>Catalog status</span><strong>Awaiting products</strong></div>}
        </div>
        <div className="hero-visual">
          <div className="hero-orbit" />
          {featured?.imageUrl ? (
            <Link className="hero-product-link" href={`/products/${featured.slug}`} aria-label={`View ${featured.name}`}>
              <Image src={featured.imageUrl} alt={featured.name} fill priority sizes="(max-width: 760px) 80vw, 520px" />
            </Link>
          ) : (
            <div className="hero-empty-art"><div className="hero-empty-icon"><PackageCheck size={34} /></div><strong>Jumia listing snapshot</strong><span>Product images were not included in the accessible listing data.</span></div>
          )}
          {featured && <div className="hero-product-label"><span>JUMIA LISTING</span><strong>{featured.name}</strong><Link href={`/products/${featured.slug}`}>See product <ArrowUpRight size={13} /></Link></div>}
          {featuredProducts.length > 1 && <div className="hero-pagination" aria-label="Featured products">
            {featuredProducts.map((product, index) => <button key={product.id} type="button" aria-label={`Feature ${product.name}`} aria-pressed={featuredIndex === index} onClick={() => setFeaturedIndex(index)} />)}
          </div>}
        </div>
      </div>
    </section>

    <section className="trust-strip" aria-label="Store commitments">
      <div className="wrap trust-strip-inner">
        <div><PackageCheck size={19} /><span><strong>Jumia catalog snapshot</strong><small>Observed 26 November 2026</small></span></div>
        <div><Check size={19} /><span><strong>Server-side prices</strong><small>Checkout uses this saved snapshot</small></span></div>
        <div><ShieldCheck size={19} /><span><strong>Secure payment</strong><small>Stripe-hosted checkout</small></span></div>
        <div><Sparkles size={19} /><span><strong>Plain-language help</strong><small>Ask Duck to compare products</small></span></div>
      </div>
    </section>

    <section className="catalog-section wrap" id="products">
      <div className="section-heading">
        <div><p className="eyebrow">THE CATALOG</p><h2>Shop the <em>catalog.</em></h2></div>
        <p>Prices observed on the public Jumia Itel Store listing on 26 November 2026. This is a snapshot, not a live marketplace feed; direct-store stock is unverified. <a href="https://www.jumia.co.ke/mlp-itel-store" target="_blank" rel="noopener noreferrer">View Jumia source listing</a>.</p>
      </div>
      {categories.length > 0 && <div className="catalog-filters" aria-label="Filter products by category">
        {['All', ...categories].map((category) => <button key={category} type="button" className={activeCategory === category ? 'catalog-filter active' : 'catalog-filter'} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</button>)}
      </div>}
      {catalogUnavailable ? (
        <div className="catalog-state" role="status"><CircleHelp size={24} /><strong>Catalog temporarily unavailable</strong><p>The saved Jumia listing snapshot is temporarily unavailable.</p></div>
      ) : catalogCurrencyIssue ? (
        <div className="catalog-state" role="status"><CircleHelp size={24} /><strong>Kenyan prices need setup</strong><p>The connected store is returning non-KES prices. Halisi&apos;s Kenyan catalog needs to be configured in KES before products can be sold here.</p></div>
      ) : visibleProducts.length > 0 ? (
        <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <div className="catalog-state" role="status"><PackageCheck size={24} /><strong>No products in this snapshot</strong><p>There are currently no products in the approved Jumia listing snapshot.</p></div>
      )}
    </section>

    <section className="confidence-section" id="why-halisi">
      <div className="wrap">
        <div className="section-heading"><div><p className="eyebrow">A BETTER WAY TO SHOP</p><h2>Confidence comes from <em>clarity.</em></h2></div><p>We&apos;re building a store that helps you choose well—not one that asks you to take claims on faith.</p></div>
        <div className="confidence-grid">
          <article><span className="confidence-icon"><PackageCheck size={20} /></span><h3>Source labels stay visible</h3><p>Product names and listed prices come from the Jumia Itel Store snapshot; direct stock and warranty terms are not inferred.</p></article>
          <article><span className="confidence-icon"><CircleHelp size={20} /></span><h3>Understand what you&apos;re buying</h3><p>Duck can compare the published product details in everyday language and will say when information is missing.</p></article>
          <article id="how-it-works"><span className="confidence-icon"><CreditCard size={20} /></span><h3>Payment happens on Stripe</h3><p>Card details are entered on Stripe&apos;s hosted page. The product amount uses the server-side Jumia listing snapshot, with a flat KES 500 delivery fee. Checkout stays paused until Halisi confirms direct-store stock.</p></article>
        </div>
      </div>
    </section>

    <section className="support-section wrap" id="support">
      <div><p className="eyebrow">NEED A HAND?</p><h2>Get a clear answer before you buy.</h2><p>Ask Duck about product details, or check back for Halisi&apos;s verified human-support contacts before launch.</p></div>
      <button type="button" className="primary-button" onClick={() => window.dispatchEvent(new Event('halisi:open-duck'))}>Ask Duck <ArrowRight size={15} /></button>
    </section>

    <footer className="site-footer">
      <div className="wrap footer-main">
        <div className="footer-brand"><Link className="wordmark" href="/"><span>halisi</span><small>GOOD TECH. NO GUESSWORK.</small></Link><p>Product details and prices are a Jumia Itel Store snapshot captured 26 November 2026. Flat-rate delivery is KES 500; checkout stays paused until Halisi confirms direct-store stock.</p></div>
        <div className="footer-column"><strong>Shop</strong><Link href="/#products">All products</Link><Link href="/search?q=phone">Search the catalog</Link></div>
        <div className="footer-column"><strong>Before checkout</strong><span>Jumia listing snapshot is the price source</span><span>Flat-rate delivery: KES 500</span><span>Stripe-hosted payments</span></div>
        <div className="footer-column"><strong>Need help?</strong><Link href="#ask-duck">Ask Duck</Link><span>Human contact details pending verification</span></div>
      </div>
      <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Halisi Brand</span><span>Transparent shopping, one detail at a time.</span></div>
    </footer>
  </main>
}
