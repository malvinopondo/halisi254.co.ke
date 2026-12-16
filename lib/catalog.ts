export type StoreProductVariant = {
  id: string
  title: string
  priceAmount: string
  compareAtPriceAmount: string | null
  currencyCode: string
  availableForSale: boolean
  sku: string | null
  imageUrl: string | null
}

export type StoreProduct = {
  id: string
  slug: string
  name: string
  category: string
  description: string
  imageUrl: string | null
  availableForSale: boolean
  currencyCode: string
  priceAmount: string
  compareAtPriceAmount: string | null
  variants: StoreProductVariant[]
  tags: string[]
}

export function formatPrice(amount: string | number, currencyCode = 'KES') {
  const numericAmount = Number(amount)
  if (!Number.isFinite(numericAmount)) return 'Price unavailable'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 2,
  }).format(numericAmount)
}

import { NEW_PRODUCTS, PRODUCT_PHOTOS } from '@/lib/my-products'

export const JUMIA_LISTING_CAPTURED_AT = '2026-11-26'

function getListingImage(slug: string, category: string) {
  if (slug.includes('it2165') || slug.includes('it2163')) return '/keypad-phone.svg'
  if (slug.includes('buds')) return '/itel-earbuds.webp'
  if (slug.includes('watch')) return '/halisi-watch.webp'
  if (slug.includes('qled-tv')) return '/itel-television.webp'
  if (slug.includes('washing-machine')) return '/itel-washing-machine.webp'
  if (slug.includes('solar-lighting')) return '/itel-solar-lighting.webp'
  if (slug.includes('blender')) return '/itel-kitchen-appliance.webp'
  if (slug.includes('kettle')) return '/itel-kettle.webp'
  if (slug.includes('iron')) return '/itel-steam-iron.webp'
  if (category === 'Personal Care') return '/itel-grooming.webp'
  if (category === 'Phones') return '/smartphone.svg'
  return '/halisi-speaker.webp'
}

const JUMIA_PRODUCTS: StoreProduct[] = ([
  ['itel-a50c-black', 'Itel A50C, 6.6”, 64GB + 6GB RAM, Black', 'Phones', '9847', '12000', '64GB storage, 6GB listed RAM, dual SIM, 4000mAh battery, fingerprint and face unlock.'],
  ['itel-p80-rock-black', 'Itel P80 6.7”, 128GB + 8GB RAM, Rock Black', 'Phones', '16345', null, '128GB storage, 8GB listed RAM, 7000mAh battery, dual SIM and 4.5G.'],
  ['itel-a100c-black', 'Itel A100C 4G, 6.6”, 2GB RAM + 64GB, Black', 'Phones', '10516', '11000', '4G dual-SIM phone with 64GB storage and a 5000mAh battery.'],
  ['itel-fit-o18b-watch', 'Itel Smart Watch Fit O18B, 2.01” HD', 'Wearables', '1199', '2800', 'Bluetooth calling, fitness tracking, IP68 water resistance and a 300mAh battery.'],
  ['itel-it2165-black', 'Itel IT2165 Dual SIM Phone, Black', 'Phones', '878', '1500', 'Feature phone with a 1000mAh battery and wireless FM.'],
  ['itel-it2163-black', 'Itel IT2163 1.8” Kabambe Phone, Black', 'Phones', '928', '1000', 'Compact feature phone with a 1.8-inch display and 1000mAh battery.'],
  ['itel-it2165-blue', 'Itel IT2165 Dual SIM Phone, Blue', 'Phones', '878', '1000', 'Feature phone with a 1000mAh battery and wireless FM.'],
  ['itel-budsplay-earbuds', 'Itel TWS BudsPlay Earbuds', 'Audio', '1199', '5000', 'Four-mic ENC calls, 45ms low-latency gaming mode and 360-degree bass.'],
  ['itel-43-qled-tv', 'Itel 43-inch QLED Smart TV, Android 14', 'TVs & Home', '18699', '31781', '43-inch Full HD frameless television with Bluetooth, Wi-Fi, Netflix, YouTube and a listed one-year limited warranty.'],
  ['itel-blender-m1s', 'Itel Blender M1S, 1.8L', 'TVs & Home', '2094', '4000', 'Six stainless-steel blades, copper rotor motor, 1.8L jar and grinding cup.'],
  ['itel-p80-green', 'Itel P80 6.7”, 128GB + 8GB RAM, Green', 'Phones', '15671', '20000', '128GB storage, 8GB listed RAM, 7000mAh battery, dual SIM and 4.5G.'],
  ['itel-ixqg80-washing-machine', 'Itel 8kg Drum Washing Machine IXQG80-AN', 'TVs & Home', '29999', '40000', '8kg drum washing machine in grey; the listing notes a one-year warranty.'],
  ['itel-budsair-5-black', 'Itel TWS BudsAir 5, Black', 'Audio', '1199', '3000', 'Deep-bass earbuds with 13.22mm drivers and up to 32 hours listed playtime.'],
  ['itel-hair-clipper-classic-2-pro', 'Itel Hair Clipper Classic 2 Pro IHC-33Pro', 'Personal Care', '1495', '3500', '7000RPM motor, LED display, Type-C charging and up to 240 minutes listed runtime.'],
  ['itel-city-200-black', 'Itel City 200 4G, 128GB, Black', 'Phones', '15700', '17000', '6.78-inch display, 4GB RAM, 128GB storage, 5200mAh battery and dual SIM.'],
  ['itel-hair-clipper-ihc-38', 'Itel Multi-function Smart Hair Clipper IHC-38', 'Personal Care', '1369', '3000', 'Digital display, adjustable taper lever and Type-C fast charging.'],
  ['itel-smart-hair-clipper-6500rpm', 'Itel Multi-function Smart Hair Clipper, 6500RPM', 'Personal Care', '1699', '3600', 'Rechargeable clipper with 2000mAh battery and Type-C fast charging.'],
  ['itel-easy-steam-iron-ei03v', 'Itel Easy Steam Compact Iron EI-03V', 'TVs & Home', '1999', null, 'Compact ceramic steam iron with fast heat-up.'],
  ['itel-32-qled-tv', 'Itel 32-inch QLED Smart TV, Android 14', 'TVs & Home', '11599', '28978', '32-inch QLED smart television with Bluetooth, screen casting and MovieBox.'],
  ['itel-budsgo-earbuds', 'Itel BudsGo True Wireless Earbuds', 'Audio', '999', '2900', 'True wireless earbuds with 13mm drivers and up to 24 hours listed total playtime.'],
  ['itel-solar-lighting-isls-002b', 'Itel Solar Lighting System ISLS-002B', 'TVs & Home', '3400', '7000', '7200mAh battery, two 3W LED bulbs, FM radio, Bluetooth and USB charging.'],
  ['itel-city-200-titanium', 'Itel City 200 4G, 128GB, Titanium', 'Phones', '15052', '18000', '6.78-inch display, 4GB RAM, 128GB storage, 5200mAh battery and dual SIM.'],
  ['itel-shaver-iss-13-blue', 'Itel 3-in-1 Rechargeable Smart Shaver ISS-13, Blue', 'Personal Care', '1299', '1700', 'Three-in-one clipper, nose trimmer and shaver.'],
  ['itel-a300c-black', 'Itel A300C, 64GB + 8GB RAM, Black', 'Phones', '11548', '14000', '6.6-inch dual-SIM phone with 64GB storage and 8GB listed RAM.'],
  ['itel-electric-kettle-17l', 'Itel 1.7L Electric Kettle, Silvery White', 'TVs & Home', '2015', '3600', '2000W fast heating, dry-boil protection and double-layer kettle design.'],
  ['itel-a300c-silver', 'Itel A300C, 64GB + 8GB RAM, Silver', 'Phones', '11548', '14000', '6.6-inch dual-SIM phone with 64GB storage and 8GB listed RAM.'],
] as [string, string, string, string, string | null, string][]).map(([slug, name, category, priceAmount, compareAtPriceAmount, description]) => {
  const id = `jumia-${slug}`
  const variant: StoreProductVariant = {
    id,
    title: 'Standard',
    priceAmount,
    compareAtPriceAmount,
    currencyCode: 'KES',
    availableForSale: true,
    sku: null,
    imageUrl: getListingImage(slug, category),
  }

  return {
    id,
    slug,
    name,
    category,
    description: `${description} Public Jumia listing; Halisi direct-store inventory and warranty terms have not been independently verified.`,
    imageUrl: getListingImage(slug, category),
    availableForSale: true,
    currencyCode: 'KES',
    priceAmount,
    compareAtPriceAmount,
    variants: [variant],
    tags: ['Itel', 'Jumia Itel Store', 'Jumia-listed', category],
  }
})

