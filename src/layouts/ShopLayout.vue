<script setup lang="ts">
import { ref } from 'vue'
import SimpleNavbar from '@/components/SimpleNavbar.vue'
import AppFooter from '@/components/AppFooter.vue'

// Collapsible sidebar state (client-only interaction; default open on desktop).
const isSidebarOpen = ref(true)

function toggleSidebar(): void {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
    <SimpleNavbar />
    <main class="flex-1">
      <!-- Mobile sidebar toggle (only when sidebar slot is used) -->
      <div
        v-if="$slots.sidebar"
        class="border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900 lg:hidden"
      >
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200"
          @click="toggleSidebar"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
          Filters
        </button>
      </div>

      <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div :class="$slots.sidebar ? 'lg:grid lg:grid-cols-[260px_1fr] lg:gap-8' : ''">
          <!-- Sidebar -->
          <aside
            v-if="$slots.sidebar"
            class="mb-6 lg:mb-0"
            :class="{ hidden: !isSidebarOpen, 'lg:block': true }"
          >
            <div
              class="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-20"
            >
              <slot name="sidebar" />
            </div>
          </aside>

          <!-- Content -->
          <section>
            <slot />
          </section>
        </div>
      </div>
    </main>
    <AppFooter />
  </div>
</template>
