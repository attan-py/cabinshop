// Shared domain types for the Cabin shop frontend.

export interface User {
  id: number
  name: string
  email: string
}

export interface Product {
  id: number
  title: string
  description: string
  price: number
  currency: string
  image: string
  images?: string[]
  category: string
  rating: number
  stock: number
  variants?: ProductVariant[]
}

export interface ProductVariant {
  id: number
  label: string
  price: number
}

export interface ProductFilters {
  category: string | null
  minPrice: number | null
  maxPrice: number | null
  minRating: number | null
  search: string
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
}

export interface CartItem {
  productId: number
  title: string
  price: number
  image: string
  qty: number
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface ApiError {
  status: number
  message: string
  details?: unknown
}

export interface Paginated<T> {
  data: T[]
  pagination: Pagination
}
