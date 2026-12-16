'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { StoreProduct, StoreProductVariant } from '@/lib/catalog'

export type CartLine = {
  variantId: string
  slug: string
  productName: string
  variantTitle: string
  imageUrl: string | null
  priceAmount: string
  currencyCode: string
  quantity: number
}

type CartContextValue = {
  items: CartLine[]
  itemCount: number
  subtotal: number
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  addItem: (product: StoreProduct, variant: StoreProductVariant, quantity: number) => void
  setQuantity: (variantId: string, quantity: number) => void
  removeItem: (variantId: string) => void
  clearCart: () => void
}

const storageKey = 'halisi-cart-v1'
const CartContext = createContext<CartContextValue | null>(null)

function readSavedCart(value: string | null): CartLine[] {
  if (!value) return []

  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed) || parsed.length > 20) return []

    return parsed.filter((item): item is CartLine =>
      item &&
      typeof item.variantId === 'string' &&
      typeof item.slug === 'string' &&
      typeof item.productName === 'string' &&
      typeof item.variantTitle === 'string' &&
      (typeof item.imageUrl === 'string' || item.imageUrl === null) &&
      typeof item.priceAmount === 'string' &&
      typeof item.currencyCode === 'string' &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      item.quantity <= 10,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      setItems(readSavedCart(window.localStorage.getItem(storageKey)))
    } catch {
      setItems([])
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    try { window.localStorage.setItem(storageKey, JSON.stringify(items)) } catch {}
  }, [items, ready])

  const addItem = useCallback((product: StoreProduct, variant: StoreProductVariant, quantity: number) => {
    if (!variant.availableForSale || !Number.isInteger(quantity) || quantity < 1) return

    setItems((current) => {
      const existing = current.find((item) => item.variantId === variant.id)
      if (existing) {
        return current.map((item) => item.variantId === variant.id
          ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
          : item)
      }

      return [...current, {
        variantId: variant.id,
        slug: product.slug,
        productName: product.name,
        variantTitle: variant.title,
        imageUrl: variant.imageUrl ?? product.imageUrl,
        priceAmount: variant.priceAmount,
        currencyCode: variant.currencyCode,
        quantity: Math.min(10, quantity),
      }].slice(0, 20)
    })
  }, [])

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1) return
    setItems((current) => current.map((item) => item.variantId === variantId
      ? { ...item, quantity: Math.min(10, quantity) }
      : item))
  }, [])

  const removeItem = useCallback((variantId: string) => {
    setItems((current) => current.filter((item) => item.variantId !== variantId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + Number(item.priceAmount) * item.quantity, 0),
    cartOpen,
    setCartOpen,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }), [items, cartOpen, addItem, setQuantity, removeItem, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider.')
  return context
}
