// ADD YOUR OWN PRODUCTS AND PHOTOS HERE. You do not need to edit any other file.

type NewProduct = {
  slug: string // unique, lowercase letters, numbers and dashes only
  name: string
  category: 'Phones' | 'Audio' | 'Wearables' | 'TVs & Home' | 'Personal Care' | (string & {})
  price: number // KES
  wasPrice?: number // only if you really sold it at this price
  description: string
  photo?: string // e.g. '/products/my-item.jpg' (file goes in public/products/)
  inStock: boolean
}

export const NEW_PRODUCTS: NewProduct[] = [
  // Copy this block, remove the // marks and fill it in:
  // {
  //   slug: 'brand-model-colour',
  //   name: 'Brand Model, Colour',
  //   category: 'Audio',
  //   price: 1500,
  //   description: 'What it is and what is in the box.',
  //   photo: '/products/brand-model-colour.jpg',
  //   inStock: true,
  // },
]

// Replace an illustration with your own photo: 'product-slug': '/products/file.jpg'
// The slug is the last part of the product page address.
export const PRODUCT_PHOTOS: Record<string, string> = {
  // 'itel-a50c-black': '/products/itel-a50c-black.jpg',
}
