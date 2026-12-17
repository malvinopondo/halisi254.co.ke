import type { Metadata } from 'next'
import { CatalogBrowser } from '@/components/storefront/catalog-browser'
import { getProducts } from '@/lib/catalog'

export const metadata: Metadata = { title: 'Shop all | Halisi Brand' }

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string; deals?: string; saved?: string; max?: string }> }) {
  const { category, deals, saved, max } = await searchParams
  const products = await getProducts()
  const title = saved ? 'Saved items' : deals ? 'Deals' : category ?? 'All products'
  return <main className="wrap shop-page">
    <h1>{title}</h1>
    <CatalogBrowser key={`${category}-${deals}-${saved}-${max}`} products={products} initial={{ category, deals: Boolean(deals), saved: Boolean(saved), max: [2000, 5000, 15000, 30000].includes(Number(max)) ? Number(max) : 0 }} />
  </main>
}
