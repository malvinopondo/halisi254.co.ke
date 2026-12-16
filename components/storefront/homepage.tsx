import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CreditCard, Sparkles, Tag, Truck } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice, savingAmount } from '@/lib/catalog'
import { ProductCard } from '@/components/storefront/product-card'
import { CatalogBrowser } from '@/components/storefront/catalog-browser'
import { AskDuckButton } from '@/components/storefront/ask-duck-button'

export function Homepage({ products }: { products: StoreProduct[] }) {
  const categories = Array.from(new Set(products.map((product) => product.category))).sort()
  const deals = [...products].filter((product) => savingAmount(product) > 0).sort((a, b) => savingAmount(b) - savingAmount(a)).slice(0, 4)
  const tv = products.find((product) => product.category === 'TVs & Home' && product.slug.includes('tv')) ?? products[0]
  const phone = products.find((product) => product.slug === 'itel-p80-rock-black') ?? products[1]

  return <main>
    <section className="shop-hero wrap">
      {tv && <Link className="hero-banner hero-banner-main" href={`/products/${tv.slug}`}>
        <div><p className="eyebrow">TVS &amp; HOME</p><h1>Big screen, sensible price.</h1><p>{tv.name}</p><strong>{formatPrice(tv.priceAmount)}</strong><span className="primary-button">Shop now <ArrowRight size={15} /></span></div>
        <span className="hero-banner-art">{tv.imageUrl && <Image src={tv.imageUrl} alt="" fill priority sizes="(max-width: 760px) 92vw, 420px" />}</span>
      </Link>}
      {phone && <Link className="hero-banner hero-banner-side" href={`/products/${phone.slug}`}>
        <div><p className="eyebrow">PHONES</p><h2>{phone.name}</h2><strong>{formatPrice(phone.priceAmount)}</strong></div>
        <span className="hero-banner-art">{phone.imageUrl && <Image src={phone.imageUrl} alt="" fill priority sizes="(max-width: 760px) 92vw, 380px" />}</span>
      </Link>}
    </section>

    <section className="perks wrap" aria-label="Shopping with Halisi">
      <div><Truck size={20} /><span><strong>KES 500 delivery</strong><small>One flat fee per order</small></span></div>
      <div><CreditCard size={20} /><span><strong>Pay with M-Pesa</strong><small>Approve on your phone</small></span></div>
      <div><Tag size={20} /><span><strong>Clear prices</strong><small>Shown in Kenya shillings</small></span></div>
      <div><Sparkles size={20} /><span><strong>Ask Duck</strong><small>Help comparing products</small></span></div>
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

    <section className="wrap home-section" id="products">
      <h2>All products</h2>
      <CatalogBrowser products={products} />
    </section>

    <section className="support-section wrap" id="support">
      <div><p className="eyebrow">NEED A HAND?</p><h2>Get a clear answer before you buy.</h2><p>Ask Duck to compare products, or read how delivery and payment work.</p></div>
      <div className="support-actions"><AskDuckButton /><Link href="/help">Delivery &amp; payment help</Link></div>
    </section>
  </main>
}
