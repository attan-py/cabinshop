import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

// Augment route meta with the fields described in the PRD.
declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    layout?: 'default' | 'shop' | 'auth'
    ssr?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/home/HomePage.vue'),
    meta: { layout: 'default', ssr: true },
  },
  {
    path: '/products',
    name: 'products',
    component: () => import('@/pages/products/ProductsPage.vue'),
    meta: { layout: 'shop', ssr: true },
  },
  {
    path: '/product/:id',
    name: 'product-detail',
    component: () => import('@/pages/product/ProductDetailPage.vue'),
    meta: { layout: 'shop', ssr: true },
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('@/pages/cart/CartPage.vue'),
    meta: { layout: 'default', ssr: false },
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('@/pages/checkout/CheckoutPage.vue'),
    meta: { layout: 'default', requiresAuth: true, ssr: false },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login/LoginPage.vue'),
    meta: { layout: 'auth', ssr: false },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { layout: 'default' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

// Auth guard. Authentication state is client-only per the PRD.
router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  return true
})

export default router
