import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/storefront/product-card'
import type { StoreProduct } from '@/lib/catalog'
import { getProducts } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Search the store | Halisi Brand',
  description: 'Search the current product and price snapshot from Halisi’s Jumia Itel Store listing.',
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams
  const query = q.trim().slice(0, 100)
  if (!query) notFound()

  let products: StoreProduct[] = []
  let catalogError = false
  let catalogCurrencyIssue = false
  try {
    const allProducts = await getProducts()
    products = allProducts.filter((product) => product.currencyCode === 'KES')
    catalogCurrencyIssue = allProducts.length > 0 && products.length === 0
  } catch {
    catalogError = true
  }

  const normalizedQuery = query.toLocaleLowerCase('en')
  const matches = products.filter((product) =>
    `${product.name} ${product.category} ${product.description} ${product.tags.join(' ')}`
      .toLocaleLowerCase('en')
      .includes(normalizedQuery),
  )

  return (
    <main className="wrap search-page">
      <div className="search-page-heading">
        <p className="eyebrow">JUMIA LISTING SNAPSHOT</p>
        <h1>Results for <em>&ldquo;{query}&rdquo;</em></h1>
        <Link href="/">Back to the store</Link>
      </div>
      {catalogError ? (
        <p className="catalog-state" role="status">The saved Jumia listing snapshot is temporarily unavailable.</p>
      ) : catalogCurrencyIssue ? (
        <p className="catalog-state" role="status">The saved catalog snapshot currently contains no KES-priced products.</p>
      ) : matches.length ? (
        <div className="product-grid">{matches.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <p className="catalog-state" role="status">No products in the saved listing snapshot match that search.</p>
      )}
    </main>
  )
}
