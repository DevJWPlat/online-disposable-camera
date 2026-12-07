import { createApp } from 'vue'
import './style.css'

// Keep the marketing app unchanged and load the demo only on its own paths.
// Native links intentionally provide browser back/forward and refresh support.
const path = window.location.pathname.replace(/\/+$/, '')
const isDemo = path === '/try' || path.startsWith('/try/')

async function bootstrap() {
  if (isDemo) {
    document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1.0, viewport-fit=cover')
    document.title = 'Try Online Disposable Camera | Interactive Demo'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#111014')
  }
  const { default: App } = isDemo
    ? await import('./demo/DemoApp.vue')
    : await import('./App.vue')
  createApp(App).mount('#app')
}

bootstrap()
