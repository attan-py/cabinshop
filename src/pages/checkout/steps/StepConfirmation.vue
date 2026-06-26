<script setup lang="ts">
import { useRouter } from 'vue-router'

/**
 * Step 4 — Confirmation (PRD §9.5).
 * Order ID displayed, cart already cleared by parent, email notice shown.
 */
defineProps<{ orderId: string }>()

const router = useRouter()
</script>

<template>
  <section
    class="rounded-xl border border-green-200 bg-green-50 p-10 text-center dark:border-green-900 dark:bg-green-950"
  >
    <div
      class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-3xl text-white"
    >
      ✓
    </div>
    <h2 class="text-2xl font-bold text-green-700 dark:text-green-300">Order confirmed!</h2>
    <p class="mt-2 text-green-600 dark:text-green-400">Thank you for shopping with Cabin.</p>

    <div class="mt-6 inline-block rounded-lg bg-white px-6 py-3 dark:bg-green-900/50">
      <p class="text-xs uppercase tracking-wide text-green-600 dark:text-green-400">Order ID</p>
      <p class="font-mono text-lg font-bold text-gray-900 dark:text-white">{{ orderId }}</p>
    </div>

    <p class="mt-6 text-sm text-green-600 dark:text-green-400">
      A confirmation email has been sent to your registered address.
    </p>

    <button
      type="button"
      class="mt-6 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
      @click="router.push('/')"
    >
      Continue shopping
    </button>
  </section>
</template>
