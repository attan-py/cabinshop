import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import * as authApi from '@/api/auth.api'
import * as cartApi from '@/api/cart.api'
import { clearTokens, setTokens } from '@/api/http'
import { useCartStore } from '@/stores/cart.store'
import type { CartItem, User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(accessToken.value && user.value))

  async function login(email: string, password: string): Promise<boolean> {
    loading.value = true
    error.value = null
    try {
      const res = await authApi.login({ email, password })
      user.value = res.user
      accessToken.value = res.accessToken
      refreshToken.value = res.refreshToken
      // Persist tokens client-side (no-op during SSR).
      setTokens(res.accessToken, res.refreshToken)
      // Merge guest cart with server cart (PRD §7). Conflicts resolved
      // by taking the higher quantity. No user prompt.
      await mergeCartOnLogin()
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Login failed'
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Merges the local (guest) cart with the server-side cart for the
   * newly authenticated user. Per the PRD, the higher quantity wins
   * for any conflicting product, and reconciliation is automatic.
   */
  async function mergeCartOnLogin(): Promise<void> {
    const cart = useCartStore()
    const localItems = [...cart.items]
    let serverItems: CartItem[] = []
    try {
      serverItems = await cartApi.fetchCart()
    } catch {
      serverItems = []
    }
    const merged = new Map<number, CartItem>()
    for (const item of serverItems) {
      merged.set(item.productId, { ...item })
    }
    for (const item of localItems) {
      const existing = merged.get(item.productId)
      if (existing) {
        existing.qty = Math.max(existing.qty, item.qty)
      } else {
        merged.set(item.productId, { ...item })
      }
    }
    cart.setItems(Array.from(merged.values()))
    void cartApi.syncCart(cart.items)
  }

  async function logout(): Promise<void> {
    await authApi.logout()
    user.value = null
    accessToken.value = null
    refreshToken.value = null
    clearTokens()
  }

  return {
    user,
    accessToken,
    refreshToken,
    loading,
    error,
    isAuthenticated,
    login,
    logout,
  }
})
