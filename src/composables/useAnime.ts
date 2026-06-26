import { animate, stagger, type AnimationParams } from 'animejs'

// SSR guard: animejs must never run on the server (PRD animation rules).
const isBrowser = typeof window !== 'undefined'

type Target = string | Element | Element[] | NodeListOf<Element>

/**
 * Thin, SSR-safe wrapper around anime.js v4.
 * All animations are no-ops during server-side rendering.
 */
export function useAnime() {
  function run(target: Target, params: AnimationParams) {
    if (!isBrowser || !target) return
    return animate(target, params)
  }

  function fadeInUp(target: Target, delayStep = 80) {
    if (!isBrowser || !target) return
    return animate(target, {
      opacity: [0, 1],
      translateY: [24, 0],
      duration: 600,
      delay: stagger(delayStep),
      ease: 'out(3)',
    })
  }

  function slideInRight(target: Target) {
    if (!isBrowser || !target) return
    return animate(target, {
      translateX: ['100%', '0%'],
      duration: 350,
      ease: 'out(4)',
    })
  }

  function pop(target: Target) {
    if (!isBrowser || !target) return
    return animate(target, {
      scale: [0.85, 1],
      opacity: [0, 1],
      duration: 300,
      ease: 'out(3)',
    })
  }

  return { run, fadeInUp, slideInRight, pop, stagger }
}
