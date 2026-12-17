import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ShoppingBag, Smartphone, Sparkles, Tag, Truck } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice, savingAmount } from '@/lib/catalog'
import { ProductCard } from '@/components/storefront/product-card'
import { CatalogBrowser } from '@/components/storefront/catalog-browser'
import { HeroSpotlight } from '@/components/storefront/hero-spotlight'
import { WhatsAppLink } from '@/components/storefront/whatsapp-link'
import { AskDuckButton } from '@/components/storefront/ask-duck-button'

export function Homepage({ products }: { products: StoreProduct[] }) {
  const categories = Array.from(new Set(products.map((product) => product.category))).sort()
  const deals = [...products].filter((product) => savingAmount(product) > 0).sort((a, b) => savingAmount(b) - savingAmount(a)).slice(0, 4)
  const featured = ['itel-43-qled-tv', 'itel-p80-rock-black', 'itel-budsplay-earbuds', 'itel-ixqg80-washing-machine']
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is StoreProduct => Boolean(product))
  return <main>
    <HeroSpotlight products={featured} />

    <section className="trust-strip" aria-label="Shopping with Halisi">
      <div className="wrap trust-strip-inner">
        <div><Truck size={19} /><span><strong>KES 500 delivery</strong><small>One flat fee, however many items</small></span></div>
        <div><Smartphone size={19} /><span><strong>Pay with M-Pesa</strong><small>Approve on your own phone</small></span></div>
        <div><Tag size={19} /><span><strong>Clear prices</strong><small>Shown in Kenya shillings</small></span></div>
        <div><Sparkles size={19} /><span><strong>Plain-language help</strong><small>Ask Duck to compare products</small></span></div>
      </div>
    </section>

    <section className="wrap home-section" aria-labelledby="departments-title">
      <h2 id="departments-title">Shop by department</h2>
      <div className="department-grid">
        {categories.map((category) => {
          const items = products.filter((product) => product.category === category)
          return <Link key={category} href={`/shop?category=${encodeURIComponent(category)}`} className="department-tile">
            <span>{items[0].imageUrl && <Image src={items[0].imageUrl} alt="" fill sizes="180px" />}</span>
            <strong>{category}</strong><small>{items.length} {items.length === 1 ? 'product' : 'products'}</small>
          </Link>
        })}
      </div>
    </section>

    {deals.length > 0 && <section className="wrap home-section" id="deals">
      <div className="home-section-heading"><h2>Top savings</h2><Link href="/shop?deals=1">See all deals <ArrowRight size={14} /></Link></div>
      <div className="product-grid">{deals.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    </section>}

    <section className="wrap home-section" aria-labelledby="budget-title">
      <h2 id="budget-title">Shop by budget</h2>
      <div className="budget-grid">
        {[2000, 5000, 15000, 30000].map((max) => <Link key={max} href={`/shop?max=${max}`}><small>Up to</small><strong>{formatPrice(max)}</strong><span>{products.filter((product) => Number(product.priceAmount) <= max).length} products <ArrowRight size={13} /></span></Link>)}
      </div>
    </section>

    <section className="wrap home-section" id="products">
      <div className="section-heading"><div><p className="eyebrow">THE CATALOG</p><h2>Shop the <em>catalog.</em></h2></div></div>
      <CatalogBrowser products={products} />
    </section>

    <section className="confidence-section" id="how-it-works">
      <div className="wrap">
        <div className="section-heading"><div><p className="eyebrow">HOW ORDERING WORKS</p><h2>Three steps, <em>no guesswork.</em></h2></div></div>
        <div className="confidence-grid">
          <article><span className="confidence-icon"><ShoppingBag size={20} /></span><h3>1. Add to cart</h3><p>Pick your items. Delivery stays KES 500 for the whole order.</p></article>
          <article><span className="confidence-icon"><Smartphone size={20} /></span><h3>2. Pay with M-Pesa</h3><p>Enter your number and approve the prompt with your PIN. We never see it.</p></article>
          <article><span className="confidence-icon"><Truck size={20} /></span><h3>3. Get it delivered</h3><p>Keep your order number. We deliver to the address you give at checkout.</p></article>
        </div>
      </div>
    </section>

    <section className="cta-band" id="support">
      <div className="wrap">
        <div><h2>Not sure which one to get?</h2><p>Tell Duck your budget and what you need it for.</p></div>
        <div className="support-actions"><AskDuckButton /><WhatsAppLink message="Hello Halisi, I need help choosing a product." /><Link href="/shop?deals=1">Browse deals</Link></div>
      </div>
    </section>
  </main>
}
