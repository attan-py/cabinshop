import { onMounted, type Ref } from 'vue'
import { animate, stagger } from 'animejs'
import { isBrowser, prefersReducedMotion } from '@/utils/isBrowser'

/**
 * Staggered fade-in for product grid cards (PRD §11).
 * 40ms delay per card, client-only, respects reduced-motion.
 */
export function useGridReveal(gridRef: Ref<HTMLElement | null>, delayStep = 40) {
  onMounted(() => {
    if (!isBrowser() || prefersReducedMotion() || !gridRef.value) return
    const cards = gridRef.value.querySelectorAll('[data-card]')
    if (!cards.length) return
    animate(cards, {
      opacity: [0, 1],
      translateY: [24, 0],
      duration: 500,
      delay: stagger(delayStep),
      ease: 'out(3)',
    })
  })
}
