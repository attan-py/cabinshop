<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import ProductCard from '@/components/ProductCard.vue'
import BaseSpinner from '@/components/BaseSpinner.vue'
import { useProductStore } from '@/stores/product.store'
import { getCategories } from '@/api/product.api'
import { useGridReveal } from '@/composables/useGridReveal'
import { useSeo } from '@/composables/useSeo'

const products = useProductStore()
const gridRef = ref<HTMLElement | null>(null)
const categories = getCategories()

useGridReveal(gridRef)

useSeo({
  title: 'Home',
  description:
    'Thoughtfully made goods for the modern cabin. Discover furniture, textiles, lighting and more.',
})

onMounted(async () => {
  await products.fetchProducts(1)
})
</script>

<template>
  <DefaultLayout>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gray-900 text-white">
      <img
        src="https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1600&q=70"
        alt="Cabin in the woods"
        class="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <div class="relative mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
        <h1 class="max-w-2xl text-4xl font-extrabold tracking-tight sm:text-6xl">
          Goods made for the modern cabin.
        </h1>
        <p class="mt-6 max-w-xl text-lg text-gray-200">
          Hand-crafted furniture, textiles and essentials — built to last, designed to love.
        </p>
        <RouterLink
          to="/products"
          class="mt-8 inline-block rounded-md bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
        >
          Shop the collection
        </RouterLink>
      </div>
    </section>

    <!-- Category quick-links -->
    <section class="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 class="mb-6 text-center text-2xl font-bold text-gray-900 dark:text-white">
          Shop by category
        </h2>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <RouterLink
            v-for="cat in categories"
            :key="cat"
            :to="{ path: '/products', query: { category: cat } }"
            class="group rounded-xl border border-gray-200 p-6 text-center transition-all hover:border-indigo-600 hover:shadow-md dark:border-gray-800"
          >
            <span
              class="block text-sm font-semibold text-gray-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400"
            >
              {{ cat }}
            </span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Featured products -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-8 flex items-end justify-between">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white">Featured products</h2>
        <RouterLink
          to="/products"
          class="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          View all →
        </RouterLink>
      </div>

      <div v-if="products.loading" class="flex justify-center py-16">
        <BaseSpinner :size="40" />
      </div>

      <div v-else ref="gridRef" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="product in products.products" :key="product.id" data-card>
          <ProductCard :product="product" />
        </div>
      </div>
    </section>
  </DefaultLayout>
</template>
