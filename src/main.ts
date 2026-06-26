import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './assets/style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// Setup body classes
document.body.classList.add('min-h-full', 'relative')

// Mount app
app.mount('#app')
