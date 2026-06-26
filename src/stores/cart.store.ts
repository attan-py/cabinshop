import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import * as cartApi from '@/api/cart.api'
import type { CartItem, Product } from '@/types'

const isBrowser = typeof window !== 'undefined'
const STORAGE_KEY = 'cabin.cart'

function loadFromStorage(): CartItem[] {
  if (!isBrowser) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

export const useCartStore = defineStore('cart', () => {
  // SSR ignores cart state; it hydrates from localStorage on the client only.
  const items = ref<CartItem[]>([])
  const currency = ref('USD')

  const count = computed(() => items.value.reduce((sum, i) => sum + i.qty, 0))
  const total = computed(() => items.value.reduce((sum, i) => sum + i.price * i.qty, 0))
  const isEmpty = computed(() => items.value.length === 0)

  function persist(): void {
    if (!isBrowser) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
    // Best-effort server sync for logged-in users.
    void cartApi.syncCart(items.value)
  }

  function addToCart(product: Product, qty = 1): void {
    const existing = items.value.find((i) => i.productId === product.id)
    if (existing) {
      existing.qty += qty
    } else {
      items.value.push({
        productId: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        qty,
      })
    }
    currency.value = product.currency
    persist()
  }

  function removeFromCart(productId: number): CartItem | undefined {
    const removed = items.value.find((i) => i.productId === productId)
    items.value = items.value.filter((i) => i.productId !== productId)
    persist()
    return removed
  }

  /** Restore a previously removed item (used by the undo toast). */
  function restoreItem(item: CartItem): void {
    const existing = items.value.find((i) => i.productId === item.productId)
    if (existing) {
      existing.qty += item.qty
    } else {
      items.value.push({ ...item })
    }
    persist()
  }

  function updateQty(productId: number, qty: number): void {
    const item = items.value.find((i) => i.productId === productId)
    if (!item) return
    item.qty = Math.max(1, qty)
    persist()
  }

  function clearCart(): void {
    items.value = []
    persist()
  }

  /** Replace the entire cart (used after login merge). */
  function setItems(next: CartItem[]): void {
    items.value = next
    persist()
  }

  // Client-only hydration of the persisted cart.
  function hydrate(): void {
    if (!isBrowser) return
    items.value = loadFromStorage()
  }

  // Keep storage in sync if items mutate outside the actions.
  if (isBrowser) {
    watch(items, () => persist(), { deep: true })
  }

  return {
    items,
    currency,
    count,
    total,
    isEmpty,
    addToCart,
    removeFromCart,
    restoreItem,
    updateQty,
    clearCart,
    setItems,
    hydrate,
  }
})
