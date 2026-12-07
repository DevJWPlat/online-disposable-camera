<script setup>
import { ref, onMounted } from 'vue'
import DemoDialog from './DemoDialog.vue'
import { readRoll, resetRoll } from './demoStorage.js'
const count = ref(null)
const error = ref('')
const busy = ref(false)
const resetOpen = ref(false)
const resetError = ref('')
function openReset() { resetError.value = ''; resetOpen.value = true }
onMounted(async () => { try { count.value = (await readRoll()).photos.length } catch { error.value = 'Local storage is unavailable.' } })
async function reset() {
  if (busy.value) return
  resetError.value = ''
  busy.value = true
  try { await resetRoll(); window.location.assign('/try') } catch { resetError.value = 'Could not reset local storage. Please try again.'; busy.value = false }
}
</script>
<template>
  <section class="odc-demo__placeholder">
    <p class="odc-demo__eyebrow"><span></span> YOUR CAMERA ROLL</p>
    <h1>{{ count === 5 ? 'That’s a wrap!' : 'Your demo roll' }}</h1>
    <p v-if="count !== null">{{ count }} of 5 photographs taken. Your photos are saved on this device, not uploaded.</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <a v-if="count !== null && count < 5" href="/try/camera" class="odc-demo__primary">Continue shooting <i class="fa-solid fa-camera" aria-hidden="true"></i></a>
    <a href="/try/gallery" class="odc-demo__primary">View gallery <i class="fa-solid fa-images" aria-hidden="true"></i></a>
    <nav class="odc-demo__links"><a href="/try/admin">Explore admin <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a><button type="button" :disabled="busy" @click="openReset">Restart demo <i class="fa-solid fa-rotate-left" aria-hidden="true"></i></button></nav>
    <p class="odc-demo__privacy">Photos expire after 24 hours and are cleared when you next open the roll. Clearing browser data or private browsing may erase them sooner.</p>
    <div class="odc-demo__conversion"><h2>Imagine this at your next event.</h2><p>Create a camera for your guests, with your own theme and gallery reveal.</p><a class="odc-demo__primary" href="https://app.onlinedisposablecamera.co.uk">Create your own camera <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a></div>
    <DemoDialog :open="resetOpen" title="Restart your demo?" message="Your five shots will be restored and all demo photographs on this device will be permanently deleted. This cannot be undone." confirm-label="Restart demo" icon="fa-rotate-left" :busy="busy" :error="resetError" @close="resetOpen = false" @confirm="reset" />
  </section>
</template>
