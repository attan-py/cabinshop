<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * Step 3 — Payment (PRD §9.5).
 * Payment method selector. The actual gateway is UNRESOLVED per PRD §16,
 * so this is a placeholder with method selection + card sub-form.
 */

interface PaymentMethod {
  id: string
  label: string
  description: string
  icon: string
}

const emit = defineEmits<{ (e: 'update:method', value: string): void }>()

const methods: PaymentMethod[] = [
  {
    id: 'stripe',
    label: 'Credit / Debit Card',
    description: 'Visa, Mastercard, Amex via Stripe',
    icon: '💳',
  },
  { id: 'midtrans', label: 'Midtrans', description: 'Indonesian payment methods', icon: '🇮🇩' },
  { id: 'xendit', label: 'Xendit', description: 'E-wallet, Virtual Account, QRIS', icon: '📱' },
]

const selected = ref('stripe')
const card = ref({ number: '', name: '', expiry: '', cvc: '' })

const cardError = ref('')

const inputClass =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white'

function select(id: string): void {
  selected.value = id
  emit('update:method', id)
}

function validate(): boolean {
  if (selected.value === 'stripe') {
    cardError.value = ''
    if (card.value.number.replace(/\s/g, '').length < 12) {
      cardError.value = 'Enter a valid card number.'
      return false
    }
    if (!card.value.name.trim()) {
      cardError.value = 'Enter the name on card.'
      return false
    }
    if (!/^\d{2}\/\d{2}$/.test(card.value.expiry)) {
      cardError.value = 'Enter expiry as MM/YY.'
      return false
    }
    if (card.value.cvc.length < 3) {
      cardError.value = 'Enter a valid CVC.'
      return false
    }
  }
  emit('update:method', selected.value)
  return true
}

defineExpose({ validate })

const isCard = computed(() => selected.value === 'stripe')
</script>

<template>
  <section
    class="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
  >
    <h2 class="mb-4 text-lg font-bold text-gray-900 dark:text-white">Payment method</h2>

    <div class="space-y-3">
      <button
        v-for="method in methods"
        :key="method.id"
        type="button"
        class="flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-colors"
        :class="
          selected === method.id
            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50'
            : 'border-gray-300 hover:border-gray-400 dark:border-gray-700'
        "
        @click="select(method.id)"
      >
        <span class="text-2xl">{{ method.icon }}</span>
        <div class="flex-1">
          <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ method.label }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">{{ method.description }}</p>
        </div>
        <span
          class="h-4 w-4 rounded-full border-2"
          :class="selected === method.id ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'"
        />
      </button>
    </div>

    <!-- Card sub-form (Stripe placeholder) -->
    <div v-if="isCard" class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="sm:col-span-2">
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Card number</label
        >
        <input v-model="card.number" :class="inputClass" placeholder="4242 4242 4242 4242" />
      </div>
      <div class="sm:col-span-2">
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Name on card</label
        >
        <input v-model="card.name" :class="inputClass" />
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Expiry</label
        >
        <input v-model="card.expiry" :class="inputClass" placeholder="MM/YY" />
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">CVC</label>
        <input v-model="card.cvc" :class="inputClass" placeholder="123" maxlength="4" />
      </div>
    </div>

    <p v-if="cardError" class="mt-4 text-sm text-red-500">{{ cardError }}</p>

    <p class="mt-4 text-xs text-gray-400">
      🔒 Payment gateway selection is pending (see PRD §16). No real charge will be made.
    </p>
  </section>
</template>
