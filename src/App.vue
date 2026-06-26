<script setup lang="ts">
import { onMounted, ref } from 'vue'
import CartDrawer from '@/components/CartDrawer.vue'
import { useCartStore } from '@/stores/cart.store'
import { usePageTransition } from '@/composables/usePageTransition'

const cart = useCartStore()
const pageRef = ref<HTMLElement | null>(null)
const { setElement, play } = usePageTransition()

onMounted(() => {
  // Hydrate the persisted cart on the client only (SSR ignores cart state).
  cart.hydrate()
  setElement(pageRef.value)
  play()
})
</script>

<template>
  <div ref="pageRef" data-page-transition>
    <router-view />
  </div>
  <CartDrawer />
</template>
