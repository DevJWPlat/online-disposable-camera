<script setup>
import logo from '@/assets/brand/logo-stacked.png'
import icon from '@/assets/brand/icon.png'
import demoQr from './demo-qr.svg?url'
import { onMounted } from 'vue'
import { readRoll } from './demoStorage.js'
import './demo.css'
import DemoCamera from './DemoCamera.vue'
import DemoFinished from './DemoFinished.vue'
import DemoGallery from './DemoGallery.vue'
import DemoAdmin from './DemoAdmin.vue'

const path = window.location.pathname.replace(/\/+$/, '')
const isLanding = path === '/try'
// Clear expired rolls even when a visitor only opens the landing page.
onMounted(() => { if (isLanding) readRoll().catch(() => {}) })
</script>

<template>
  <DemoCamera v-if="path === '/try/camera'" />
  <main v-else class="odc-demo">
    <header class="odc-demo__header">
      <a href="/" class="odc-demo__brand" aria-label="Online Disposable Camera website">
        <img :src="icon" alt="" width="34" height="34" />
        <span>Online Disposable Camera</span>
      </a>
      <a href="/" class="odc-demo__exit">Exit demo <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a>
    </header>

    <div v-if="isLanding" class="odc-demo__landing">
      <section class="odc-demo__poster" aria-label="Online Disposable Camera interactive demo">
        <div class="odc-demo__poster-top"><span>THE DEMO EDITION</span><span>01 / 05</span></div>
        <div class="odc-demo__camera-art" aria-hidden="true">
          <div class="odc-demo__camera-top"><span>ONLINE / DIGITAL</span><span class="odc-demo__flash"></span></div>
          <div class="odc-demo__camera-body">
            <img :src="logo" alt="" />
            <div class="odc-demo__lens"><div><i></i></div></div>
            <span class="odc-demo__grip"></span>
          </div>
          <div class="odc-demo__camera-bottom"><span>DISPOSABLE CAMERA</span><span>05 EXP.</span></div>
        </div>
        <div class="odc-demo__poster-bottom"><span>GOOD TIMES. REAL MOMENTS.</span><span>NO APP NEEDED.</span></div>
      </section>

      <section class="odc-demo__intro" aria-labelledby="demo-title">
        <p class="odc-demo__eyebrow"><span></span> YOUR INTERACTIVE DEMO</p>
        <h1 id="demo-title">Life looks better <em>through your lens.</em></h1>
        <p class="odc-demo__description">Try the disposable camera experience for yourself. Take five photos, explore your gallery and see what your event organiser sees.</p>
        <div class="odc-demo__facts" aria-label="Demo features">
          <div><strong>05</strong><span>Free shots</span></div>
          <div><strong>100%</strong><span>Local photos</span></div>
          <div><strong>Zero</strong><span>Sign-ups</span></div>
        </div>
        <a class="odc-demo__primary" href="/try/camera">Try the camera <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a>
        <nav class="odc-demo__links" aria-label="Explore the demo">
          <a href="/try/gallery">View gallery <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
          <a href="/try/admin">Explore admin <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        </nav>
        <p class="odc-demo__privacy">Your demo photos stay in this browser. They expire after 24 hours and are cleared when you next open the demo. Private browsing or clearing browser data may remove them sooner.</p>
        <aside class="odc-demo__phone"><img :src="demoQr" alt="QR code for onlinedisposablecamera.co.uk/try" width="96" height="96" /><div><strong>Try it on your phone</strong><p>Scan to open the demo on your mobile. Your photos stay in the browser where you take them.</p></div></aside>
      </section>
    </div>

    <DemoFinished v-else-if="path === '/try/finished'" />
    <DemoGallery v-else-if="path === '/try/gallery'" />
    <DemoAdmin v-else-if="path === '/try/admin'" />
    <section v-else class="odc-demo__placeholder" aria-labelledby="demo-page-title">
      <p class="odc-demo__eyebrow"><span></span> ONLINE DISPOSABLE CAMERA</p>
      <h1 id="demo-page-title">Page not found</h1>
      <p>Return to the demo to continue.</p>
      <a class="odc-demo__primary" href="/try">Back to the demo <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
    </section>

    <footer class="odc-demo__footer">
      <span>Imagine this at your next event.</span>
      <a href="https://app.onlinedisposablecamera.co.uk">Create your own camera <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a>
    </footer>
  </main>
</template>
