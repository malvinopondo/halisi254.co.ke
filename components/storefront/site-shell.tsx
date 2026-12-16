'use client'

import type { ReactNode } from 'react'
import { CartProvider } from '@/components/storefront/cart-provider'
import { StorefrontHeader } from '@/components/storefront/storefront-header'
import { SiteFooter } from '@/components/storefront/site-footer'
import { MobileNav } from '@/components/storefront/mobile-nav'
import { DuckAssistant } from '@/components/storefront/duck-assistant'

export function SiteShell({ children }: { children: ReactNode }) {
  return <CartProvider>
    <StorefrontHeader />
    {children}
    <SiteFooter />
    <MobileNav />
    <DuckAssistant />
  </CartProvider>
}
