import { Homepage } from '@/components/storefront/homepage'
import { getProducts } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export default async function Page() {
  try {
    const allProducts = await getProducts()
    const products = allProducts.filter((product) => product.currencyCode === 'KES')
    const catalogCurrencyIssue = allProducts.length > 0 && products.length === 0
    return <Homepage products={products} catalogUnavailable={false} catalogCurrencyIssue={catalogCurrencyIssue} />
  } catch {
    return <Homepage products={[]} catalogUnavailable catalogCurrencyIssue={false} />
  }
}
