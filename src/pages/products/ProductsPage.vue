<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ShopLayout from '@/layouts/ShopLayout.vue'
import ProductCard from '@/components/ProductCard.vue'
import SkeletonCard from '@/components/SkeletonCard.vue'
import { useProductStore } from '@/stores/product.store'
import { getCategories } from '@/api/product.api'
import { useAnime } from '@/composables/useAnime'
import { useSeo } from '@/composables/useSeo'
import { useInfiniteScroll } from '@/composables/useInfiniteScroll'

const products = useProductStore()
const route = useRoute()
const router = useRouter()
const categories = getCategories()
const { fadeInUp } = useAnime()
const gridRef = ref<HTMLElement | null>(null)
const sentinelRef = ref<HTMLElement | null>(null)

useSeo({
  title: 'Products',
  description: 'Browse the full Cabin collection. Filter by category, price and rating.',
})

// --- URL <-> filter sync (PRD §9.1: filter state reflected in URL query params) ---
function readFiltersFromQuery(): void {
  const q = route.query
  products.setFilters({
    category: typeof q.category === 'string' ? q.category : null,
    minPrice: q.minPrice ? Number(q.minPrice) : null,
    maxPrice: q.maxPrice ? Number(q.maxPrice) : null,
    minRating: q.minRating ? Number(q.minRating) : null,
    search: typeof q.q === 'string' ? q.q : '',
  })
}

function writeFiltersToQuery(): void {
  const f = products.filters
  const query: Record<string, string> = {}
  if (f.category) query.category = f.category
  if (f.minPrice != null) query.minPrice = String(f.minPrice)
  if (f.maxPrice != null) query.maxPrice = String(f.maxPrice)
  if (f.minRating != null) query.minRating = String(f.minRating)
  if (f.search) query.q = f.search
  router.replace({ query })
}

async function load(page = 1): Promise<void> {
  await products.fetchProducts(page)
  if (gridRef.value) {
    fadeInUp(gridRef.value.querySelectorAll('[data-card]'), 50)
  }
}

function applyCategory(category: string | null): void {
  products.setFilters({ category })
  writeFiltersToQuery()
  void load(1)
}

function applyRating(rating: number | null): void {
  products.setFilters({ minRating: rating })
  writeFiltersToQuery()
  void load(1)
}

function applyPriceRange(min: number | null, max: number | null): void {
  products.setFilters({ minPrice: min, maxPrice: max })
  writeFiltersToQuery()
  void load(1)
}

function clearAll(): void {
  products.resetFilters()
  writeFiltersToQuery()
  void load(1)
}

// React to browser back/forward navigation.
watch(
  () => route.query,
  () => {
    readFiltersFromQuery()
    void load(1)
  },
)

// Infinite scroll: load next batch when sentinel enters viewport.
useInfiniteScroll(sentinelRef, () => {
  if (products.hasMore && !products.loading && !products.loadingMore) {
    void products.fetchMore()
  }
})

onMounted(() => {
  readFiltersFromQuery()
  void load(1)
})
</script>

<template>
  <ShopLayout>
    <!-- Sidebar filters -->
    <template #sidebar>
      <div class="space-y-8">
        <div>
          <h3
            class="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
          >
            Category
          </h3>
          <ul class="space-y-1">
            <li>
              <button
                class="w-full rounded-md px-3 py-2 text-left text-sm transition-colors"
                :class="
                  !products.filters.category
                    ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                "
                @click="applyCategory(null)"
              >
                All
              </button>
            </li>
            <li v-for="cat in categories" :key="cat">
              <button
                class="w-full rounded-md px-3 py-2 text-left text-sm transition-colors"
                :class="
                  products.filters.category === cat
                    ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                "
                @click="applyCategory(cat)"
              >
                {{ cat }}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3
            class="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
          >
            Price range
          </h3>
          <div class="flex items-center gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min"
              :value="products.filters.minPrice ?? ''"
              class="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              @change="
                applyPriceRange(
                  Number(($event.target as HTMLInputElement).value) || null,
                  products.filters.maxPrice,
                )
              "
            />
            <span class="text-gray-400">–</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              :value="products.filters.maxPrice ?? ''"
              class="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              @change="
                applyPriceRange(
                  products.filters.minPrice,
                  Number(($event.target as HTMLInputElement).value) || null,
                )
              "
            />
          </div>
        </div>

        <div>
          <h3
            class="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
          >
            Minimum rating
          </h3>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="r in [4, 4.5]"
              :key="r"
              class="rounded-full border px-3 py-1 text-sm transition-colors"
              :class="
                products.filters.minRating === r
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
              "
              @click="applyRating(products.filters.minRating === r ? null : r)"
            >
              {{ r }}★ &up
            </button>
          </div>
        </div>

        <button
          class="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          @click="clearAll"
        >
          Clear filters
        </button>
      </div>
    </template>

    <!-- Product grid -->
    <div>
      <h1 class="mb-6 text-3xl font-bold text-gray-900 dark:text-white">Products</h1>

      <div v-if="products.loading" class="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <SkeletonCard v-for="i in 6" :key="i" />
      </div>

      <p
        v-else-if="products.products.length === 0"
        class="py-20 text-center text-gray-500 dark:text-gray-400"
      >
        No products match your filters.
      </p>

      <template v-else>
        <div ref="gridRef" class="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <div v-for="product in products.products" :key="product.id" data-card>
            <ProductCard :product="product" />
          </div>
        </div>

        <!-- Infinite scroll sentinel + skeleton loaders -->
        <div ref="sentinelRef" class="mt-8 flex justify-center py-6">
          <BaseSpinner v-if="products.loadingMore" :size="32" />
        </div>

        <p
          v-if="!products.hasMore && products.products.length"
          class="mt-4 text-center text-sm text-gray-500 dark:text-gray-400"
        >
          You've reached the end — {{ products.pagination.total }} products total
        </p>
        <p
          v-else-if="products.products.length"
          class="mt-4 text-center text-sm text-gray-500 dark:text-gray-400"
        >
          Showing {{ products.products.length }} of {{ products.pagination.total }} products
        </p>
      </template>
    </div>
  </ShopLayout>
</template>
