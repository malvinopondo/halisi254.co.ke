'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowLeft, Check, ChevronRight, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice, isPopularProduct } from '@/lib/catalog'
import { useCart } from '@/components/storefront/cart-provider'
import { ProductCard } from '@/components/storefront/product-card'

export function ProductDetail({ product, relatedProducts }: { product: StoreProduct; relatedProducts: StoreProduct[] }) {
  const availableVariant = product.variants.find((variant) => variant.availableForSale) ?? product.variants[0]
  const [variantId, setVariantId] = useState(availableVariant?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem, setCartOpen } = useCart()
  const variant = useMemo(() => product.variants.find((item) => item.id === variantId) ?? availableVariant, [product.variants, variantId, availableVariant])
  const imageUrl = variant?.imageUrl ?? product.imageUrl
  const priceAmount = variant?.priceAmount ?? product.priceAmount
  const currencyCode = variant?.currencyCode ?? product.currencyCode
  const compareAtPrice = variant?.compareAtPriceAmount
  const canBuy = Boolean(product.availableForSale && variant?.availableForSale)

  function addToCart(openCart = false) {
    if (!variant || !canBuy) return
    addItem(product, variant, quantity)
    setAdded(true)
    if (openCart) setCartOpen(true)
  }

  return <main className="product-page">
    <div className="wrap product-breadcrumb"><Link href="/"><ArrowLeft size={15} /> All products</Link><ChevronRight size={14} /><span>{product.category}</span><ChevronRight size={14} /><strong>{product.name}</strong></div>
    <section className="wrap product-main-grid">
      <div className="product-gallery">
        <div className="gallery-main">
          {imageUrl ? <Image src={imageUrl} alt={`${product.name} — illustrative product image`} fill priority sizes="(max-width: 760px) 92vw, 48vw" /> : <div className="product-image-fallback" aria-hidden="true"><ShoppingBag size={36} /></div>}
          <span className="gallery-caption">Illustrative image · exact model appearance may vary</span>
        </div>
      </div>
      <div className="product-detail-copy">
        <div className="product-eyebrow"><span>{product.category}</span>{variant?.sku && <><span>·</span><span>SKU {variant.sku}</span></>}</div>
        {isPopularProduct(product) && <span className="detail-popular-badge"><Star size={13} fill="currentColor" aria-hidden="true" /> Popular pick</span>}
        <h1>{product.name}</h1>
        <p className="detail-description">{product.description || 'Product details have not been added yet.'}</p>
        <div className="detail-price-card">
          <div className="detail-prices"><strong>{formatPrice(priceAmount, currencyCode)}</strong>{compareAtPrice && Number(compareAtPrice) > Number(priceAmount) && <s>{formatPrice(compareAtPrice, currencyCode)}</s>}</div>
          <p>Observed on Jumia Itel Store on 26 November 2026. This snapshot may change and is not a live marketplace feed.</p>
          <div className="payment-row"><span><ShieldCheck size={14} /> Stripe-hosted payment</span><span><Check size={14} /> No card details stored here</span></div>
        </div>
        <div className="stock-row"><span className={`stock-pulse ${canBuy ? '' : 'stock-pulse-unavailable'}`} /><strong>{canBuy ? 'Listed on Jumia' : 'Not listed'}</strong><span>Jumia listing does not confirm Halisi direct-store stock.</span></div>
        {product.variants.length > 1 && <div className="option-group">
          <label className="option-label" htmlFor="variant-select"><strong>Choose an option</strong><span>{variant?.title}</span></label>
          <select id="variant-select" className="variant-select" value={variantId} onChange={(event) => { setVariantId(event.target.value); setAdded(false) }}>
            {product.variants.map((option) => <option key={option.id} value={option.id} disabled={!option.availableForSale}>{option.title}{option.availableForSale ? '' : ' — unavailable'}</option>)}
          </select>
        </div>}
        <div className="delivery-card"><div className="delivery-icon"><Truck size={18} /></div><div><strong>Flat-rate delivery: KES 500</strong><p>One delivery fee applies per order. Checkout remains paused until Halisi confirms direct-store stock.</p></div></div>
        <div className="buy-row">
          <div className="quantity-stepper" aria-label="Quantity">
            <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={14} /></button>
            <span aria-live="polite">{quantity}</span>
            <button type="button" aria-label="Increase quantity" disabled={quantity >= 10} onClick={() => setQuantity((value) => Math.min(10, value + 1))}><Plus size={14} /></button>
          </div>
          <button className="primary-button add-button" type="button" disabled={!canBuy} onClick={() => addToCart()}><ShoppingBag size={16} />{added ? 'Added to cart' : canBuy ? 'Add to cart' : 'Unavailable'}</button>
        </div>
        {canBuy && <button className="buy-now-button" type="button" onClick={() => addToCart(true)}><ShieldCheck size={15} /> Review cart and delivery</button>}
        <div className="detail-trust"><span><Check /> Jumia listing snapshot</span><span><ShieldCheck /> Stripe-hosted checkout</span><span><Truck /> KES 500 flat delivery</span></div>
      </div>
    </section>
    <section className="wrap product-information" id="details">
      <div className="information-tabs"><span className="active">Product details</span><span>Delivery &amp; warranty</span></div>
      <div className="information-panel"><div><p className="eyebrow">FROM THE JUMIA LISTING</p><h2>Know what&apos;s included.</h2><p>{product.description || 'The store has not published a description for this product yet.'}</p></div><div className="promise-list"><span><Check /> Product details come from a Jumia listing snapshot.</span><span><Check /> Prices are validated against the server-side snapshot at checkout.</span><span><Check /> Direct-store stock, warranty and delivery terms will be shown once confirmed.</span></div></div>
    </section>
    {relatedProducts.length > 0 && <section className="wrap related-products"><div className="section-heading"><div><p className="eyebrow">MORE FROM THE CATALOG</p><h2>Explore <em>related tech.</em></h2></div><Link href="/#products">View all products <ChevronRight size={15} /></Link></div><div className="product-grid">{relatedProducts.slice(0, 4).map((item) => <ProductCard key={item.id} product={item} compact />)}</div></section>}
  </main>
}
