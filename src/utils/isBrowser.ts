/**
 * SSR-safe browser environment check.
 * Returns true only when running in a browser (window defined).
 * Use this instead of `typeof window !== 'undefined'` to avoid
 * TypeScript narrowing issues when the DOM lib is included.
 */
export function isBrowser(): boolean {
  return typeof globalThis !== 'undefined' && 'window' in globalThis
}

/**
 * Returns true when the user has requested reduced motion.
 * Always returns true on the server (no animations run there).
 */
export function prefersReducedMotion(): boolean {
  if (!isBrowser()) return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
