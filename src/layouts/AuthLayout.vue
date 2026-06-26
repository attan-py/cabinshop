<script setup lang="ts">
import { RouterLink } from 'vue-router'

const appName = (import.meta.env.VITE_APP_NAME as string) ?? 'Cabin'
</script>

<template>
  <div
    class="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950"
  >
    <RouterLink
      to="/"
      class="mb-8 flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white"
    >
      <span
        class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-extrabold text-white"
      >
        {{ appName.charAt(0) }}
      </span>
      {{ appName }}
    </RouterLink>
    <div
      class="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <slot />
    </div>
  </div>
</template>
