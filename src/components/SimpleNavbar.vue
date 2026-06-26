<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart.store'
import { useUiStore } from '@/stores/ui.store'
import { useAuthStore } from '@/stores/auth.store'
import { useCartPulse } from '@/composables/useCartPulse'

interface NavLink {
  label: string
  to: string
}

const appName = (import.meta.env.VITE_APP_NAME as string) ?? 'Cabin'

const cart = useCartStore()
const ui = useUiStore()
const auth = useAuthStore()
const router = useRouter()

const cartButtonRef = ref<HTMLElement | null>(null)
const { trigger: pulseCart } = useCartPulse(cartButtonRef)

// Pulse the cart icon whenever the item count increases (PRD §12).
watch(
  () => cart.count,
  (next, prev) => {
    if (next > prev) pulseCart()
  },
)

const links: NavLink[] = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
]

// Mobile menu open state
const isMenuOpen = ref(false)

function toggleMenu(): void {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu(): void {
  isMenuOpen.value = false
}

// Search box
const search = ref('')

function submitSearch(): void {
  closeMenu()
  router.push({ path: '/products', query: search.value ? { q: search.value } : {} })
}

function handleLogout(): void {
  void auth.logout()
  closeMenu()
}

// Track scroll to add a subtle shadow/background. Client-only (SSR-safe).
const isScrolled = ref(false)

function handleScroll(): void {
  isScrolled.value = window.scrollY > 8
}

onMounted(() => {
  // Browser-only APIs deferred to onMounted per PRD constraints.
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <header
    class="sticky top-0 z-50 w-full border-b transition-colors duration-300"
    :class="
      isScrolled
        ? 'border-gray-200 bg-white/90 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/90'
        : 'border-transparent bg-white dark:bg-gray-900'
    "
  >
    <nav class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <!-- Brand -->
      <RouterLink
        to="/"
        class="flex items-center gap-2 text-lg font-bold tracking-tight text-gray-900 transition-colors hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
        @click="closeMenu"
      >
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-extrabold text-white"
        >
          {{ appName.charAt(0) }}
        </span>
        {{ appName }}
      </RouterLink>

      <!-- Desktop links -->
      <ul class="hidden items-center gap-1 md:flex">
        <li v-for="link in links" :key="link.to">
          <RouterLink
            :to="link.to"
            class="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
            active-class="text-indigo-600 dark:text-indigo-400"
          >
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>

      <!-- Desktop actions -->
      <div class="hidden items-center gap-2 md:flex">
        <!-- Search -->
        <form class="relative" @submit.prevent="submitSearch">
          <input
            v-model="search"
            type="search"
            placeholder="Search products…"
            class="w-44 rounded-md border border-gray-300 bg-white py-1.5 pl-3 pr-8 text-sm text-gray-900 transition-all focus:w-56 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
          <button
            type="submit"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
            aria-label="Search"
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
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
          </button>
        </form>

        <!-- Dark mode toggle -->
        <button
          type="button"
          class="rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          aria-label="Toggle dark mode"
          @click="ui.toggleDark()"
        >
          <svg
            v-if="!ui.isDark"
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
            />
          </svg>
          <svg
            v-else
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
            />
          </svg>
        </button>

        <!-- Auth -->
        <button
          v-if="auth.isAuthenticated"
          type="button"
          class="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
          @click="handleLogout"
        >
          Sign out
        </button>
        <RouterLink
          v-else
          to="/login"
          class="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
        >
          Sign in
        </RouterLink>

        <!-- Cart -->
        <button
          ref="cartButtonRef"
          type="button"
          class="relative inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          @click="ui.openCart()"
        >
          Cart
          <span
            v-if="cart.count > 0"
            class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-indigo-600"
          >
            {{ cart.count }}
          </span>
        </button>
      </div>

      <!-- Mobile toggle -->
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 md:hidden dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-menu"
        aria-label="Toggle navigation menu"
        @click="toggleMenu"
      >
        <svg
          v-if="!isMenuOpen"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.5"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
        <svg
          v-else
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.5"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </nav>

    <!-- Mobile menu -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-show="isMenuOpen"
        id="mobile-menu"
        class="border-t border-gray-200 bg-white md:hidden dark:border-gray-800 dark:bg-gray-900"
      >
        <ul class="space-y-1 px-4 py-3">
          <li v-for="link in links" :key="link.to">
            <RouterLink
              :to="link.to"
              class="block rounded-md px-3 py-2 text-base font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-white"
              active-class="bg-gray-100 text-indigo-600 dark:bg-gray-800 dark:text-indigo-400"
              @click="closeMenu"
            >
              {{ link.label }}
            </RouterLink>
          </li>
        </ul>
        <div class="space-y-2 border-t border-gray-200 px-4 py-3 dark:border-gray-800">
          <form class="flex gap-2" @submit.prevent="submitSearch">
            <input
              v-model="search"
              type="search"
              placeholder="Search products…"
              class="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <button
              type="submit"
              class="rounded-md bg-gray-100 px-3 text-sm font-medium dark:bg-gray-800 dark:text-white"
            >
              Go
            </button>
          </form>
          <button
            type="button"
            class="block w-full rounded-md px-3 py-2 text-left text-base font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            @click="ui.toggleDark()"
          >
            {{ ui.isDark ? 'Light mode' : 'Dark mode' }}
          </button>
          <button
            v-if="auth.isAuthenticated"
            type="button"
            class="block w-full rounded-md px-3 py-2 text-left text-base font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            @click="handleLogout"
          >
            Sign out
          </button>
          <RouterLink
            v-else
            to="/login"
            class="block rounded-md px-3 py-2 text-base font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            @click="closeMenu"
          >
            Sign in
          </RouterLink>
          <button
            type="button"
            class="block w-full rounded-md bg-indigo-600 px-3 py-2 text-center text-base font-semibold text-white transition-colors hover:bg-indigo-500"
            @click="(closeMenu(), ui.openCart())"
          >
            Cart ({{ cart.count }})
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>
