'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Package, Star } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice, isPopularProduct } from '@/lib/catalog'

export function ProductCard({ product, compact = false }: { product: StoreProduct; compact?: boolean }) {
  const hasDiscount = Boolean(
    product.compareAtPriceAmount && Number(product.compareAtPriceAmount) > Number(product.priceAmount),
  )

  return (
    <article className={`product-card ${compact ? 'product-card-compact' : ''}`}>
      <Link className="product-image" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
        <span className="product-badge">Jumia listing</span>
        {isPopularProduct(product) && <span className="popular-badge"><Star size={11} fill="currentColor" aria-hidden="true" /> Popular pick</span>}
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={`${product.name} — illustrative product image`} fill sizes="(max-width: 760px) 46vw, 280px" />
        ) : (
          <span className="product-image-fallback" aria-hidden="true"><Package size={28} /></span>
        )}
        <span className="product-image-note" aria-hidden="true">Illustrative image</span>
      </Link>
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <div className="price-row">
          <strong>{formatPrice(product.priceAmount, product.currencyCode)}</strong>
          {hasDiscount && product.compareAtPriceAmount && <span className="discount-chip">On sale</span>}
        </div>
        {hasDiscount && product.compareAtPriceAmount && (
          <div className="was-price">Regular price <s>{formatPrice(product.compareAtPriceAmount, product.currencyCode)}</s></div>
        )}
        <div className="product-card-foot">
          <span><span className={`stock-dot ${product.availableForSale ? '' : 'stock-dot-unavailable'}`} />{product.availableForSale ? 'Listed on Jumia' : 'Not listed'}</span>
        </div>
        <Link className="product-card-action" href={`/products/${product.slug}`} aria-label={`View details for ${product.name}`}>
          View details <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
