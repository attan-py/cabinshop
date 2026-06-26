<script setup lang="ts" generic="T">
import { computed } from 'vue'
import type { UndoEntry } from '@/composables/useUndoToast'

/**
 * Reusable undo toast for cart removals (PRD §10).
 * Displays a transient message with an "Undo" action for each entry.
 */
const props = defineProps<{
  entries: UndoEntry<T>[]
}>()

const emit = defineEmits<{
  (e: 'undo', id: number): void
  (e: 'dismiss', id: number): void
}>()

const visible = computed(() => props.entries.length > 0)
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-2"
  >
    <div
      v-if="visible"
      class="space-y-2 rounded-md bg-amber-50 p-3 dark:bg-amber-950/50"
      role="status"
      aria-live="polite"
    >
      <div
        v-for="entry in entries"
        :key="entry.id"
        class="flex items-center justify-between gap-2 text-sm"
      >
        <span class="line-clamp-1 text-amber-800 dark:text-amber-300">
          Removed “{{ (entry.item as { title?: string }).title ?? 'item' }}”
        </span>
        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            class="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            @click="emit('undo', entry.id)"
          >
            Undo
          </button>
          <button
            type="button"
            class="text-amber-600 hover:text-amber-700 dark:text-amber-500"
            aria-label="Dismiss"
            @click="emit('dismiss', entry.id)"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
