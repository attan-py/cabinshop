<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import ShopLayout from '@/layouts/ShopLayout.vue'
import ProductCard from '@/components/ProductCard.vue'
import BaseSpinner from '@/components/BaseSpinner.vue'
import { useProductStore } from '@/stores/product.store'
import { useCartStore } from '@/stores/cart.store'
import { useUiStore } from '@/stores/ui.store'
import { useSeo } from '@/composables/useSeo'
import type { ProductVariant } from '@/types'

const route = useRoute()
const products = useProductStore()
const cart = useCartStore()
const ui = useUiStore()

const qty = ref(1)
const activeImage = ref(0)
const selectedVariant = ref<ProductVariant | null>(null)

const productId = computed(() => Number(route.params.id))

const gallery = computed(() => {
  const p = products.productDetail
  if (!p) return []
  return p.images?.length ? p.images : [p.image]
})

const effectivePrice = computed(() => {
  const p = products.productDetail
  if (!p) return 0
  return selectedVariant.value?.price ?? p.price
})

const formattedPrice = computed(() => {
  const p = products.productDetail
  if (!p) return ''
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: p.currency }).format(
    effectivePrice.value,
  )
})

useSeo({
  title: () => products.productDetail?.title ?? 'Product',
  description: () => products.productDetail?.description ?? '',
  image: () => products.productDetail?.image ?? '',
})

function selectVariant(v: ProductVariant): void {
  selectedVariant.value = v
}

function addToCart(): void {
  if (!products.productDetail) return
  // Apply variant price if selected.
  const base = products.productDetail
  const product = selectedVariant.value
    ? {
        ...base,
        price: selectedVariant.value.price,
        title: `${base.title} — ${selectedVariant.value.label}`,
      }
    : base
  cart.addToCart(product, qty.value)
  ui.openCart()
}

async function load(): Promise<void> {
  await products.fetchProductById(productId.value)
  // Reset transient UI state on each load.
  activeImage.value = 0
  qty.value = 1
  selectedVariant.value = products.productDetail?.variants?.[0] ?? null
}

watch(productId, () => void load())
onMounted(() => void load())
</script>

<template>
  <ShopLayout>
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav class="mb-6 text-sm text-gray-500 dark:text-gray-400">
        <RouterLink to="/" class="hover:text-indigo-600">Home</RouterLink>
        <span class="mx-2">/</span>
        <RouterLink to="/products" class="hover:text-indigo-600">Products</RouterLink>
      </nav>

      <div v-if="products.loading" class="flex justify-center py-24">
        <BaseSpinner :size="40" />
      </div>

      <p
        v-else-if="!products.productDetail"
        class="py-24 text-center text-gray-500 dark:text-gray-400"
      >
        Product not found.
      </p>

      <div v-else class="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <!-- Image gallery -->
        <div>
          <div class="overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
            <img
              :src="gallery[activeImage]"
              :alt="products.productDetail.title"
              class="h-full w-full object-cover"
            />
          </div>
          <div v-if="gallery.length > 1" class="mt-4 flex gap-3">
            <button
              v-for="(img, i) in gallery"
              :key="i"
              type="button"
              class="h-20 w-20 overflow-hidden rounded-lg border-2 transition-colors"
              :class="
                i === activeImage
                  ? 'border-indigo-600'
                  : 'border-transparent hover:border-gray-300 dark:hover:border-gray-700'
              "
              @click="activeImage = i"
            >
              <img
                :src="img"
                :alt="`${products.productDetail.title} ${i + 1}`"
                class="h-full w-full object-cover"
              />
            </button>
          </div>
        </div>

        <!-- Product info -->
        <div>
          <p
            class="text-sm font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400"
          >
            {{ products.productDetail.category }}
          </p>
          <h1 class="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {{ products.productDetail.title }}
          </h1>
          <div class="mt-2 flex items-center gap-1 text-amber-500">
            <span aria-hidden="true">★</span>
            <span class="text-sm text-gray-600 dark:text-gray-400">
              {{ products.productDetail.rating.toFixed(1) }} rating
            </span>
          </div>
          <p class="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
            {{ formattedPrice }}
          </p>
          <p class="mt-6 leading-relaxed text-gray-600 dark:text-gray-300">
            {{ products.productDetail.description }}
          </p>

          <p
            class="mt-4 text-sm"
            :class="products.productDetail.stock > 0 ? 'text-green-600' : 'text-red-600'"
          >
            {{
              products.productDetail.stock > 0
                ? `In stock (${products.productDetail.stock})`
                : 'Out of stock'
            }}
          </p>

          <!-- Variant selector (PRD §9.2) -->
          <div v-if="products.productDetail.variants?.length" class="mt-6">
            <h3 class="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Variant</h3>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="v in products.productDetail.variants"
                :key="v.id"
                type="button"
                class="rounded-md border px-4 py-2 text-sm transition-colors"
                :class="
                  selectedVariant?.id === v.id
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
                "
                @click="selectVariant(v)"
              >
                {{ v.label }}
                <span class="ml-1 text-xs opacity-75">
                  (+{{
                    new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: products.productDetail.currency,
                    }).format(Math.max(0, v.price - products.productDetail.price))
                  }})
                </span>
              </button>
            </div>
          </div>

          <div class="mt-8 flex items-center gap-4">
            <div class="flex items-center rounded-md border border-gray-300 dark:border-gray-700">
              <button
                class="px-3 py-2 text-gray-600 dark:text-gray-300"
                @click="qty = Math.max(1, qty - 1)"
              >
                −
              </button>
              <span class="w-10 text-center text-gray-900 dark:text-white">{{ qty }}</span>
              <button class="px-3 py-2 text-gray-600 dark:text-gray-300" @click="qty++">+</button>
            </div>
            <button
              class="flex-1 rounded-md bg-indigo-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="products.productDetail.stock === 0"
              @click="addToCart"
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>

      <!-- Related products (client-loaded, PRD §9.2) -->
      <section v-if="products.related.length" class="mt-20">
        <h2 class="mb-6 text-2xl font-bold text-gray-900 dark:text-white">You may also like</h2>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCard v-for="item in products.related" :key="item.id" :product="item" />
        </div>
      </section>
    </div>
  </ShopLayout>
</template>
