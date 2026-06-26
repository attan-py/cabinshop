import { http } from './http'
import type { CartItem } from '@/types'

// Sync the local cart with the backend for logged-in users.
// Failures are non-fatal: the client-side cart remains the source of truth.
export async function syncCart(items: CartItem[]): Promise<void> {
  try {
    await http.put('/cart', { items })
  } catch {
    // Swallow errors; cart persists locally per PRD cart behaviour model.
  }
}

export async function fetchCart(): Promise<CartItem[]> {
  try {
    const response = await http.get<{ items: CartItem[] }>('/cart')
    return response.data.items
  } catch {
    return []
  }
}
