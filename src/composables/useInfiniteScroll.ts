import { onMounted, onBeforeUnmount, type Ref } from 'vue'

interface Options {
  /** Distance from the bottom (in px) at which the callback fires. */
  distance?: number
}

/**
 * Calls `onLoadMore` when the sentinel element scrolls into view.
 * SSR-safe: only attaches listeners in the browser.
 */
export function useInfiniteScroll(
  sentinel: Ref<HTMLElement | null>,
  onLoadMore: () => void | Promise<void>,
  options: Options = {},
): void {
  const distance = options.distance ?? 200
  let observer: IntersectionObserver | null = null

  function disconnect(): void {
    observer?.disconnect()
    observer = null
  }

  onMounted(() => {
    const el = sentinel.value
    // SSR guard: skip when no window or no sentinel.
    if (typeof globalThis === 'undefined' || !('window' in globalThis) || !el) return
    const win = globalThis as unknown as Window

    // Fallback scroll listener for older browsers.
    const handleScroll = (): void => {
      const node = sentinel.value
      if (!node) return
      const rect = node.getBoundingClientRect()
      if (rect.top <= win.innerHeight + distance) {
        void onLoadMore()
      }
    }

    if ('IntersectionObserver' in win) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) void onLoadMore()
          }
        },
        { rootMargin: `${distance}px` },
      )
      observer.observe(el)
    } else {
      win.addEventListener('scroll', handleScroll, { passive: true })
    }
  })

  onBeforeUnmount(() => {
    disconnect()
  })
}
