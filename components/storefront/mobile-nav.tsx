'use client'

import Link from 'next/link'
import { Heart, Home, LayoutGrid, ShoppingBag, Tag } from 'lucide-react'
import { useCart } from '@/components/storefront/cart-provider'

export function MobileNav() {
  const { itemCount, setCartOpen } = useCart()
  return <nav className="mobile-nav" aria-label="Quick links">
    <Link href="/"><Home size={20} />Home</Link>
    <Link href="/shop"><LayoutGrid size={20} />Shop</Link>
    <Link href="/shop?deals=1"><Tag size={20} />Deals</Link>
    <Link href="/shop?saved=1"><Heart size={20} />Saved</Link>
    <button type="button" onClick={() => setCartOpen(true)}><ShoppingBag size={20} />Cart{itemCount > 0 && <b>{itemCount}</b>}</button>
  </nav>
}
