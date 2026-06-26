import { onMounted, onBeforeUnmount, type Ref } from 'vue'
import { animate } from 'animejs'
import { isBrowser, prefersReducedMotion } from '@/utils/isBrowser'

/**
 * Slide-in/out animation for the cart drawer (PRD §11).
 * 280ms ease-out from the right. Client-only, respects reduced-motion.
 */
export function useDrawer(panelRef: Ref<HTMLElement | null>) {
  function open(): void {
    if (!isBrowser() || prefersReducedMotion() || !panelRef.value) return
    animate(panelRef.value, {
      translateX: ['100%', '0%'],
      duration: 280,
      ease: 'out(4)',
    })
  }

  function close(callback?: () => void): void {
    if (!isBrowser() || !panelRef.value) {
      callback?.()
      return
    }
    if (prefersReducedMotion()) {
      callback?.()
      return
    }
    animate(panelRef.value, {
      translateX: ['0%', '100%'],
      duration: 200,
      ease: 'in(3)',
      onComplete: () => callback?.(),
    })
  }

  onBeforeUnmount(() => {
    // No persistent timers to clean up; anime.js handles its own.
  })

  return { open, close }
}
