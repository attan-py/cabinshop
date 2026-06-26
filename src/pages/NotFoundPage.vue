<script setup lang="ts">
import { RouterLink } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { useSeo } from '@/composables/useSeo'

useSeo({ title: 'Not found' })
</script>

<template>
  <DefaultLayout>
    <div class="mx-auto max-w-xl px-4 py-32 text-center">
      <p class="text-6xl font-extrabold text-indigo-600">404</p>
      <h1 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Page not found</h1>
      <p class="mt-2 text-gray-500 dark:text-gray-400">
        The page you're looking for doesn't exist.
      </p>
      <RouterLink
        to="/"
        class="mt-6 inline-block rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
      >
        Back home
      </RouterLink>
    </div>
  </DefaultLayout>
</template>
