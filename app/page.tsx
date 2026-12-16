import { Homepage } from '@/components/storefront/homepage'
import { getProducts } from '@/lib/catalog'

export default async function Page() {
  const products = (await getProducts()).filter((product) => product.currencyCode === 'KES')
  return <Homepage products={products} />
}
