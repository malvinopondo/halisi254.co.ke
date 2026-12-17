'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react'
import { formatPrice } from '@/lib/catalog'
import { useCart } from '@/components/storefront/cart-provider'
import { CartAddOns } from '@/components/storefront/cart-add-ons'
import { WhatsAppLink } from '@/components/storefront/whatsapp-link'
import { CheckoutButton } from '@/components/storefront/checkout-button'

export function StorefrontHeader() {
  const { items, itemCount, subtotal, cartOpen, setCartOpen, setQuantity, removeItem } = useCart()

  useEffect(() => {
    if (!cartOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [cartOpen, setCartOpen])

  const currencyCode = items[0]?.currencyCode ?? 'KES'

  return <>
    <div className="announcement"><span>Flat KES 500 delivery in Kenya · Prices in KES</span></div>
    <header className="site-header">
      <div className="wrap header-main">
        <Link className="wordmark" href="/" aria-label="Halisi Brand home">
          <span>halis<span className="wordmark-last-i">i</span></span><small>GOOD TECH. NO GUESSWORK.</small>
        </Link>
        <form className="search-box" action="/search" method="get" role="search">
          <Search size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor="store-search">Search products</label>
          <input id="store-search" type="search" name="q" placeholder="Search phones, TVs, earbuds…" maxLength={100} />
          <button type="submit">Search</button>
        </form>
        <div className="header-actions">
          <button className="icon-button cart-trigger" type="button" aria-label={`Open cart, ${itemCount} items`} aria-haspopup="dialog" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={19} /><span>Cart</span><b>{itemCount}</b>
          </button>
        </div>
      </div>
      <nav className="category-nav" aria-label="Main navigation">
        <div className="wrap category-nav-inner">
          <Link href="/shop">All departments</Link>
          {['Phones', 'TVs & Home', 'Audio', 'Wearables', 'Personal Care'].map((name) => <Link key={name} href={`/shop?category=${encodeURIComponent(name)}`}>{name}</Link>)}
          <Link className="nav-deal" href="/shop?deals=1">Deals</Link>
          <Link href="/help">Help</Link>
        </div>
      </nav>
    </header>

    {cartOpen && <div className="drawer-backdrop" onClick={(event) => event.target === event.currentTarget && setCartOpen(false)}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer-heading">
          <div><p className="eyebrow">YOUR CART</p><h2 id="cart-title">Cart <span>({itemCount})</span></h2></div>
          <button className="icon-button" type="button" aria-label="Close cart" onClick={() => setCartOpen(false)}><X size={19} /></button>
        </div>
        <div className="cart-trust"><ShoppingBag size={16} /> Prices are checked again at checkout.</div>
        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-bag"><ShoppingBag /></div>
            <h3>Your cart is empty</h3>
            <p>Browse the store to add a product.</p>
            <Link className="primary-button" href="/shop" onClick={() => setCartOpen(false)}>Browse products <ArrowRight size={15} /></Link>
          </div>
        ) : <>
          <div className="cart-lines" aria-label="Cart items">
            {items.map((item) => <article className="cart-line" key={item.variantId}>
              <Link className="cart-line-image" href={`/products/${item.slug}`} onClick={() => setCartOpen(false)}>
                {item.imageUrl ? <Image src={item.imageUrl} alt="" fill sizes="72px" /> : <ShoppingBag size={20} aria-hidden="true" />}
              </Link>
              <div className="cart-line-copy">
                <Link href={`/products/${item.slug}`} onClick={() => setCartOpen(false)}>{item.productName}</Link>
                {!['Default Title', 'Standard'].includes(item.variantTitle) && <small>{item.variantTitle}</small>}
                <strong>{formatPrice(item.priceAmount, item.currencyCode)}</strong>
                <div className="cart-line-actions">
                  <div className="quantity-stepper" aria-label={`Quantity for ${item.productName}`}>
                    <button type="button" aria-label={`Decrease quantity of ${item.productName}`} onClick={() => item.quantity === 1 ? removeItem(item.variantId) : setQuantity(item.variantId, item.quantity - 1)}>{item.quantity === 1 ? <Trash2 size={12} /> : <Minus size={12} />}</button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button type="button" aria-label={`Increase quantity of ${item.productName}`} disabled={item.quantity >= 10} onClick={() => setQuantity(item.variantId, item.quantity + 1)}><Plus size={12} /></button>
                  </div>
                  <button className="remove-line" type="button" onClick={() => removeItem(item.variantId)}>Remove</button>
                </div>
              </div>
              <strong className="cart-line-total">{formatPrice(Number(item.priceAmount) * item.quantity, item.currencyCode)}</strong>
            </article>)}
          </div>
          <CartAddOns />
          <div className="cart-summary">
            <div><span>Subtotal</span><strong>{formatPrice(subtotal, currencyCode)}</strong></div>
            <div><span>Flat-rate delivery</span><strong>{formatPrice('500', currencyCode)}</strong></div>
            <div><span>Estimated total</span><strong>{formatPrice(subtotal + 500, currencyCode)}</strong></div>
            <p>Delivery is KES 500 per order.</p>
            <CheckoutButton items={items} />
            <WhatsAppLink label="Order on WhatsApp instead" message={`Hello Halisi, I would like to order:\n${items.map((item) => `${item.quantity} x ${item.productName}`).join('\n')}\nTotal with delivery: ${formatPrice(subtotal + 500, currencyCode)}`} />
          </div>
        </>}
        <p className="drawer-footnote">You approve payment on your own phone. We never see your M-Pesa PIN.</p>
      </aside>
    </div>}
  </>
}
