<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import StepReview from './steps/StepReview.vue'
import StepAddress from './steps/StepAddress.vue'
import StepPayment from './steps/StepPayment.vue'
import StepConfirmation from './steps/StepConfirmation.vue'
import { useCartStore } from '@/stores/cart.store'
import { useSeo } from '@/composables/useSeo'
import { useStepTransition } from '@/composables/useStepTransition'

type Step = 'review' | 'address' | 'payment' | 'confirmation'

const cart = useCartStore()
const router = useRouter()

useSeo({ title: 'Checkout' })

const steps: { id: Step; label: string }[] = [
  { id: 'review', label: 'Review' },
  { id: 'address', label: 'Address' },
  { id: 'payment', label: 'Payment' },
  { id: 'confirmation', label: 'Confirm' },
]

const stepIndex = ref(0)
const currentStep = computed<Step>(() => steps[stepIndex.value].id)
const placing = ref(false)
const orderId = ref('')
const direction = ref<1 | -1>(1)

// Refs to step components for validation.
const reviewRef = useTemplateRef<InstanceType<typeof StepReview>>('reviewRef')
const addressRef = useTemplateRef<InstanceType<typeof StepAddress>>('addressRef')
const paymentRef = useTemplateRef<InstanceType<typeof StepPayment>>('paymentRef')

// Captured form state.
const address = ref<{
  fullName: string
  street: string
  city: string
  province: string
  postcode: string
  phone: string
} | null>(null)
const paymentMethod = ref('stripe')

const stepContainerRef = ref<HTMLElement | null>(null)
const { enter: playTransition } = useStepTransition(stepContainerRef)

const total = computed(() =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: cart.currency }).format(cart.total),
)

function next(): void {
  // Validate the current step before advancing.
  if (currentStep.value === 'review') {
    if (cart.isEmpty) return
  } else if (currentStep.value === 'address') {
    if (!addressRef.value?.validate()) return
  } else if (currentStep.value === 'payment') {
    if (!paymentRef.value?.validate()) return
  }

  direction.value = 1
  if (stepIndex.value < steps.length - 1) {
    stepIndex.value++
    playTransition(1)
  }
}

function back(): void {
  if (currentStep.value === 'confirmation') return
  direction.value = -1
  if (stepIndex.value > 0) {
    stepIndex.value--
    playTransition(-1)
  }
}

async function placeOrder(): Promise<void> {
  placing.value = true
  // Simulate order placement (client-only flow per PRD §9.5).
  await new Promise((r) => setTimeout(r, 800))
  orderId.value = `CAB-${Date.now().toString(36).toUpperCase()}`
  cart.clearCart()
  placing.value = false
  stepIndex.value = steps.findIndex((s) => s.id === 'confirmation')
  playTransition(1)
}

function onAddressUpdate(value: typeof address.value): void {
  address.value = value
}

function onMethodUpdate(value: string): void {
  paymentMethod.value = value
}
</script>

<template>
  <DefaultLayout>
    <div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 class="mb-8 text-3xl font-bold text-gray-900 dark:text-white">Checkout</h1>

      <!-- Steps indicator -->
      <ol class="mb-10 flex items-center gap-2 text-sm font-medium sm:gap-4">
        <li v-for="(s, i) in steps" :key="s.id" class="flex items-center gap-2">
          <span
            class="flex h-7 w-7 items-center justify-center rounded-full"
            :class="
              stepIndex >= i
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-200 text-gray-500 dark:bg-gray-800'
            "
          >
            {{ i + 1 }}
          </span>
          <span
            class="hidden sm:inline"
            :class="stepIndex >= i ? 'text-gray-900 dark:text-white' : 'text-gray-400'"
          >
            {{ s.label }}
          </span>
          <span v-if="i < steps.length - 1" class="mx-1 text-gray-300">→</span>
        </li>
      </ol>

      <!-- Step content with transition -->
      <div ref="stepContainerRef">
        <StepReview v-if="currentStep === 'review'" ref="reviewRef" />
        <StepAddress
          v-else-if="currentStep === 'address'"
          ref="addressRef"
          @update:address="onAddressUpdate"
        />
        <StepPayment
          v-else-if="currentStep === 'payment'"
          ref="paymentRef"
          @update:method="onMethodUpdate"
        />
        <StepConfirmation v-else :order-id="orderId" />
      </div>

      <!-- Navigation -->
      <div v-if="currentStep !== 'confirmation'" class="mt-6 flex justify-between">
        <button
          v-if="stepIndex > 0"
          type="button"
          class="rounded-md border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          @click="back"
        >
          Back
        </button>
        <span v-else />

        <button
          v-if="currentStep !== 'payment'"
          type="button"
          class="rounded-md bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          :disabled="currentStep === 'review' && cart.isEmpty"
          @click="next"
        >
          Continue
        </button>
        <button
          v-else
          type="button"
          class="rounded-md bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          :disabled="placing || cart.isEmpty"
          @click="placeOrder"
        >
          {{ placing ? 'Placing…' : 'Place order' }}
        </button>
      </div>
    </div>
  </DefaultLayout>
</template>
