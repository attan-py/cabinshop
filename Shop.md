# Cabin — Product Requirements Document

**Version:** 2.0  
**Status:** Active  
**Stack:** Vue 3 · SSR · TypeScript  
**Last Updated:** 2025

---

## Table of Contents

1. [Purpose & Scope](#1-purpose--scope)
2. [Tech Stack](#2-tech-stack)
3. [Route Definitions](#3-route-definitions)
4. [Layout System](#4-layout-system)
5. [Folder Structure](#5-folder-structure)
6. [SSR Architecture](#6-ssr-architecture)
7. [Pinia Stores](#7-pinia-stores)
8. [API Layer](#8-api-layer)
9. [Page Flows](#9-page-flows)
   - [9.1 Home Page `/`](#91-home-page-)
   - [9.2 Product Listing `/products`](#92-product-listing-products)
   - [9.3 Product Detail `/product/:id`](#93-product-detail-productid)
   - [9.4 Cart `/cart`](#94-cart-cart)
   - [9.5 Checkout `/checkout`](#95-checkout-checkout)
   - [9.6 Login `/login`](#96-login-login)
10. [Cart System](#10-cart-system)
11. [Animation System](#11-animation-system)
12. [SEO & Meta Tags](#12-seo--meta-tags)
13. [Performance Targets](#13-performance-targets)
14. [Security Requirements](#14-security-requirements)
15. [Acceptance Criteria](#15-acceptance-criteria)
16. [Open Questions](#16-open-questions)

---

## 1. Purpose & Scope

Cabin is an SSR-first e-commerce frontend delivering product discovery, cart management, and checkout through a stateless REST backend. This document covers the **frontend surface only** — backend contracts are defined separately in the API spec.

**Out of scope:** Backend implementation, payment gateway integration, CMS/content authoring, and A/B testing infrastructure.

---

## 2. Tech Stack

All stack choices below are fixed and may not be substituted without a separate ADR.

| Layer      | Technology               | Version           |
| ---------- | ------------------------ | ----------------- |
| Framework  | Vue 3 (Composition API)  | 3.4+              |
| SSR Engine | @vue/server-renderer     | 3.4+              |
| Build      | Vite                     | 5.x               |
| Language   | TypeScript (strict mode) | 5.x               |
| State      | Pinia                    | 2.x               |
| Router     | Vue Router 4             | 4.x               |
| HTTP       | Axios                    | 1.x               |
| Styling    | TailwindCSS              | 3.x               |
| Animation  | anime.js                 | 3.x · client-only |

---

## 3. Route Definitions

Every route carries typed `meta`: `requiresAuth: boolean`, `layout: "default" | "shop" | "auth"`, `ssr: boolean`.

| Route          | Description                           | SSR     | Access        | Layout  |
| -------------- | ------------------------------------- | ------- | ------------- | ------- |
| `/`            | Home — featured products              | Yes     | Public        | default |
| `/products`    | Product listing                       | Yes     | Public        | shop    |
| `/product/:id` | Product detail                        | Yes     | Public        | shop    |
| `/cart`        | Cart view — SSR renders shell only    | Partial | Public        | default |
| `/checkout`    | Checkout flow — fully client-rendered | No      | Auth required | default |
| `/login`       | Authentication                        | No      | Public        | auth    |

---

## 4. Layout System

### 4.1 `default` Layout

**Used by:** `/`, `/cart`, `/login`

**Structure:**

```
┌──────────────────────────────────────────────┐
│  HEADER (sticky)                             │
│  [ Search ]  [ Logo ]  [ Cart Icon ] [ Auth ]│
├──────────────────────────────────────────────┤
│                                              │
│  CONTENT SLOT (full-width)                   │
│                                              │
├──────────────────────────────────────────────┤
│  FOOTER                                      │
│  [ Links ]  [ Legal ]  [ Social ]            │
└──────────────────────────────────────────────┘
```

**Behaviours:**

- Header is sticky on scroll
- Cart icon shows live item count badge
- Auth controls toggle between Login button and User menu (avatar + dropdown)
- Footer contains nav links, legal pages, and social icons

---

### 4.2 `shop` Layout

**Used by:** `/products`, `/product/:id`

**Structure:**

```
┌──────────────────────────────────────────────┐
│  HEADER (sticky)                             │
├───────────────┬──────────────────────────────┤
│               │                              │
│  SIDEBAR      │  PRODUCT GRID / DETAIL       │
│  (collapsible)│  (infinite scroll container) │
│               │                              │
│  [ Filters ]  │                              │
│  - Category   │                              │
│  - Price      │                              │
│  - Rating     │                              │
└───────────────┴──────────────────────────────┘
```

**Behaviours:**

- Sidebar collapses to an overlay drawer on mobile
- Filter changes update URL query params and reload grid
- Infinite scroll container triggers next batch fetch on scroll

---

### 4.3 `auth` Layout

**Used by:** `/login`, future `/register`

**Structure:**

```
┌──────────────────────────────────────────────┐
│  HEADER (stripped)                           │
│  [ Logo only ]                               │
├──────────────────────────────────────────────┤
│                                              │
│         ┌────────────────────┐               │
│         │  FORM CONTAINER    │               │
│         │  (max-width 400px) │               │
│         │  centered          │               │
│         └────────────────────┘               │
│                                              │
└──────────────────────────────────────────────┘
```

**Behaviours:**

- No footer
- Minimal chrome — focus on the form
- Centered vertically and horizontally

---

## 5. Folder Structure

```
frontend/
├── server/
│   ├── index.ts          # Node SSR entry point
│   ├── render.ts         # renderToString pipeline
│   └── template.html     # HTML shell
└── src/
    ├── api/
    │   ├── http.ts           # Axios singleton + interceptors
    │   ├── auth.api.ts       # login, logout, refresh endpoints
    │   ├── product.api.ts    # listing, detail, search endpoints
    │   └── cart.api.ts       # add, remove, sync endpoints
    ├── app.ts                # createApp factory (called per request on server)
    ├── entry-client.ts       # Hydration entry
    ├── entry-server.ts       # SSR entry (exports render fn)
    ├── components/           # Shared UI components
    │   ├── CartDrawer.vue
    │   ├── ProductCard.vue
    │   ├── SkeletonCard.vue
    │   └── UndoToast.vue
    ├── composables/          # Reusable logic
    │   ├── useCart.ts
    │   ├── useAnime.ts
    │   ├── useGridReveal.ts
    │   ├── useDrawer.ts
    │   ├── useStepTransition.ts
    │   ├── usePageTransition.ts
    │   ├── useCartPulse.ts
    │   └── useHead.ts
    ├── layouts/
    │   ├── DefaultLayout.vue
    │   ├── ShopLayout.vue
    │   └── AuthLayout.vue
    ├── pages/
    │   ├── home/
    │   │   └── HomePage.vue
    │   ├── products/
    │   │   └── ProductsPage.vue
    │   ├── product/
    │   │   └── ProductDetailPage.vue
    │   ├── cart/
    │   │   └── CartPage.vue
    │   └── checkout/
    │       ├── CheckoutPage.vue
    │       ├── steps/
    │       │   ├── StepReview.vue
    │       │   ├── StepAddress.vue
    │       │   ├── StepPayment.vue
    │       │   └── StepConfirmation.vue
    ├── router/
    │   └── index.ts          # Route definitions with typed meta
    ├── stores/
    │   ├── auth.store.ts
    │   ├── product.store.ts
    │   └── cart.store.ts
    ├── styles/
    │   └── main.css          # Tailwind imports + global tokens
    └── utils/
        ├── isBrowser.ts
        └── sanitize.ts
```

---

## 6. SSR Architecture

> **Hard rules — zero exceptions:**
>
> - Every request creates a fresh app instance via `createApp()`
> - Pinia is request-scoped
> - No browser APIs (`window`, `document`, `localStorage`) may execute on the server
> - Violations will cause cross-request state leaks

### Data Prefetch Flow

```
Incoming Request
      │
      ▼
Router matches route
      │
      ▼
route.prefetch() hook runs (server-side)
      │
      ├─── productStore.fetchProducts()     (for /products)
      ├─── productStore.fetchById(id)       (for /product/:id)
      └─── authStore hydration              (for auth-aware routes)
      │
      ▼
renderToString() renders component tree
      │
      ▼
Pinia state serialized → window.__PINIA_STATE__
      │
      ▼
State embedded in HTML shell
      │
      ▼
HTML sent to client
      │
      ▼
Client reads window.__PINIA_STATE__
      │
      ▼
Hydration — no duplicate network requests
```

### Hydration Contract

Hydration mismatches are treated as **build-breaking failures**, not warnings.

- CI runs a mismatch-check step against all three SSR routes: `/`, `/products`, `/product/:id`
- Any mismatch blocks merging to `main`

---

## 7. Pinia Stores

### `authStore`

| Key            | Type             | Description               |
| -------------- | ---------------- | ------------------------- |
| `user`         | `User \| null`   | Authenticated user object |
| `accessToken`  | `string \| null` | Stored in-memory only     |
| `refreshToken` | `string \| null` | Stored in HttpOnly cookie |

**Actions:**

| Action               | Description                                   |
| -------------------- | --------------------------------------------- |
| `login(credentials)` | POST to auth endpoint, store tokens           |
| `logout()`           | Clear in-memory token, call logout API        |
| `refresh()`          | Use refresh cookie to obtain new access token |

**Server-safe:** Yes

---

### `productStore`

| Key             | Type              | Description                |
| --------------- | ----------------- | -------------------------- |
| `products[]`    | `Product[]`       | Current listing page items |
| `productDetail` | `Product \| null` | Currently viewed product   |
| `filters`       | `FilterState`     | Active filter values       |
| `pagination`    | `PaginationState` | Page, total, hasMore       |

**Actions:**

| Action                    | Description                           |
| ------------------------- | ------------------------------------- |
| `fetchProducts(filters?)` | Load product listing (first 25 items) |
| `fetchById(id)`           | Load single product for detail page   |
| `setFilters(filters)`     | Update filters, reflect in URL params |

**Server-safe:** Yes

---

### `cartStore`

| Key         | Type         | Description                |
| ----------- | ------------ | -------------------------- |
| `items[]`   | `CartItem[]` | Current cart items         |
| `itemCount` | `number`     | Total item count (badge)   |
| `subtotal`  | `number`     | Calculated subtotal        |
| `currency`  | `string`     | Currency code (e.g. `IDR`) |

**Actions:**

| Action               | Description                              |
| -------------------- | ---------------------------------------- |
| `add(item)`          | Add item, sync to API if authed          |
| `remove(id)`         | Remove item, sync to API if authed       |
| `updateQty(id, qty)` | Update qty (local-only, debounced 500ms) |
| `sync()`             | Reconcile localStorage with server cart  |
| `clear()`            | Empty cart after order confirmed         |

**Server-safe:** No — skip entirely on server; client initialises after mount.

### Cart Persistence Rules

| Scenario           | Source of Truth                 | API Sync             |
| ------------------ | ------------------------------- | -------------------- |
| Guest user         | `localStorage` only             | None                 |
| Authenticated user | `localStorage` (synced to API)  | On add/remove        |
| Qty updates        | `localStorage`                  | Debounced 500ms      |
| Login merge        | Take higher qty from both carts | Automatic, no prompt |

Cart state is **never hydrated from the server**.

---

## 8. API Layer

`http.ts` exports a configured Axios singleton.

**Rules:**

- On the server, the Axios instance is created **per-request** — never at module scope
- All network calls flow through typed API modules — no component imports Axios directly

### Interceptors

**Request interceptor:**

- Attach `Authorization: Bearer {accessToken}` from `authStore`

**Response interceptor (401 handling):**

```
401 Received
      │
      ▼
Attempt silent refresh via authStore.refresh()
      │
      ├── Success → retry original request once
      └── Failure → redirect to /login
```

**Error normalisation:**
All errors are normalized to a typed `ApiError` shape before reaching components:

```typescript
interface ApiError {
  status: number
  code: string
  message: string
  detail?: unknown
}
```

---

## 9. Page Flows

---

### 9.1 Home Page `/`

**Route meta:** `{ requiresAuth: false, layout: "default", ssr: true }`

#### Purpose

Entry point and product discovery. Showcases featured/curated products.

#### SSR Behaviour

Full HTML rendered server-side including featured product cards and meta tags.

#### Components

- Hero banner (static or CMS-driven)
- Featured Products grid (SSR-prefetched)
- Category quick-links
- Promotional banners

#### Page Flow

```
User visits /
      │
      ▼
Server: prefetch() → productStore.fetchFeatured()
      │
      ▼
SSR renders: hero + featured grid + meta tags
      │
      ▼
HTML sent → client hydrates
      │
      ▼
useGridReveal() → staggered card fade-in
      │
      ▼
User clicks product card
      │
      ├── → router.push('/product/:id')
      └── User clicks category link
              │
              └── → router.push('/products?category=X')
```

#### SEO Meta (applied server-side)

```html
<title>Cabin — Modern Home Essentials</title>
<meta name="description" content="..." />
<meta property="og:title" content="..." />
<meta property="og:image" content="..." />
<link rel="canonical" href="https://cabin.store/" />
```

---

### 9.2 Product Listing `/products`

**Route meta:** `{ requiresAuth: false, layout: "shop", ssr: true }`

#### Purpose

Browseable, filterable product grid with infinite scroll.

#### SSR Behaviour

Initial 25 items rendered server-side. Filter state from URL query params applied before render.

#### Components

- ShopLayout (sidebar + grid)
- ProductCard (×25 initial)
- SkeletonCard (while loading next batch)
- FilterPanel (category, price range, rating)
- InfiniteScrollSentinel

#### Page Flow

```
User visits /products (or /products?category=X&minRating=4)
      │
      ▼
Server: parse query params → setFilters() → fetchProducts()
      │
      ▼
SSR renders first 25 cards + active filter state + meta tags
      │
      ▼
Client hydrates
      │
      ▼
useGridReveal() → staggered card fade-in
      │
      ├── User changes filter
      │       │
      │       ▼
      │   URL query params updated → fetchProducts(newFilters)
      │   SkeletonCards shown during fetch
      │   New grid renders
      │
      └── User scrolls to bottom
              │
              ▼
          InfiniteScrollSentinel triggers
              │
              ▼
          fetchProducts({ page: next }) → append 25 more cards
          SkeletonCards shown at bottom during fetch
```

#### Filter State (URL Query Params)

| Param       | Type           | Example             |
| ----------- | -------------- | ------------------- |
| `category`  | `string`       | `?category=chairs`  |
| `minPrice`  | `number`       | `?minPrice=100000`  |
| `maxPrice`  | `number`       | `?maxPrice=5000000` |
| `minRating` | `number (1–5)` | `?minRating=4`      |

Filter params are reflected in the URL and SSR-rendered correctly when linked directly.

#### SEO Meta (applied server-side)

```html
<title>Products — Cabin</title>
<meta name="description" content="Browse our full collection..." />
<link rel="canonical" href="https://cabin.store/products" />
```

---

### 9.3 Product Detail `/product/:id`

**Route meta:** `{ requiresAuth: false, layout: "shop", ssr: true }`

#### Purpose

Full product information, variant selection, and add-to-cart.

#### SSR Behaviour

Full product data prefetched. Hero image preloaded via `<link rel="preload">` injected during SSR.

#### Components

- ImageGallery (hero + lazy-loaded thumbnails)
- VariantSelector (size, color)
- AddToCartButton
- CartDrawer (slides in on add)
- RelatedProducts (client-loaded, not SSR)

#### Page Flow

```
User visits /product/42
      │
      ▼
Server: productStore.fetchById(42)
      │
      ▼
SSR renders: gallery + details + variants + meta tags
Hero image → <link rel="preload"> injected
      │
      ▼
Client hydrates
      │
      ├── User selects variant (size/color)
      │       │
      │       └── Local state update (no API call)
      │
      ├── User clicks Add to Cart
      │       │
      │       ▼
      │   cartStore.add(item)
      │       │
      │       ├── localStorage updated immediately
      │       ├── Cart drawer opens (useDrawer animation)
      │       ├── useCartPulse() → header cart icon pulses
      │       └── If authenticated → API sync
      │
      └── Client: RelatedProducts fetch (after mount)
              │
              └── Rendered below fold, no SSR
```

#### Image Gallery Behaviour

- Hero image: full-width, eager-loaded
- Thumbnails: `loading="lazy"` with explicit `width`/`height`
- Click thumbnail → swap hero image (no page navigation)

#### SEO Meta (product-specific, applied server-side)

```html
<title>{product.name} — Cabin</title>
<meta name="description" content="{product.shortDescription}" />
<meta property="og:title" content="{product.name}" />
<meta property="og:description" content="{product.shortDescription}" />
<meta property="og:image" content="{product.images[0].url}" />
<meta property="og:url" content="https://cabin.store/product/{product.id}" />
<link rel="canonical" href="https://cabin.store/product/{product.id}" />
```

---

### 9.4 Cart `/cart`

**Route meta:** `{ requiresAuth: false, layout: "default", ssr: "partial" }`

#### Purpose

Review and edit cart contents before proceeding to checkout.

#### SSR Behaviour

SSR renders the **shell only** (header, layout, empty cart container). Cart items are loaded entirely client-side from `localStorage` after mount — no cart data in SSR output.

#### Components

- CartItemRow (×N)
- QtyEditor
- RemoveButton + UndoToast
- OrderSummary (subtotal, estimated total)
- CouponInput (checkout flow preview)
- CheckoutCTA button

#### Page Flow

```
User navigates to /cart
      │
      ▼
SSR: renders shell (layout + empty container)
No cart data in SSR output
      │
      ▼
Client mounts → cartStore.sync() reads localStorage
      │
      ▼
Cart items rendered
      │
      ├── User changes item quantity
      │       │
      │       ▼
      │   updateQty(id, qty) — local update immediately
      │   Debounced 500ms → API sync (if authenticated)
      │   Min qty = 1 (enforced in store)
      │
      ├── User removes item
      │       │
      │       ▼
      │   remove(id) — local update immediately
      │   UndoToast shown for 4 seconds
      │   API sync (if authenticated)
      │       │
      │       └── User clicks Undo within 4s
      │               │
      │               └── Item re-added, toast dismissed
      │
      └── User clicks Proceed to Checkout
              │
              ├── If authenticated → router.push('/checkout')
              └── If guest → router.push('/login?next=/checkout')
```

#### Cart Empty State

When cart is empty, display:

- Illustration / empty state message
- CTA: "Continue Shopping" → `/products`

---

### 9.5 Checkout `/checkout`

**Route meta:** `{ requiresAuth: true, layout: "default", ssr: false }`

#### Purpose

Multi-step, fully client-rendered checkout flow.

#### SSR Behaviour

No SSR. Route is skipped entirely on the server.

#### Auth Guard

```
User visits /checkout
      │
      ├── Authenticated → render checkout
      └── Unauthenticated → redirect to /login?next=/checkout
```

#### Step-by-Step Flow

```
                    ┌─────────────────────────────────────┐
                    │     CHECKOUT FLOW (client-only)      │
                    └─────────────────────────────────────┘

Step 1: Review
──────────────
User sees editable cart summary
  - Can change qty / remove items inline
  - Can apply coupon code
  - Validation: cart must not be empty
  │
  ▼ [Continue]

Step 2: Address
───────────────
User sees saved addresses (if any) OR new address form
  Fields: Full name, Street, City, Province, Postcode, Phone
  Validation: All required fields, postcode format check
  │
  ▼ [Continue]

Step 3: Payment
───────────────
User selects payment method:
  ○ Stripe (card)
  ○ Midtrans (Indonesian payments)
  ○ Xendit (e-wallet, VA, QRIS)

  [UNRESOLVED: Payment gateway decision required — see Open Questions]
  Validation: Valid payment method must be selected
  │
  ▼ [Place Order]

Step 4: Confirmation
─────────────────────
Order ID displayed
cartStore.clear() called
Confirmation email triggered (backend)
  │
  ▼ [Continue Shopping] → router.push('/')
```

#### Step Component Details

**StepReview.vue**

- Mirrors cart page item list (editable inline)
- Coupon input field + Apply button
- Order subtotal displayed
- Disabled state if cart is empty

**StepAddress.vue**

- If authenticated + saved addresses exist: show address picker cards
- "Add new address" expands inline form
- Fields: Full Name, Street Address, City, Province, Postal Code, Phone Number
- Client-side validation before proceeding
- Postcode regex validation (format depends on locale)

**StepPayment.vue**

- Radio group of available payment methods
- Each method shows logo + brief description
- Payment method detail sub-form (card fields for Stripe, etc.)
- Selected method highlighted

**StepConfirmation.vue**

- Order ID prominently displayed
- "Thank you" message + summary
- Email confirmation notice
- CTA to continue shopping

#### Step Navigation

```typescript
type CheckoutStep = 'review' | 'address' | 'payment' | 'confirmation'
```

- Back button available on all steps except Confirmation
- Step progress indicator shown at top
- `useStepTransition()` — horizontal slide + fade between steps (220ms)
- Step state not persisted — refresh on any step returns to Step 1

---

### 9.6 Login `/login`

**Route meta:** `{ requiresAuth: false, layout: "auth", ssr: false }`

#### Purpose

Authenticate the user. Supports direct access and redirect-back flow.

#### SSR Behaviour

No SSR. Fully client-rendered.

#### Components

- LoginForm (email + password)
- Error message display
- "Forgot password" link (out of scope for v1)
- "Continue as guest" link → `/products`

#### Page Flow

```
User visits /login (or /login?next=/checkout)
      │
      ▼
Auth layout renders (logo only, centered form)
      │
      ▼
User enters credentials → submits form
      │
      ▼
authStore.login(credentials) called
      │
      ├── Success
      │       │
      │       ├── accessToken stored in Pinia (memory)
      │       ├── refreshToken stored in HttpOnly cookie
      │       ├── cartStore.sync() called (merge guest ↔ server cart)
      │       └── Redirect:
      │               ├── If ?next param → router.push(next)
      │               └── Default → router.push('/')
      │
      └── Failure
              │
              └── Display error message inline
                  Form remains, user can retry
```

#### Guest Cart Merge on Login

```
Login success
      │
      ▼
cartStore.sync()
      │
      ▼
Compare localStorage (guest) vs API (server) cart items
      │
      ▼
For each conflicting item: take higher quantity
No user prompt — automatic reconciliation
      │
      ▼
Merged cart written to localStorage + API
```

---

## 10. Cart System

### Action Reference

| Action               | Local Update | API Sync        | Notes                        |
| -------------------- | ------------ | --------------- | ---------------------------- |
| `add(item)`          | Immediate    | Yes (auth only) | Triggers cart drawer open    |
| `remove(id)`         | Immediate    | Yes (auth only) | Undo toast for 4s            |
| `updateQty(id, qty)` | Immediate    | Debounced 500ms | Min qty = 1                  |
| `sync()`             | Reconciles   | Always          | Called on login, app mount   |
| `clear()`            | Immediate    | Yes (auth only) | Called after order confirmed |

### Cart Drawer

Triggered by `add(item)` action. Slides in from right (280ms ease-out via `useDrawer()`).

**Drawer contents:**

- List of current cart items with qty and price
- Subtotal
- "View Cart" → `/cart`
- "Checkout" → `/checkout` (or login redirect)
- Close button + click-outside to dismiss

### Cart Icon (Header)

- Displays live `cartStore.itemCount` badge
- `useCartPulse()` triggers scale pulse (300ms) on `add()`

---

## 11. Animation System

> **Rule:** anime.js runs **client-only**. All animation logic lives in composables and is guarded with `onMounted` + `isBrowser` check. Importing anime.js in any server-executed path is a hard failure.

### `prefers-reduced-motion` Rule

All composables check `window.matchMedia('(prefers-reduced-motion: reduce)')` before running. If `true`, **zero animation** is applied.

### Composable Reference

| Composable            | Trigger                | Animation                              | Duration       |
| --------------------- | ---------------------- | -------------------------------------- | -------------- |
| `useGridReveal()`     | Product grid mount     | Staggered fade-in, 40ms delay per card | —              |
| `useDrawer()`         | Cart drawer open/close | Slide-in from right                    | 280ms ease-out |
| `useStepTransition()` | Checkout step change   | Horizontal slide + fade                | 220ms          |
| `usePageTransition()` | Route change           | Opacity fade enter/leave               | 150ms          |
| `useCartPulse()`      | Add to cart            | Cart icon scale pulse                  | 300ms          |

### Guard Pattern

```typescript
// All animation composables follow this pattern
import { onMounted } from 'vue'
import { isBrowser } from '@/utils/isBrowser'

export function useGridReveal() {
  onMounted(() => {
    if (!isBrowser()) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // anime.js animation here
  })
}
```

---

## 12. SEO & Meta Tags

Applied to SSR routes only: `/`, `/products`, `/product/:id`.

Tags are populated during the **server render pass** — not injected client-side after hydration.

### Tag Reference

| Tag                                 | Applied on          |
| ----------------------------------- | ------------------- |
| `<title>`                           | All SSR routes      |
| `<meta name="description">`         | All SSR routes      |
| `<meta property="og:title">`        | All SSR routes      |
| `<meta property="og:description">`  | All SSR routes      |
| `<meta property="og:image">`        | All SSR routes      |
| `<meta property="og:url">`          | All SSR routes      |
| `<link rel="canonical">`            | All SSR routes      |
| `<link rel="preload">` (hero image) | `/product/:id` only |

### Product Detail Override

Product detail pages use `product.name` and `product.images[0]` as OG values (see Section 9.3).

### Implementation

Via `useHead()` composable, called in each page component's `setup()`:

```typescript
useHead({
  title: computed(() => `${product.value.name} — Cabin`),
  meta: [
    { name: 'description', content: computed(() => product.value.shortDescription) },
    { property: 'og:title', content: computed(() => product.value.name) },
    // ...
  ],
})
```

---

## 13. Performance Targets

| Metric               | Target              | Measured By               |
| -------------------- | ------------------- | ------------------------- |
| SSR TTFB             | < 200ms (p95)       | Server-side timing header |
| Hydration mismatches | 0                   | CI check on merge to main |
| Product image LCP    | < 2.5s on 4G        | Lighthouse CI             |
| JS bundle (initial)  | < 120kb gzipped     | Vite bundle analyzer      |
| Route chunk size     | < 30kb gzipped each | Vite bundle analyzer      |

### Image Optimisation Rules

- All product images use `loading="lazy"` and explicit `width`/`height` to prevent layout shift
- Hero image on `/product/:id` uses `<link rel="preload">` injected during SSR
- Thumbnails in gallery are lazy-loaded

---

## 14. Security Requirements

### Token Storage

| Token          | Storage              | Accessible to JS |
| -------------- | -------------------- | ---------------- |
| `accessToken`  | Pinia in-memory only | Yes (required)   |
| `refreshToken` | `HttpOnly` cookie    | No               |

If a cookie-based approach is unavailable, the tradeoff must be documented before using `localStorage`.

### Input Sanitisation

- All checkout form inputs sanitized before submission
- No raw user strings rendered via `v-html` — zero exceptions

### SSR State Security

The serialized Pinia state embedded in the HTML shell **must be scrubbed of tokens** before injection. `authStore` tokens must never appear in `window.__PINIA_STATE__`.

### CSRF

API requests from authenticated users include a CSRF token header. Coordination required with backend team on implementation.

---

## 15. Acceptance Criteria

| #   | Criteria                       | Verification                                                                                               |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1   | SSR renders correctly          | `curl` with JS disabled returns populated HTML + correct meta tags for `/`, `/products`, `/product/:id`    |
| 2   | Zero hydration mismatches      | CI mismatch check passes on all three SSR routes; any mismatch = build failure                             |
| 3   | Cart persists across sessions  | Guest: items survive hard refresh (localStorage). Auth: server-synced cart visible on new device login     |
| 4   | Filters work and are shareable | Filter state reflected in URL params; SSR renders correctly when linked directly                           |
| 5   | Checkout is protected          | Unauthenticated access redirects to `/login?next=/checkout`; payment step placeholder is present but gated |
| 6   | Animations are client-only     | SSR output contains no anime.js artifacts; `prefers-reduced-motion` disables all animations                |
| 7   | API layer is decoupled         | No component imports Axios directly; all network calls go through typed API modules                        |
| 8   | Performance targets met        | Lighthouse CI passes TTFB and LCP thresholds on product detail page (4G throttled)                         |
| 9   | Cart merge on login            | Guest + server cart merged automatically by taking the higher quantity                                     |
| 10  | Token security                 | `accessToken` never written to `localStorage` or `sessionStorage`; absent from SSR HTML output             |

---

## 16. Open Questions

| #   | Topic                      | Status            | Detail                                                                                                                                                                         |
| --- | -------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Payment gateway            | **🔴 Unresolved** | Stripe, Midtrans, or Xendit? Decision needed before checkout milestone. Impacts: payment step component, security requirements, CSP headers, and server-side order processing. |
| 2   | Product listing pagination | **✅ Resolved**   | Infinite scroll — 25 items per batch. Applied to `/products` and search results.                                                                                               |
| 3   | Cart merge on login        | **✅ Resolved**   | Take the higher quantity from both carts. No user prompt — automatic reconciliation.                                                                                           |
| 4   | Edge SSR / CDN caching     | **🟡 Deferred**   | Not in scope for v1. If traffic exceeds single-region capacity, revisit: Cloudflare Workers edge SSR, product cache layer, event-driven cart sync API.                         |

---

_End of Document — Cabin PRD v2.0_
