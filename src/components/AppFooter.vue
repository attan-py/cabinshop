<script setup lang="ts">
const appName = (import.meta.env.VITE_APP_NAME as string) ?? 'Cabin'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
    <div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
      <div>
        <h3 class="text-lg font-bold text-gray-900 dark:text-white">{{ appName }}</h3>
        <p class="mt-3 text-sm text-gray-500 dark:text-gray-400">
          Thoughtfully made goods for the modern cabin. Built to last, designed to love.
        </p>
      </div>
      <div>
        <h4 class="text-sm font-semibold text-gray-900 dark:text-white">Shop</h4>
        <ul class="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
          <li>
            <RouterLink to="/products" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >All products</RouterLink
            >
          </li>
          <li>
            <RouterLink to="/products" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >Furniture</RouterLink
            >
          </li>
          <li>
            <RouterLink to="/products" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >Kitchen</RouterLink
            >
          </li>
        </ul>
      </div>
      <div>
        <h4 class="text-sm font-semibold text-gray-900 dark:text-white">Company</h4>
        <ul class="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
          <li><a href="#" class="hover:text-indigo-600 dark:hover:text-indigo-400">About</a></li>
          <li><a href="#" class="hover:text-indigo-600 dark:hover:text-indigo-400">Contact</a></li>
          <li><a href="#" class="hover:text-indigo-600 dark:hover:text-indigo-400">Careers</a></li>
        </ul>
      </div>
      <div>
        <h4 class="text-sm font-semibold text-gray-900 dark:text-white">Newsletter</h4>
        <p class="mt-3 text-sm text-gray-500 dark:text-gray-400">Get updates on new arrivals.</p>
        <form class="mt-3 flex gap-2" @submit.prevent>
          <input
            type="email"
            placeholder="you@example.com"
            class="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
          <button
            type="submit"
            class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Join
          </button>
        </form>
      </div>
    </div>
    <div
      class="border-t border-gray-200 py-6 text-center text-xs text-gray-400 dark:border-gray-800"
    >
      © {{ year }} {{ appName }}. All rights reserved.
    </div>
  </footer>
</template>
