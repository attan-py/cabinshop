<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCartStore } from '@/stores/cart.store'
import { useUiStore } from '@/stores/ui.store'
import type { Product } from '@/types'

const props = defineProps<{ product: Product }>()

const cart = useCartStore()
const ui = useUiStore()

function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: props.product.currency,
  }).format(value)
}

function add(): void {
  cart.addToCart(props.product, 1)
  ui.openCart()
}
</script>

<template>
  <article
    class="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
  >
    <RouterLink
      :to="`/product/${product.id}`"
      class="relative block aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800"
    >
      <img
        :src="product.image"
        :alt="product.title"
        loading="lazy"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span
        v-if="product.stock <= 6"
        class="absolute left-3 top-3 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white"
      >
        Low stock
      </span>
    </RouterLink>

    <div class="flex flex-1 flex-col p-4">
      <p class="text-xs font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
        {{ product.category }}
      </p>
      <RouterLink
        :to="`/product/${product.id}`"
        class="mt-1 line-clamp-1 font-semibold text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
      >
        {{ product.title }}
      </RouterLink>
      <div class="mt-1 flex items-center gap-1 text-sm text-amber-500">
        <span aria-hidden="true">★</span>
        <span class="text-gray-600 dark:text-gray-400">{{ product.rating.toFixed(1) }}</span>
      </div>

      <div class="mt-auto flex items-center justify-between pt-4">
        <span class="text-lg font-bold text-gray-900 dark:text-white">{{
          formatPrice(product.price)
        }}</span>
        <button
          type="button"
          class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          @click="add"
        >
          Add
        </button>
      </div>
    </div>
  </article>
</template>
