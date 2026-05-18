import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // Має бути імпорт

const app = createApp(App)
app.use(router) // Має бути підключення
app.mount('#app')