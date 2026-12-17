'use client'

import Image from 'next/image'
import { Plus } from 'lucide-react'
import { formatPrice, getProductByVariantId, getProductByHandle, savingAmount } from '@/lib/catalog'
import { useCart } from '@/components/storefront/cart-provider'

const ADD_ONS = ['itel-budsgo-earbuds', 'itel-fit-o18b-watch', 'itel-electric-kettle-17l']

export function CartAddOns() {
  const { items, addItem } = useCart()
  const saved = items.reduce((sum, item) => {
    const listing = getProductByVariantId(item.variantId)
    return sum + (listing ? savingAmount(listing.product) * item.quantity : 0)
  }, 0)
  const suggestions = ADD_ONS.map(getProductByHandle)
    .filter((product) => product !== null)
    .filter((product) => product.availableForSale && !items.some((item) => item.slug === product.slug))
    .slice(0, 2)

  return <div className="cart-extras">
    {saved > 0 && <p className="cart-saving">You save {formatPrice(saved)} on this order</p>}
    {suggestions.length > 0 && <><strong>Add more, same delivery fee</strong>
      {suggestions.map((product) => <div className="cart-add-on" key={product.id}>
        <span>{product.imageUrl && <Image src={product.imageUrl} alt="" fill sizes="44px" />}</span>
        <div>{product.name}<small>{formatPrice(product.priceAmount)}</small></div>
        <button type="button" aria-label={`Add ${product.name}`} onClick={() => addItem(product, product.variants[0], 1)}><Plus size={15} /></button>
      </div>)}
    </>}
  </div>
}