const ADDED_PRODUCTS: StoreProduct[] = NEW_PRODUCTS.map((item) => {
  const id = `jumia-${item.slug}`
  const imageUrl = item.photo ?? '/placeholder.svg'
  const price = String(item.price)
  const was = item.wasPrice ? String(item.wasPrice) : null
  return {
    id, slug: item.slug, name: item.name, category: item.category, description: item.description,
    imageUrl, availableForSale: item.inStock, currencyCode: 'KES', priceAmount: price, compareAtPriceAmount: was,
    variants: [{ id, title: 'Standard', priceAmount: price, compareAtPriceAmount: was, currencyCode: 'KES', availableForSale: item.inStock, sku: null, imageUrl }],
    tags: ['Halisi', item.category],
  }
})

const ALL_PRODUCTS: StoreProduct[] = [...ADDED_PRODUCTS, ...JUMIA_PRODUCTS].map((product) => {
  const photo = PRODUCT_PHOTOS[product.slug]
  return photo ? { ...product, imageUrl: photo, variants: product.variants.map((variant) => ({ ...variant, imageUrl: photo })) } : product
})

export function isJumiaListing(product: StoreProduct): boolean {
  return product.tags.includes('Jumia-listed')
}

export function isRealPhoto(imageUrl: string | null): boolean {
  return Boolean(imageUrl?.startsWith('/products/'))
}

export function savingAmount(product: StoreProduct): number {
  return Math.max(0, Number(product.compareAtPriceAmount ?? 0) - Number(product.priceAmount))
}

export async function getProducts(): Promise<StoreProduct[]> {
  return ALL_PRODUCTS
}

const POPULAR_PRODUCT_SLUGS = new Set(['itel-p80-rock-black', 'itel-budsplay-earbuds', 'itel-43-qled-tv'])

export function isPopularProduct(product: StoreProduct): boolean {
  return POPULAR_PRODUCT_SLUGS.has(product.slug)
}

export function getProductByHandle(handle: string): StoreProduct | null {
  return ALL_PRODUCTS.find((product) => product.slug === handle) ?? null
}

export function getProductByVariantId(id: string): { product: StoreProduct; variant: StoreProductVariant } | null {
  for (const product of ALL_PRODUCTS) {
    const variant = product.variants.find((item) => item.id === id)
    if (variant) return { product, variant }
  }
  return null
}
