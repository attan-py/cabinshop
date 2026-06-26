Frontend PRD — Vue.js 3 (SSR)
1. Objective

Build a production-grade, SSR-enabled frontend application using Vue.js 3 with strong typing, predictable state management, high-performance rendering, and animation support. The frontend consumes a backend API (headless) and is deployable independently.

2. Non-Goals
No backend rendering logic
No server-side business rules
No monolithic coupling with backend framework
No legacy Vue Options API
3. Technology Stack (Fixed)
Area	Technology
Framework	Vue.js 3 (Composition API only)
Build Tool	Vite
Language	TypeScript (strict)
State	Pinia (composition-style stores)
Routing	Vue Router 4
HTTP	Axios
Styling	TailwindCSS
Animation	animejs
Rendering	Vue SSR (@vue/server-renderer)
4. Rendering Strategy (SSR)

Mode:

Server-Side Rendering for initial request
Client-side hydration after load

Benefits:

Faster First Contentful Paint (FCP)
SEO-compatible HTML output
Better performance on low-end devices

Constraints:

No browser-only APIs during SSR phase
Side effects deferred to onMounted
5. Application Architecture
frontend/
├─ server/                # SSR entry
│  ├─ index.ts
│  └─ render.ts
├─ src/
│  ├─ app.ts              # createApp()
│  ├─ main.client.ts
│  ├─ main.server.ts
│  ├─ router/
│  ├─ stores/
│  ├─ api/
│  ├─ composables/
│  ├─ layouts/
│  ├─ views/
│  └─ components/
├─ index.html
└─ vite.config.ts
6. Entry Points
Client Entry
Hydrates SSR HTML
Registers Pinia, Router, Anime adapter
Server Entry
Creates fresh app instance per request
Resolves async routes
Serializes state
7. Routing Requirements
Vue Router in history mode
Route-level code splitting
Route meta support:
requiresAuth
layout
seo

SSR rule:
All async route data must be resolvable before render.

8. State Management (Pinia)

Rules

Composition-style stores only
No shared singleton state across SSR requests
State must be serializable

Categories

auth.store.ts
ui.store.ts
domain/*.store.ts
9. API Layer (Axios)

Design

Single Axios instance
Environment-based base URL
Interceptors:
Attach auth token
Handle 401 refresh
SSR-safe (no window access)
src/api/http.ts
10. Authentication Flow
SSR request → no auth
Client hydration
Token read from storage (client only)
Axios interceptor attaches token
Router guard enforces auth
Refresh token on expiration

SSR constraint:
Authentication logic executes client-side only.

11. Styling (TailwindCSS)
Utility-first only
No scoped CSS
No @apply
Responsive-first
Dark mode via class strategy
12. Animation System (animejs)

Usage Rules

Client-only execution
Wrapped in composables
No SSR execution
useAnime()

Targets

Page transitions
Micro-interactions
UI feedback
13. SEO Requirements
SSR HTML must include:
<title>
<meta description>
Route-based SEO metadata
No runtime DOM mutation for SEO
14. Performance Requirements
Hydration < 100ms (mid device)
Zero blocking scripts
Tree-shaken builds
Route-level lazy loading
15. Security Requirements
No secrets in frontend
No hardcoded API keys
CSP-compatible output
XSS-safe rendering
16. Environment Configuration
Client (.env)
VITE_API_URL=
VITE_APP_NAME=
Server
Reads same env variables
No divergence between SSR and CSR config
17. Deployment Expectations
Node.js SSR server
Reverse proxy (Nginx)
Static assets served separately
Horizontal scaling enabled (stateless)
18. Acceptance Criteria
First request returns fully rendered HTML
Hydration without mismatch warnings
Pinia state isolated per request
Anime.js never runs on server
API errors handled consistently
Build passes TypeScript strict mode
19. Future Extensions (Out of Scope)
Streaming SSR
Edge rendering
i18n
PWA
20. Recommendation

This stack is optimal without Nuxt when:

Full architectural control is required
Custom SSR pipeline is needed
Tight backend integration is avoided

If speed-to-market is prioritized over control, Nuxt would replace this stack.
For maximum control and predictability, this PRD is the correct choice.