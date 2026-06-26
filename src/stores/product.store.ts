import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import * as productApi from '@/api/product.api'
import type { Pagination, Product, ProductFilters } from '@/types'
const defaultFilters = (): ProductFilters => ({
  category: null,
  minPrice: null,
  maxPrice: null,
  minRating: null,
  search: '',
})

export const useProductStore = defineStore('product', () => {
  const products = ref<Product[]>([])
  const productDetail = ref<Product | null>(null)
  const related = ref<Product[]>([])
  const filters = ref<ProductFilters>(defaultFilters())
  const pagination = ref<Pagination>({ page: 1, pageSize: 8, total: 0 })
  const loading = ref(false)
  const loadingMore = ref(false)
  const error = ref<string | null>(null)

  // Whether all available pages have been loaded (for infinite scroll).
  const hasMore = computed(() => products.value.length < pagination.value.total)

  async function fetchProducts(page = 1): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const res = await productApi.fetchProducts({
        filters: filters.value,
        page,
        pageSize: pagination.value.pageSize,
      })
      products.value = res.data
      pagination.value = res.pagination
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load products'
    } finally {
      loading.value = false
    }
  }

  // Append the next page of products for infinite scroll (PRD §9.1).
  async function fetchMore(): Promise<void> {
    if (loadingMore.value || !hasMore.value) return
    loadingMore.value = true
    try {
      const nextPage = pagination.value.page + 1
      const res = await productApi.fetchProducts({
        filters: filters.value,
        page: nextPage,
        pageSize: pagination.value.pageSize,
      })
      // De-duplicate by id in case the backend returns overlapping items.
      const existingIds = new Set(products.value.map((p) => p.id))
      const merged = res.data.filter((p) => !existingIds.has(p.id))
      products.value.push(...merged)
      pagination.value = res.pagination
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load more products'
    } finally {
      loadingMore.value = false
    }
  }

  async function fetchProductById(id: number): Promise<void> {
    loading.value = true
    error.value = null
    productDetail.value = null
    related.value = []
    try {
      productDetail.value = await productApi.fetchProductById(id)
      // Load related products client-side (PRD §9.2).
      related.value = await productApi.fetchRelated(id)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load product'
    } finally {
      loading.value = false
    }
  }

  function setFilters(next: Partial<ProductFilters>): void {
    filters.value = { ...filters.value, ...next }
  }

  function resetFilters(): void {
    filters.value = defaultFilters()
  }

  return {
    products,
    productDetail,
    related,
    filters,
    pagination,
    loading,
    loadingMore,
    error,
    hasMore,
    fetchProducts,
    fetchMore,
    fetchProductById,
    setFilters,
    resetFilters,
  }
})
