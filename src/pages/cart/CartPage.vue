<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { useCartStore } from '@/stores/cart.store'
import { useUndoToast } from '@/composables/useUndoToast'
import { useSeo } from '@/composables/useSeo'
import type { CartItem } from '@/types'

const cart = useCartStore()
const router = useRouter()
const { entries: undoEntries, push: pushUndo, consume: consumeUndo } = useUndoToast<CartItem>()

useSeo({ title: 'Cart' })

function money(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: cart.currency }).format(
    value,
  )
}

const total = computed(() => money(cart.total))

function removeWithUndo(productId: number): void {
  const removed = cart.removeFromCart(productId)
  if (removed) pushUndo(removed)
}

function undo(undoId: number): void {
  const item = consumeUndo(undoId)
  if (item) cart.restoreItem(item)
}
</script>

<template>
  <DefaultLayout>
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 class="mb-8 text-3xl font-bold text-gray-900 dark:text-white">Shopping Cart</h1>

      <div
        v-if="cart.isEmpty"
        class="rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-gray-700"
      >
        <p class="text-gray-500 dark:text-gray-400">Your cart is empty.</p>
        <RouterLink
          to="/products"
          class="mt-4 inline-block rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Browse products
        </RouterLink>
      </div>

      <div v-else class="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <ul class="space-y-4">
            <li
              v-for="item in cart.items"
              :key="item.productId"
              class="flex gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
            >
              <img :src="item.image" :alt="item.title" class="h-24 w-24 rounded-lg object-cover" />
              <div class="flex flex-1 flex-col">
                <RouterLink
                  :to="`/product/${item.productId}`"
                  class="font-semibold text-gray-900 hover:text-indigo-600 dark:text-white"
                >
                  {{ item.title }}
                </RouterLink>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ money(item.price) }} each</p>
                <div class="mt-auto flex items-center gap-3">
                  <div
                    class="flex items-center rounded-md border border-gray-300 dark:border-gray-700"
                  >
                    <button
                      class="px-2.5 py-1 text-gray-600 dark:text-gray-300"
                      @click="cart.updateQty(item.productId, item.qty - 1)"
                    >
                      −
                    </button>
                    <span class="w-8 text-center text-sm text-gray-900 dark:text-white">{{
                      item.qty
                    }}</span>
                    <button
                      class="px-2.5 py-1 text-gray-600 dark:text-gray-300"
                      @click="cart.updateQty(item.productId, item.qty + 1)"
                    >
                      +
                    </button>
                  </div>
                  <button
                    class="text-sm text-red-500 hover:text-red-600"
                    @click="removeWithUndo(item.productId)"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div class="font-semibold text-gray-900 dark:text-white">
                {{ money(item.price * item.qty) }}
              </div>
            </li>
          </ul>

          <!-- Undo toast (PRD §10) -->
          <div
            v-if="undoEntries.length"
            class="mt-4 space-y-2 rounded-md bg-amber-50 p-3 dark:bg-amber-950/50"
          >
            <div
              v-for="entry in undoEntries"
              :key="entry.id"
              class="flex items-center justify-between gap-2 text-sm"
            >
              <span class="line-clamp-1 text-amber-800 dark:text-amber-300">
                Removed “{{ entry.item.title }}”
              </span>
              <button
                type="button"
                class="shrink-0 font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                @click="undo(entry.id)"
              >
                Undo
              </button>
            </div>
          </div>
        </div>

        <aside
          class="h-fit rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 class="text-lg font-bold text-gray-900 dark:text-white">Order summary</h2>
          <dl class="mt-4 space-y-2 text-sm">
            <div class="flex justify-between text-gray-600 dark:text-gray-300">
              <dt>Subtotal</dt>
              <dd>{{ total }}</dd>
            </div>
            <div class="flex justify-between text-gray-600 dark:text-gray-300">
              <dt>Shipping</dt>
              <dd>Calculated at checkout</dd>
            </div>
          </dl>
          <div
            class="mt-4 flex justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900 dark:border-gray-800 dark:text-white"
          >
            <span>Total</span>
            <span>{{ total }}</span>
          </div>
          <button
            class="mt-6 w-full rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            @click="router.push('/checkout')"
          >
            Proceed to checkout
          </button>
        </aside>
      </div>
    </div>
  </DefaultLayout>
</template>
