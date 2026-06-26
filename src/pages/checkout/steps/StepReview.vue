<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCartStore } from '@/stores/cart.store'
import { useUndoToast } from '@/composables/useUndoToast'
import UndoToast from '@/components/UndoToast.vue'
import type { CartItem } from '@/types'

/**
 * Step 1 — Review (PRD §9.5).
 * Editable cart summary with inline qty/remove and coupon input.
 */
const cart = useCartStore()
const { entries, push: pushUndo, consume: consumeUndo } = useUndoToast<CartItem>()

const coupon = ref('')
const couponApplied = ref(false)
const couponError = ref('')

const discount = computed(() => (couponApplied.value ? Math.round(cart.total * 0.1) : 0))
const total = computed(() => Math.max(0, cart.total - discount.value))

function money(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: cart.currency }).format(
    value,
  )
}

function applyCoupon(): void {
  couponError.value = ''
  const code = coupon.value.trim().toUpperCase()
  if (!code) {
    couponError.value = 'Enter a coupon code.'
    return
  }
  // Mock coupon: "CABIN10" gives 10% off.
  if (code === 'CABIN10') {
    couponApplied.value = true
  } else {
    couponError.value = 'Invalid coupon code.'
  }
}

function removeWithUndo(productId: number): void {
  const removed = cart.removeFromCart(productId)
  if (removed) pushUndo(removed)
}

function undo(id: number): void {
  const item = consumeUndo(id)
  if (item) cart.restoreItem(item)
}

defineExpose({ canContinue: computed(() => !cart.isEmpty) })
</script>

<template>
  <section
    class="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
  >
    <h2 class="mb-4 text-lg font-bold text-gray-900 dark:text-white">Cart review</h2>

    <p v-if="cart.isEmpty" class="py-8 text-center text-gray-500 dark:text-gray-400">
      Your cart is empty. Add items before continuing.
    </p>

    <template v-else>
      <ul class="divide-y divide-gray-200 dark:divide-gray-800">
        <li v-for="item in cart.items" :key="item.productId" class="flex items-center gap-4 py-3">
          <img :src="item.image" :alt="item.title" class="h-14 w-14 rounded-lg object-cover" />
          <div class="flex-1">
            <p class="text-sm font-medium text-gray-900 dark:text-white">{{ item.title }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ money(item.price) }} each</p>
          </div>
          <div class="flex items-center rounded-md border border-gray-300 dark:border-gray-700">
            <button
              class="px-2 py-1 text-gray-600 dark:text-gray-300"
              @click="cart.updateQty(item.productId, item.qty - 1)"
            >
              −
            </button>
            <span class="w-8 text-center text-sm text-gray-900 dark:text-white">{{
              item.qty
            }}</span>
            <button
              class="px-2 py-1 text-gray-600 dark:text-gray-300"
              @click="cart.updateQty(item.productId, item.qty + 1)"
            >
              +
            </button>
          </div>
          <span class="w-20 text-right text-sm font-medium text-gray-900 dark:text-white">
            {{ money(item.price * item.qty) }}
          </span>
          <button
            class="text-sm text-red-500 hover:text-red-600"
            @click="removeWithUndo(item.productId)"
          >
            Remove
          </button>
        </li>
      </ul>

      <UndoToast :entries="entries" @undo="undo" @dismiss="() => {}" />

      <!-- Coupon -->
      <div class="mt-6 border-t border-gray-200 pt-4 dark:border-gray-800">
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Coupon code
        </label>
        <div class="flex gap-2">
          <input
            v-model="coupon"
            type="text"
            placeholder="Try CABIN10"
            class="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            @keydown.enter="applyCoupon"
          />
          <button
            type="button"
            class="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            @click="applyCoupon"
          >
            Apply
          </button>
        </div>
        <p v-if="couponError" class="mt-1 text-xs text-red-500">{{ couponError }}</p>
        <p v-if="couponApplied" class="mt-1 text-xs text-green-600">Coupon applied — 10% off!</p>
      </div>

      <!-- Summary -->
      <div class="mt-4 space-y-2 text-sm">
        <div class="flex justify-between text-gray-600 dark:text-gray-300">
          <span>Subtotal</span>
          <span>{{ money(cart.total) }}</span>
        </div>
        <div v-if="discount > 0" class="flex justify-between text-green-600">
          <span>Discount</span>
          <span>−{{ money(discount) }}</span>
        </div>
        <div
          class="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900 dark:border-gray-800 dark:text-white"
        >
          <span>Total</span>
          <span>{{ money(total) }}</span>
        </div>
      </div>
    </template>
  </section>
</template>
