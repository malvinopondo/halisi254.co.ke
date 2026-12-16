'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Package, ShoppingBag, Star } from 'lucide-react'
import type { StoreProduct } from '@/lib/catalog'
import { formatPrice, isJumiaListing, isPopularProduct, isRealPhoto, savingAmount } from '@/lib/catalog'
import { useCart } from '@/components/storefront/cart-provider'
import { WishlistButton } from '@/components/storefront/wishlist-button'

export function ProductCard({ product, compact = false }: { product: StoreProduct; compact?: boolean }) {
  const { addItem, setCartOpen } = useCart()
  const saving = savingAmount(product)
  const variant = product.variants.find((item) => item.availableForSale)

  return (
    <article className={`product-card ${compact ? 'product-card-compact' : ''}`}>
      <div className="product-media">
        <Link className="product-image" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          {saving > 0 && <span className="save-badge">Save {formatPrice(saving)}</span>}
          {isPopularProduct(product) && <span className="popular-badge"><Star size={11} fill="currentColor" aria-hidden="true" /> Popular pick</span>}
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width: 760px) 46vw, 290px" />
          ) : (
            <span className="product-image-fallback" aria-hidden="true"><Package size={28} /></span>
          )}
          {!isRealPhoto(product.imageUrl) && <span className="product-image-note">Illustration</span>}
        </Link>
        <WishlistButton slug={product.slug} name={product.name} />
      </div>
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <div className="price-row">
          <strong>{formatPrice(product.priceAmount, product.currencyCode)}</strong>
          {saving > 0 && <s>{formatPrice(product.compareAtPriceAmount!, product.currencyCode)}</s>}
        </div>
        <div className="product-card-foot">{isJumiaListing(product) ? 'Price as listed on Jumia' : 'Sold by Halisi'}</div>
        <button type="button" className="product-card-action" disabled={!variant} onClick={() => { if (variant) { addItem(product, variant, 1); setCartOpen(true) } }}>
          <ShoppingBag size={15} aria-hidden="true" /> {variant ? 'Add to cart' : 'Out of stock'}
        </button>
      </div>
    </article>
  )
}
