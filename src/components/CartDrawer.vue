<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart.store'
import { useUiStore } from '@/stores/ui.store'
import { useUndoToast } from '@/composables/useUndoToast'
import type { CartItem } from '@/types'

const cart = useCartStore()
const ui = useUiStore()
const router = useRouter()

const { entries: undoEntries, push: pushUndo, consume: consumeUndo } = useUndoToast<CartItem>()

const formattedTotal = computed(() =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: cart.currency }).format(cart.total),
)

function goToCheckout(): void {
  ui.closeCart()
  router.push('/checkout')
}

function viewCart(): void {
  ui.closeCart()
  router.push('/cart')
}

// Remove with undo toast (PRD §10: undo toast for 4s).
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
  <Teleport to="body">
    <!-- Backdrop -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="ui.isCartOpen" class="fixed inset-0 z-50 bg-black/50" @click="ui.closeCart()" />
    </Transition>

    <!-- Panel -->
    <Transition
      enter-active-class="transition-transform duration-300 ease-out"
      enter-from-class="translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="translate-x-full"
    >
      <aside
        v-if="ui.isCartOpen"
        class="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-gray-900"
        role="dialog"
        aria-label="Shopping cart"
      >
        <header
          class="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800"
        >
          <h2 class="text-lg font-bold text-gray-900 dark:text-white">
            Your Cart ({{ cart.count }})
          </h2>
          <button
            type="button"
            class="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Close cart"
            @click="ui.closeCart()"
          >
            <svg
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto px-5 py-4">
          <p v-if="cart.isEmpty" class="mt-10 text-center text-gray-500 dark:text-gray-400">
            Your cart is empty.
          </p>
          <ul v-else class="space-y-4">
            <li v-for="item in cart.items" :key="item.productId" class="flex gap-3">
              <img :src="item.image" :alt="item.title" class="h-20 w-20 rounded-lg object-cover" />
              <div class="flex flex-1 flex-col">
                <p class="line-clamp-1 font-medium text-gray-900 dark:text-white">
                  {{ item.title }}
                </p>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                  {{
                    new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: cart.currency,
                    }).format(item.price)
                  }}
                </p>
                <div class="mt-2 flex items-center gap-2">
                  <button
                    class="h-7 w-7 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    @click="cart.updateQty(item.productId, item.qty - 1)"
                  >
                    −
                  </button>
                  <span class="w-6 text-center text-sm text-gray-900 dark:text-white">{{
                    item.qty
                  }}</span>
                  <button
                    class="h-7 w-7 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    @click="cart.updateQty(item.productId, item.qty + 1)"
                  >
                    +
                  </button>
                  <button
                    class="ml-auto text-sm text-red-500 hover:text-red-600"
                    @click="removeWithUndo(item.productId)"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <footer class="border-t border-gray-200 px-5 py-4 dark:border-gray-800">
          <div
            v-if="undoEntries.length"
            class="mb-3 space-y-2 rounded-md bg-amber-50 p-3 dark:bg-amber-950/50"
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
          <div
            class="mb-3 flex items-center justify-between text-base font-semibold text-gray-900 dark:text-white"
          >
            <span>Subtotal</span>
            <span>{{ formattedTotal }}</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              class="rounded-md border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              :disabled="cart.isEmpty"
              @click="viewCart"
            >
              View cart
            </button>
            <button
              type="button"
              class="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="cart.isEmpty"
              @click="goToCheckout"
            >
              Checkout
            </button>
          </div>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>
