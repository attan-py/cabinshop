import { http } from './http'
import { MOCK_PRODUCTS } from './mock'
import type { Paginated, Product, ProductFilters } from '@/types'

// When true, the API layer falls back to in-memory mock data if the
// backend request fails. Keeps the app usable without a live API.
const USE_MOCK_FALLBACK = true

interface FetchProductsParams {
  filters?: Partial<ProductFilters>
  page?: number
  pageSize?: number
}

function applyMockFilters(params: FetchProductsParams): Paginated<Product> {
  const { filters = {}, page = 1, pageSize = 8 } = params

  let result = [...MOCK_PRODUCTS]

  if (filters.category) {
    result = result.filter((p) => p.category === filters.category)
  }
  if (typeof filters.minPrice === 'number') {
    result = result.filter((p) => p.price >= (filters.minPrice as number))
  }
  if (typeof filters.maxPrice === 'number') {
    result = result.filter((p) => p.price <= (filters.maxPrice as number))
  }
  if (typeof filters.minRating === 'number') {
    result = result.filter((p) => p.rating >= (filters.minRating as number))
  }
  if (filters.search) {
    const q = filters.search.toLowerCase()
    result = result.filter(
      (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
    )
  }

  const total = result.length
  const start = (page - 1) * pageSize
  const data = result.slice(start, start + pageSize)

  return { data, pagination: { page, pageSize, total } }
}

export async function fetchProducts(params: FetchProductsParams = {}): Promise<Paginated<Product>> {
  try {
    const response = await http.get<Paginated<Product>>('/products', {
      params: {
        page: params.page,
        pageSize: params.pageSize,
        ...params.filters,
      },
    })
    return response.data
  } catch (error) {
    if (USE_MOCK_FALLBACK) {
      return applyMockFilters(params)
    }
    throw error
  }
}

export async function fetchProductById(id: number): Promise<Product> {
  try {
    const response = await http.get<Product>(`/products/${id}`)
    return response.data
  } catch (error) {
    if (USE_MOCK_FALLBACK) {
      const found = MOCK_PRODUCTS.find((p) => p.id === id)
      if (found) return enrichMock(found)
    }
    throw error
  }
}

/** Fetch related products for the detail page (client-loaded per PRD §9.2). */
export async function fetchRelated(id: number, limit = 4): Promise<Product[]> {
  try {
    const response = await http.get<Product[]>(`/products/${id}/related`, {
      params: { limit },
    })
    return response.data
  } catch (error) {
    if (USE_MOCK_FALLBACK) {
      const current = MOCK_PRODUCTS.find((p) => p.id === id)
      if (!current) return []
      return MOCK_PRODUCTS.filter((p) => p.id !== id && p.category === current.category)
        .slice(0, limit)
        .map(enrichMock)
    }
    throw error
  }
}

/** Add gallery images and variants to a mock product for the detail page. */
function enrichMock(p: Product): Product {
  return {
    ...p,
    images: [
      p.image,
      'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=800&q=60',
      'https://images.unsplash.com/photo-1493663284014-480b9b894588?auto=format&fit=crop&w=800&q=60',
    ],
    variants: [
      { id: 1, label: 'Default', price: p.price },
      { id: 2, label: 'Premium', price: Math.round(p.price * 1.2) },
    ],
  }
}

export function getCategories(): string[] {
  return Array.from(new Set(MOCK_PRODUCTS.map((p) => p.category))).sort()
}
