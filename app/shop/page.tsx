import type { Metadata } from 'next'
import { CatalogBrowser } from '@/components/storefront/catalog-browser'
import { getProducts } from '@/lib/catalog'

export const metadata: Metadata = { title: 'Shop all | Halisi Brand' }

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string; deals?: string; saved?: string }> }) {
  const { category, deals, saved } = await searchParams
  const products = await getProducts()
  const title = saved ? 'Saved items' : deals ? 'Deals' : category ?? 'All products'
  return <main className="wrap shop-page">
    <h1>{title}</h1>
    <CatalogBrowser key={`${category}-${deals}-${saved}`} products={products} initial={{ category, deals: Boolean(deals), saved: Boolean(saved) }} />
  </main>
}
