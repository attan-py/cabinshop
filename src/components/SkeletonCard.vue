<script setup lang="ts">
/**
 * Skeleton placeholder shown while product cards are loading (PRD §9.2).
 * Mirrors the dimensions of ProductCard to prevent layout shift.
 */
withDefaults(defineProps<{ count?: number }>(), { count: 1 })
</script>

<template>
  <div
    v-for="i in count"
    :key="i"
    class="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
    aria-hidden="true"
  >
    <!-- Image placeholder -->
    <div class="aspect-square w-full animate-pulse bg-gray-200 dark:bg-gray-800" />
    <!-- Body placeholder -->
    <div class="flex flex-1 flex-col p-4">
      <div class="h-3 w-1/3 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
      <div class="mt-2 h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
      <div class="mt-2 h-3 w-1/4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
      <div class="mt-auto flex items-center justify-between pt-4">
        <div class="h-5 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        <div class="h-8 w-14 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
      </div>
    </div>
  </div>
</template>
