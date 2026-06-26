import { type Ref } from 'vue'
import { animate } from 'animejs'
import { isBrowser, prefersReducedMotion } from '@/utils/isBrowser'

/**
 * Horizontal slide + fade between checkout steps (PRD §11).
 * 220ms duration. Client-only, respects reduced-motion.
 *
 * Call `enter(direction)` whenever the active step changes.
 * `direction` is 1 for forward, -1 for backward.
 */
export function useStepTransition(containerRef: Ref<HTMLElement | null>) {
  function enter(direction: 1 | -1 = 1): void {
    if (!isBrowser() || prefersReducedMotion() || !containerRef.value) return
    const offsetX = direction * 40
    animate(containerRef.value, {
      opacity: [0, 1],
      translateX: [offsetX, 0],
      duration: 220,
      ease: 'out(3)',
    })
  }

  return { enter }
}
