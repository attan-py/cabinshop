<script setup lang="ts">
withDefaults(defineProps<{ size?: number; label?: string }>(), {
  size: 24,
  label: 'Loading',
})
</script>

<template>
  <span
    role="status"
    :aria-label="label"
    class="inline-block animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600 dark:border-gray-700 dark:border-t-indigo-400"
    :style="{ width: `${size}px`, height: `${size}px` }"
  />
</template>
