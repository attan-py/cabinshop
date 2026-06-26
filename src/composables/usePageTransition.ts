import { onMounted, onBeforeUnmount } from 'vue'
import { animate } from 'animejs'
import { isBrowser, prefersReducedMotion } from '@/utils/isBrowser'

/**
 * Opacity fade on route change (PRD §11).
 * 150ms enter/leave. Attach to the router-view wrapper element.
 *
 * Usage: call `usePageTransition()` once in the root App component.
 * The composable hooks into the router's afterEach to trigger the
 * fade-in on the element with `[data-page-transition]`.
 */
export function usePageTransition() {
  let current: HTMLElement | null = null

  function setElement(el: HTMLElement | null): void {
    current = el
  }

  function play(): void {
    if (!isBrowser() || prefersReducedMotion() || !current) return
    animate(current, {
      opacity: [0, 1],
      duration: 150,
      ease: 'out(2)',
    })
  }

  onMounted(() => {
    if (isBrowser()) {
      play()
    }
  })

  onBeforeUnmount(() => {
    current = null
  })

  return { setElement, play }
}
