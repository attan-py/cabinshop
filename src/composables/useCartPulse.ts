import { ref, type Ref } from 'vue'
import { useAnime } from '@/composables/useAnime'

const isBrowser = typeof window !== 'undefined'

/**
 * Pulses a target element (e.g. the cart icon) when `trigger()` is called.
 * Used on "Add to cart" per PRD §12. Client-only; respects reduced motion.
 */
export function useCartPulse(target: Ref<HTMLElement | null>) {
  const { run } = useAnime()
  const pulsing = ref(false)

  function prefersReducedMotion(): boolean {
    if (!isBrowser) return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function trigger(): void {
    if (!isBrowser || !target.value || prefersReducedMotion()) return
    pulsing.value = true
    run(target.value, {
      scale: [1, 1.25, 1],
      duration: 300,
      ease: 'out(3)',
      onComplete: () => {
        pulsing.value = false
      },
    })
  }

  return { pulsing, trigger }
}
