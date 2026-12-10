import 'server-only'

import type { StoreProduct, StoreProductVariant } from '@/lib/catalog'

type ShopifyMoney = { amount: string; currencyCode: string }
type ShopifyImage = { url: string; altText: string | null }
type ShopifyVariantNode = {
  id: string
  title: string
  sku: string | null
  availableForSale: boolean
  price: ShopifyMoney
  compareAtPrice: ShopifyMoney | null
  image: ShopifyImage | null
  product?: {
    title: string
    handle: string
    productType: string
    description: string
    featuredImage: ShopifyImage | null
    tags: string[]
  }
}
type ShopifyProductNode = {
  id: string
  title: string
  handle: string
  productType: string
  description: string
  tags: string[]
  availableForSale: boolean
  featuredImage: ShopifyImage | null
  priceRange: { minVariantPrice: ShopifyMoney }
  compareAtPriceRange: { minVariantPrice: ShopifyMoney }
  variants: { nodes: ShopifyVariantNode[] }
}
type GraphQLResponse<T> = { data?: T; errors?: Array<{ message?: string }> }

const PRODUCTS_QUERY = `
  query HalisiProducts @inContext(country: KE) {
    products(first: 100, sortKey: TITLE) {
      nodes {
        id
        title
        handle
        productType
        description
        tags
        availableForSale
        featuredImage { url altText }
        priceRange { minVariantPrice { amount currencyCode } }
        compareAtPriceRange { minVariantPrice { amount currencyCode } }
        variants(first: 100) {
          nodes {
            id
            title
            sku
            availableForSale
            price { amount currencyCode }
            compareAtPrice { amount currencyCode }
            image { url altText }
          }
        }
      }
    }
  }
`

const PRODUCT_QUERY = `
  query HalisiProduct($handle: String!) @inContext(country: KE) {
    product(handle: $handle) {
      id
      title
      handle
      productType
      description
      tags
      availableForSale
      featuredImage { url altText }
      priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount currencyCode } }
      variants(first: 100) {
        nodes {
          id
          title
          sku
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          image { url altText }
        }
      }
    }
  }
`

const VARIANTS_QUERY = `
  query HalisiCheckoutVariants($ids: [ID!]!) @inContext(country: KE) {
    nodes(ids: $ids) {
      ... on ProductVariant {
        id
        title
        sku
        availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        image { url altText }
        product {
          title
          handle
          productType
          description
          featuredImage { url altText }
          tags
        }
      }
    }
  }
`

function getShopifyConfig() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN ?? process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN

  if (!domain || !token) throw new Error('Shopify Storefront API credentials are not configured.')

  const url = new URL(domain.includes('://') ? domain : `https://${domain}`)
  if (url.protocol !== 'https:' || !url.hostname) {
    throw new Error('The Shopify store domain must use HTTPS.')
  }

  return { endpoint: `${url.origin}/api/2026-04/graphql.json`, token }
}

async function shopifyQuery<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const { endpoint, token } = getShopifyConfig()
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8_000),
  })

  if (!response.ok) throw new Error(`Shopify Storefront API returned ${response.status}.`)

  const result = (await response.json()) as GraphQLResponse<T>
  if (result.errors?.length || !result.data) {
    throw new Error('Shopify Storefront API could not return the requested catalog data.')
  }

  return result.data
}

function toVariant(node: ShopifyVariantNode): StoreProductVariant {
  return {
    id: node.id,
    title: node.title,
    priceAmount: node.price.amount,
    compareAtPriceAmount: node.compareAtPrice?.amount ?? null,
    currencyCode: node.price.currencyCode,
    availableForSale: node.availableForSale,
    sku: node.sku,
    imageUrl: node.image?.url ?? null,
  }
}

function toProduct(node: ShopifyProductNode): StoreProduct {
  const variants = node.variants.nodes.map(toVariant)
  const displayVariant = variants.find((variant) => variant.availableForSale) ?? variants[0]
  const compareAtAmount = displayVariant?.compareAtPriceAmount ?? null
  const compareAtPriceAmount = compareAtAmount && Number(compareAtAmount) > Number(displayVariant?.priceAmount)
    ? compareAtAmount
    : null

  return {
    id: node.id,
    slug: node.handle,
    name: node.title,
    category: node.productType || 'Technology',
    description: node.description,
    imageUrl: node.featuredImage?.url ?? null,
    availableForSale: node.availableForSale && variants.some((variant) => variant.availableForSale),
    currencyCode: displayVariant?.currencyCode ?? node.priceRange.minVariantPrice.currencyCode,
    priceAmount: displayVariant?.priceAmount ?? node.priceRange.minVariantPrice.amount,
    compareAtPriceAmount,
    variants,
    tags: node.tags,
  }
}

export async function getProducts(): Promise<StoreProduct[]> {
  const data = await shopifyQuery<{ products: { nodes: ShopifyProductNode[] } }>(PRODUCTS_QUERY)
  return data.products.nodes.map(toProduct)
}

export async function getProductByHandle(handle: string): Promise<StoreProduct | null> {
  const data = await shopifyQuery<{ product: ShopifyProductNode | null }>(PRODUCT_QUERY, { handle })
  return data.product ? toProduct(data.product) : null
}

export async function getCheckoutVariants(ids: string[]): Promise<ShopifyVariantNode[]> {
  const data = await shopifyQuery<{ nodes: Array<ShopifyVariantNode | null> }>(VARIANTS_QUERY, { ids })
  return data.nodes.filter((node): node is ShopifyVariantNode => Boolean(node && node.product))
}
