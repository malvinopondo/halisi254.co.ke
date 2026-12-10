import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetail } from '@/components/storefront/product-detail'
import { getProductByHandle, getProducts } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const product = await getProductByHandle(slug)
    if (!product || product.currencyCode !== 'KES') return { title: 'Product not found | Halisi Brand' }
    return {
      title: `${product.name} | Halisi Brand`,
      description: product.description.slice(0, 160) || `View ${product.name} in Halisi Brand's Jumia listing snapshot.`,
    }
  } catch {
    return { title: 'Product unavailable | Halisi Brand' }
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const [product, allProducts] = await Promise.all([getProductByHandle(slug), getProducts()])
    if (!product || product.currencyCode !== 'KES') notFound()
    const relatedProducts = allProducts.filter((item) => item.currencyCode === 'KES' && item.id !== product.id)
    return <ProductDetail product={product} relatedProducts={relatedProducts} />
  } catch {
    notFound()
  }
}
