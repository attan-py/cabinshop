import { ref, onBeforeUnmount, type Ref } from 'vue'

export interface UndoEntry<T> {
  id: number
  item: T
  expiresAt: number
}

interface Options {
  /** How long the undo toast stays visible, in ms. */
  duration?: number
}

/**
 * Manages a transient "undo" toast for cart removals (PRD §10).
 * The removed item is held for `duration` ms; if not restored it is discarded.
 */
export function useUndoToast<T>(options: Options = {}) {
  const duration = options.duration ?? 4000
  const entries: Ref<UndoEntry<T>[]> = ref([])
  let nextId = 1
  let timer: ReturnType<typeof setTimeout> | null = null

  function scheduleExpiry(): void {
    if (timer) clearTimeout(timer)
    const earliest = entries.value.reduce(
      (min, e) => Math.min(min, e.expiresAt),
      Number.POSITIVE_INFINITY,
    )
    if (earliest === Number.POSITIVE_INFINITY) return
    const delay = Math.max(0, earliest - Date.now())
    timer = setTimeout(() => {
      entries.value = entries.value.filter((e) => e.expiresAt > Date.now())
      if (entries.value.length) scheduleExpiry()
    }, delay)
  }

  /** Push an item onto the undo stack and return its undo id. */
  function push(item: T): number {
    const id = nextId++
    entries.value.push({ id, item, expiresAt: Date.now() + duration })
    scheduleExpiry()
    return id
  }

  /** Remove and return the item associated with `id` (for restoration). */
  function consume(id: number): T | undefined {
    const idx = entries.value.findIndex((e) => e.id === id)
    if (idx === -1) return undefined
    const [entry] = entries.value.splice(idx, 1)
    return entry?.item as T | undefined
  }

  function dismiss(id: number): void {
    entries.value = entries.value.filter((e) => e.id !== id)
  }

  onBeforeUnmount(() => {
    if (timer) clearTimeout(timer)
  })

  return { entries, push, consume, dismiss }
}
