import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', () => {
  const isCartOpen = ref(false)
  const isDark = ref(false)

  function openCart(): void {
    isCartOpen.value = true
  }

  function closeCart(): void {
    isCartOpen.value = false
  }

  function toggleCart(): void {
    isCartOpen.value = !isCartOpen.value
  }

  function setDark(value: boolean): void {
    isDark.value = value
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', value)
    }
  }

  function toggleDark(): void {
    setDark(!isDark.value)
  }

  return { isCartOpen, isDark, openCart, closeCart, toggleCart, setDark, toggleDark }
})
