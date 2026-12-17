'use client'

import { useState } from 'react'
import type { StoreProduct } from '@/lib/catalog'
import { savingAmount } from '@/lib/catalog'
import { ProductCard } from '@/components/storefront/product-card'
import { useSaved } from '@/components/storefront/wishlist-button'

export type ShopFilters = { category?: string; deals?: boolean; saved?: boolean; max?: number }

export function CatalogBrowser({ products, initial = {} }: { products: StoreProduct[]; initial?: ShopFilters }) {
  const categories = Array.from(new Set(products.map((product) => product.category))).sort()
  const [category, setCategory] = useState(initial.category ?? 'All')
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(initial.max ?? 0)
  const [deals, setDeals] = useState(Boolean(initial.deals))
  const [savedOnly, setSavedOnly] = useState(Boolean(initial.saved))
  const saved = useSaved()

  const visible = products.filter((product) =>
    (category === 'All' || product.category === category) &&
    (!maxPrice || Number(product.priceAmount) <= maxPrice) &&
    (!deals || savingAmount(product) > 0) &&
    (!savedOnly || saved.includes(product.slug)))

  if (sort === 'low') visible.sort((a, b) => Number(a.priceAmount) - Number(b.priceAmount))
  if (sort === 'high') visible.sort((a, b) => Number(b.priceAmount) - Number(a.priceAmount))
  if (sort === 'saving') visible.sort((a, b) => savingAmount(b) - savingAmount(a))

  function reset() { setCategory('All'); setMaxPrice(0); setDeals(false); setSavedOnly(false) }

  return <>
    <div className="catalog-filters" aria-label="Filter by department">
      {['All', ...categories].map((name) => <button key={name} type="button" className={category === name ? 'catalog-filter active' : 'catalog-filter'} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
    </div>
    <div className="catalog-tools">
      <span aria-live="polite">{visible.length} {visible.length === 1 ? 'product' : 'products'}</span>
      <label><input type="checkbox" checked={deals} onChange={(event) => setDeals(event.target.checked)} /> Deals only</label>
      <label><input type="checkbox" checked={savedOnly} onChange={(event) => setSavedOnly(event.target.checked)} /> Saved</label>
      <select aria-label="Maximum price" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))}>
        <option value={0}>Any price</option><option value={2000}>Up to KES 2,000</option><option value={5000}>Up to KES 5,000</option><option value={15000}>Up to KES 15,000</option><option value={30000}>Up to KES 30,000</option>
      </select>
      <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
        <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="saving">Biggest saving</option>
      </select>
    </div>
    {visible.length > 0
      ? <div className="product-grid">{visible.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      : <div className="catalog-state" role="status"><strong>No products match these filters</strong><button type="button" className="primary-button" onClick={reset}>Clear filters</button></div>}
  </>
}
