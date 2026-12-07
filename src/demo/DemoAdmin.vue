<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { readRoll, resetRoll, updateDemoSettings } from './demoStorage.js'
import DemoGallery from './DemoGallery.vue'
import DemoDialog from './DemoDialog.vue'
import DemoTour from './DemoTour.vue'
import './tour.css'
import './admin.css'
const roll = ref(null), loading = ref(true), saving = ref(false), error = ref(''), notice = ref('')
const section = ref('overview'), resetOpen = ref(false), resetting = ref(false), resetError = ref('')
const defaults = { revealAt: '', sharing: false, locked: false }
const settings = computed(() => ({ ...defaults, ...roll.value?.settings }))
const revealInput = ref(''), now = ref(Date.now())
const count = computed(() => roll.value?.photos.length ?? 0)
const galleryOpen = computed(() => !settings.value.locked || (!!settings.value.revealAt && new Date(settings.value.revealAt).getTime() <= now.value))
const revealLabel = computed(() => settings.value.revealAt ? new Date(settings.value.revealAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'No reveal scheduled')
const adminRoot = ref(null), tourStart = ref(null), tourIndex = ref(-1), tourComplete = ref(false)
const steps = [
  { section: 'overview', target: 'stats', title: 'Welcome to your dashboard', description: 'See how many guests have joined, how many photographs they have taken and how many shots remain. These demo statistics reflect your own local camera roll.' },
  { section: 'gallery', target: 'gallery-content', title: 'Your photo gallery', description: 'Every photograph taken at your event appears here for you to browse. Open a photo to view it fullscreen, or use the camera to add your first shot.' },
  { section: 'gallery', target: 'downloads', title: 'Download everything', description: 'Use Select to choose favourites or Download all to prepare a ZIP, then press Save ZIP. If you have no photos yet, these controls will appear after you take one.' },
  { section: 'settings', target: 'reveal', title: 'Choose your big reveal', description: 'Keep the guest gallery locked until the event is over, unlock it manually, or schedule a future reveal. Try the controls below; your local photos stay accessible.' },
  { section: 'settings', target: 'sharing', title: 'Share with guests', description: 'Once your gallery is unlocked, you can enable guest sharing. In a real event this provides a private gallery link; this demo never publishes your photographs.' },
  { section: 'overview', target: 'invite', title: 'Invite your guests', description: 'Guests scan your event QR code to start taking photographs, with no app to install. The invitation below opens this demo rather than creating a live event.' },
  { section: 'overview', target: 'create', title: 'Make it your own', description: 'You have explored the organiser experience. Create your own camera to bring it to your next event, or finish the tour and keep exploring here.' },
]
const tourStep = computed(() => steps[tourIndex.value] ?? null)
let navigationVersion = 0
async function goToStep(index) {
  if (index < 0 || index >= steps.length) return
  const version = ++navigationVersion
  tourComplete.value = false
  tourIndex.value = index
  section.value = steps[index].section
  await nextTick()
  if (version !== navigationVersion) return
  const heading = adminRoot.value?.querySelector('#odc-tour-title')
  heading?.focus({ preventScroll: true })
  heading?.closest('.odc-tour')?.scrollIntoView({ block: 'start', behavior: 'instant' })
}
function closeTour(completed = false, restoreFocus = true) {
  ++navigationVersion
  tourIndex.value = -1
  tourComplete.value = completed
  if (restoreFocus) nextTick(() => tourStart.value?.focus())
}
function nextTour() {
  if (tourIndex.value === steps.length - 1) closeTour(true)
  else goToStep(tourIndex.value + 1)
}
watch(section, value => { if (tourStep.value && value !== tourStep.value.section) closeTour(false, false) })
let timer
async function load() {
  if (tourStep.value) closeTour(false, false)
  loading.value = true; error.value = ''
  try { roll.value = await readRoll(); revealInput.value = settings.value.revealAt; now.value = Date.now() }
  catch { error.value = 'Could not read your local event. Please try again.' }
  finally { loading.value = false }
}
async function save(changes, message) {
  if (saving.value || !roll.value) return
  saving.value = true; error.value = ''; notice.value = ''
  try { roll.value = await updateDemoSettings(roll.value.id, changes); now.value = Date.now(); revealInput.value = settings.value.revealAt; notice.value = message }
  catch { error.value = 'Could not save your demo settings. Refresh and try again.' }
  finally { saving.value = false }
}
function schedule() {
  const date = new Date(revealInput.value)
  if (!revealInput.value || !Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) { error.value = 'Choose a future date and time for your reveal.'; return }
  save({ locked: true, revealAt: revealInput.value, sharing: false }, 'Demo reveal scheduled.')
}
function toggleLock() { const lock = galleryOpen.value; save({ locked: lock, revealAt: '', ...(lock ? { sharing: false } : {}) }, lock ? 'Demo gallery locked.' : 'Demo gallery unlocked.') }
async function restart() {
  resetting.value = true; resetError.value = ''
  try { await resetRoll(); window.location.assign('/try') }
  catch { resetError.value = 'Could not reset your demo. Please try again.'; resetting.value = false }
}
onMounted(() => { load(); timer = setInterval(() => { now.value = Date.now() }, 1000) })
onBeforeUnmount(() => clearInterval(timer))
</script>
<template>
  <section ref="adminRoot" class="odc-admin" aria-labelledby="admin-title" :data-active-tour="tourStep?.target">
    <nav class="odc-admin__top"><a href="/try"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to demo</a><span><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> Demo organiser</span></nav>
    <div class="odc-admin__heading"><div><p class="odc-demo__eyebrow"><span></span> YOUR EVENT / THE DEMO EDITION</p><h1 id="admin-title">Your dashboard<span>.</span></h1><p>Everything you need to manage your event photographs, in one place.</p></div><button :disabled="loading || saving" @click="load"><i class="fa-solid fa-rotate" aria-hidden="true"></i> Refresh</button></div>
    <div class="odc-admin__notice"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><p><strong>You're exploring a demo event.</strong> Your photographs are real and stored on this device. Event settings are simulated; nothing is published or shared online.</p></div>
    <p v-if="error" class="odc-admin__error" role="alert">{{ error }}</p>
    <p v-if="notice" class="odc-admin__feedback" role="status">{{ notice }}</p>
    <p v-if="loading" role="status"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Loading your dashboard…</p>
    <template v-else-if="roll">
      <div class="odc-tour-launch"><div><strong><i class="fa-solid fa-compass" aria-hidden="true"></i> {{ tourComplete ? 'Tour complete' : 'New to the organiser dashboard?' }}</strong><p>{{ tourComplete ? 'You can keep exploring or repeat the tour whenever you like.' : 'Take a quick guided tour, or explore the dashboard at your own pace.' }}</p></div><button ref="tourStart" type="button" @click="goToStep(0)">{{ tourStep ? 'Restart tour' : tourComplete ? 'Repeat tour' : 'Start guided tour' }} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></div>
      <nav class="odc-admin__tabs" aria-label="Dashboard sections"><button :aria-pressed="section==='overview'" @click="section='overview'"><i class="fa-solid fa-chart-simple" aria-hidden="true"></i> Overview</button><button :aria-pressed="section==='gallery'" @click="section='gallery'"><i class="fa-solid fa-images" aria-hidden="true"></i> Gallery</button><button :aria-pressed="section==='settings'" @click="section='settings'"><i class="fa-solid fa-gear" aria-hidden="true"></i> Settings</button></nav>
      <template v-if="section==='overview'">
        <DemoTour v-if="tourStep?.target === 'stats'" :step="tourStep" :index="tourIndex" :total="steps.length" @back="goToStep(tourIndex-1)" @next="nextTour" @close="closeTour()" />
        <div class="odc-admin__stats" data-tour="stats">
          <article><i class="fa-solid fa-users" aria-hidden="true"></i><strong>01</strong><span>Demo participant</span><small>This browser</small></article>
          <article><i class="fa-solid fa-camera" aria-hidden="true"></i><strong>{{ String(count).padStart(2,'0') }}</strong><span>Photos taken</span><small>Saved locally</small></article>
          <article><i class="fa-solid fa-film" aria-hidden="true"></i><strong>{{ String(5-count).padStart(2,'0') }}</strong><span>Shots remaining</span><small>5 per guest</small></article>
        </div>
        <div class="odc-admin__cards">
          <article class="odc-admin__card" data-tour="gallery"><i class="fa-solid fa-images odc-admin__card-icon" aria-hidden="true"></i><h2>Your photo gallery</h2><p>View every photograph, select your favourites and download your event as a ZIP.</p><button class="odc-admin__primary" @click="section='gallery'">Manage photographs <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></article>
          <article class="odc-admin__card" data-tour="reveal"><i class="fa-solid odc-admin__card-icon" :class="galleryOpen?'fa-lock-open':'fa-lock'" aria-hidden="true"></i><h2>Gallery reveal</h2><p>{{ galleryOpen ? 'Your simulated event gallery is unlocked.' : 'Your simulated event gallery is locked.' }} {{ settings.revealAt ? revealLabel : '' }}</p><button @click="section='settings'">Manage reveal <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></article>
          <article class="odc-admin__card" data-tour="sharing"><i class="fa-solid fa-share-nodes odc-admin__card-icon" aria-hidden="true"></i><h2>Share with guests</h2><p>Guest sharing is {{ settings.sharing && galleryOpen ? 'enabled' : 'disabled' }} in this demo. See how private gallery access works.</p><button @click="section='settings'">Sharing settings <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></article>
          <div class="odc-tour-invite"><DemoTour v-if="tourStep?.target === 'invite'" :step="tourStep" :index="tourIndex" :total="steps.length" @back="goToStep(tourIndex-1)" @next="nextTour" @close="closeTour()" /><article class="odc-admin__card" data-tour="invite"><i class="fa-solid fa-qrcode odc-admin__card-icon" aria-hidden="true"></i><h2>Invite your guests</h2><p>At a real event, guests scan your unique QR code to open their camera. Try the public demo link instead.</p><a href="/try">Open demo invitation <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></article></div>
        </div>
      </template>
      <template v-else-if="section==='gallery'"><p class="odc-admin__muted">Organiser preview: your local photos remain accessible regardless of simulated reveal settings.</p><DemoTour v-if="['gallery-content','downloads'].includes(tourStep?.target)" :step="tourStep" :index="tourIndex" :total="steps.length" @back="goToStep(tourIndex-1)" @next="nextTour" @close="closeTour()" /><div data-tour="gallery-content"><DemoGallery embedded /></div></template>
      <div v-else class="odc-admin__cards">
        <div class="odc-tour-setting"><DemoTour v-if="tourStep?.target === 'reveal'" :step="tourStep" :index="tourIndex" :total="steps.length" @back="goToStep(tourIndex-1)" @next="nextTour" @close="closeTour()" /><article class="odc-admin__card" data-tour="reveal"><i class="fa-solid fa-lock odc-admin__card-icon" aria-hidden="true"></i><h2>Gallery access</h2><p>Simulate keeping guest photographs hidden until your chosen reveal. Your local demo gallery is never restricted.</p><p class="odc-admin__state">{{ galleryOpen ? 'Unlocked' : 'Locked' }}</p><button :disabled="saving" @click="toggleLock">{{ galleryOpen ? 'Lock demo gallery' : 'Unlock demo gallery' }}</button><form class="odc-admin__schedule" @submit.prevent="schedule"><label for="demo-reveal">Schedule a reveal (local time)</label><input id="demo-reveal" v-model="revealInput" type="datetime-local" :disabled="saving" required/><button class="odc-admin__primary" :disabled="saving" type="submit">Save reveal time</button></form><small>{{ revealLabel }}</small></article></div>
        <div class="odc-tour-setting"><DemoTour v-if="tourStep?.target === 'sharing'" :step="tourStep" :index="tourIndex" :total="steps.length" @back="goToStep(tourIndex-1)" @next="nextTour" @close="closeTour()" /><article class="odc-admin__card" data-tour="sharing"><i class="fa-solid fa-share-nodes odc-admin__card-icon" aria-hidden="true"></i><h2>Guest gallery sharing</h2><p>Once your gallery is unlocked, you can choose to share it with your guests.</p><button role="switch" :aria-checked="settings.sharing && galleryOpen" :disabled="saving || !galleryOpen" @click="save({sharing:!settings.sharing}, settings.sharing?'Demo sharing disabled.':'Demo sharing enabled.')"><i class="fa-solid" :class="settings.sharing && galleryOpen?'fa-toggle-on':'fa-toggle-off'" aria-hidden="true"></i> {{ settings.sharing && galleryOpen ? 'Sharing enabled' : 'Sharing disabled' }}</button><p v-if="!galleryOpen">Unlock the simulated gallery first.</p><div v-else-if="settings.sharing" class="odc-admin__notice"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><p>In a live event, a private guest link would appear here. No public link has been created in this demo.</p></div></article></div>
      </div>
    </template>
    <DemoTour v-if="tourStep?.target === 'create'" :step="tourStep" :index="tourIndex" :total="steps.length" @back="goToStep(tourIndex-1)" @next="nextTour" @close="closeTour()" />
    <div class="odc-admin__bottom" data-tour="create"><div><h2>Imagine this at your next event.</h2><p>Make your own camera, your way.</p><a class="odc-admin__primary" href="https://app.onlinedisposablecamera.co.uk">Create your own camera <i class="fa-solid fa-arrow-up-right" aria-hidden="true"></i></a></div><button :disabled="loading || saving" @click="resetError='';resetOpen=true"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Restart demo</button></div>
    <DemoDialog :open="resetOpen" title="Restart your demo?" message="All local demo photographs and settings will be deleted and your five shots restored. This cannot be undone." confirm-label="Restart demo" icon="fa-rotate-left" :busy="resetting" :error="resetError" @close="resetOpen=false" @confirm="restart"/>
  </section>
</template>
