<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useSeo } from '@/composables/useSeo'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

useSeo({ title: 'Sign in' })

const email = ref('')
const password = ref('')

async function submit(): Promise<void> {
  const ok = await auth.login(email.value, password.value)
  if (ok) {
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(redirect)
  }
}
</script>

<template>
  <AuthLayout>
    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h1>
    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in to your Cabin account.</p>

    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300" for="email"
          >Email</label
        >
        <input
          id="email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          class="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>
      <div>
        <label
          class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          for="password"
          >Password</label
        >
        <input
          id="password"
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
          class="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        />
      </div>

      <p v-if="auth.error" class="text-sm text-red-500">{{ auth.error }}</p>

      <button
        type="submit"
        class="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
        :disabled="auth.loading"
      >
        {{ auth.loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
      Don't have an account?
      <RouterLink
        to="/login"
        class="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >Create one</RouterLink
      >
    </p>

    <p class="mt-4 text-center text-sm">
      <RouterLink
        to="/products"
        class="font-medium text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400"
      >
        Continue as guest →
      </RouterLink>
    </p>
  </AuthLayout>
</template>
