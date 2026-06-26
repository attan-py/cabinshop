<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { sanitizeText, sanitizePostcode, sanitizePhone } from '@/utils/sanitize'

/**
 * Step 2 — Address (PRD §9.5).
 * Saved addresses (mock) or new entry form with validation.
 */

interface AddressForm {
  fullName: string
  street: string
  city: string
  province: string
  postcode: string
  phone: string
}

const emit = defineEmits<{ (e: 'update:address', value: AddressForm): void }>()

// Mock saved addresses for an authenticated user.
const savedAddresses = ref<AddressForm[]>([
  {
    fullName: 'Jordan Lee',
    street: '12 Birchwood Lane',
    city: 'Aspen',
    province: 'CO',
    postcode: '81611',
    phone: '+1 555 0100',
  },
])

const selectedId = ref<number | 'new'>(0)
const showNewForm = computed(() => selectedId.value === 'new')

const form = reactive<AddressForm>({
  fullName: '',
  street: '',
  city: '',
  province: '',
  postcode: '',
  phone: '',
})

const errors = reactive<Record<keyof AddressForm, string>>({
  fullName: '',
  street: '',
  city: '',
  province: '',
  postcode: '',
  phone: '',
})

const inputClass =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white'

function validate(): boolean {
  let valid = true
  const f = showNewForm.value ? form : savedAddresses.value[selectedId.value as number]
  if (!f) return false

  if (showNewForm.value) {
    errors.fullName = f.fullName.trim() ? '' : 'Full name is required.'
    errors.street = f.street.trim() ? '' : 'Street address is required.'
    errors.city = f.city.trim() ? '' : 'City is required.'
    errors.province = f.province.trim() ? '' : 'Province is required.'
    errors.postcode = sanitizePostcode(f.postcode) ? '' : 'Enter a valid postcode.'
    errors.phone = sanitizePhone(f.phone).length >= 6 ? '' : 'Enter a valid phone number.'
    valid = Object.values(errors).every((e) => !e)
  }

  if (valid) {
    const sanitised: AddressForm = showNewForm.value
      ? {
          fullName: sanitizeText(form.fullName),
          street: sanitizeText(form.street),
          city: sanitizeText(form.city),
          province: sanitizeText(form.province),
          postcode: sanitizePostcode(form.postcode) || form.postcode,
          phone: sanitizePhone(form.phone),
        }
      : { ...f }
    emit('update:address', sanitised)
  }
  return valid
}

defineExpose({ validate })
</script>

<template>
  <section
    class="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
  >
    <h2 class="mb-4 text-lg font-bold text-gray-900 dark:text-white">Shipping address</h2>

    <!-- Saved addresses -->
    <div v-if="savedAddresses.length" class="mb-6 space-y-3">
      <button
        v-for="(addr, i) in savedAddresses"
        :key="i"
        type="button"
        class="w-full rounded-lg border p-4 text-left transition-colors"
        :class="
          selectedId === i
            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50'
            : 'border-gray-300 hover:border-gray-400 dark:border-gray-700'
        "
        @click="selectedId = i"
      >
        <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ addr.fullName }}</p>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          {{ addr.street }}, {{ addr.city }}, {{ addr.province }} {{ addr.postcode }}
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400">{{ addr.phone }}</p>
      </button>

      <button
        type="button"
        class="w-full rounded-lg border border-dashed border-gray-300 p-4 text-center text-sm font-medium text-indigo-600 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
        @click="selectedId = 'new'"
      >
        + Add new address
      </button>
    </div>

    <!-- New address form -->
    <div v-if="showNewForm" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="sm:col-span-2">
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Full name</label
        >
        <input v-model="form.fullName" :class="inputClass" placeholder="Jane Doe" />
        <p v-if="errors.fullName" class="mt-1 text-xs text-red-500">{{ errors.fullName }}</p>
      </div>
      <div class="sm:col-span-2">
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Street address</label
        >
        <input v-model="form.street" :class="inputClass" placeholder="123 Main St" />
        <p v-if="errors.street" class="mt-1 text-xs text-red-500">{{ errors.street }}</p>
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">City</label>
        <input v-model="form.city" :class="inputClass" />
        <p v-if="errors.city" class="mt-1 text-xs text-red-500">{{ errors.city }}</p>
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Province</label
        >
        <input v-model="form.province" :class="inputClass" />
        <p v-if="errors.province" class="mt-1 text-xs text-red-500">{{ errors.province }}</p>
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >Postcode</label
        >
        <input v-model="form.postcode" :class="inputClass" placeholder="12345" />
        <p v-if="errors.postcode" class="mt-1 text-xs text-red-500">{{ errors.postcode }}</p>
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
        <input v-model="form.phone" :class="inputClass" placeholder="+1 555 0100" />
        <p v-if="errors.phone" class="mt-1 text-xs text-red-500">{{ errors.phone }}</p>
      </div>
    </div>
  </section>
</template>
