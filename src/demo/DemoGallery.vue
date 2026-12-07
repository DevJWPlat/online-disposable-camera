<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { readRoll, resetRoll } from './demoStorage.js'
import { makePhotoZip, photoFilename } from './demoZip.js'
import DemoDialog from './DemoDialog.vue'
import './gallery.css'
const props = defineProps({ embedded: Boolean })
const photos = ref([]), loading = ref(true), error = ref(''), sort = ref('newest')
const selecting = ref(false), selected = ref([]), activeId = ref(null), viewer = ref(null)
const preparing = ref(false), zip = ref(null), resetOpen = ref(false), resetting = ref(false), resetError = ref('')
let touch = null, focusBefore, disposed = false, loadVersion = 0
const urls = new Set()
function urlFor(blob) { const url = URL.createObjectURL(blob); urls.add(url); return url }
function revoke(url) { if (url) { URL.revokeObjectURL(url); urls.delete(url) } }
const sorted = computed(() => [...photos.value].sort((a,b) => sort.value === 'newest' ? b.createdAt-a.createdAt : a.createdAt-b.createdAt))
const index = computed(() => sorted.value.findIndex(p => p.id === activeId.value))
const active = computed(() => sorted.value[index.value])
const allSelected = computed(() => photos.value.length > 0 && selected.value.length === photos.value.length)
function clearZip() { revoke(zip.value?.url); zip.value = null }
function toggle(id) { clearZip(); selected.value = selected.value.includes(id) ? selected.value.filter(x=>x!==id) : [...selected.value,id] }
function toggleMode() { selecting.value = !selecting.value; selected.value = []; clearZip() }
function selectAll() { clearZip(); selected.value = allSelected.value ? [] : sorted.value.map(p=>p.id) }
function clearSelection() { selected.value = []; clearZip() }
async function load() {
  const version = ++loadVersion
  loading.value = true; error.value = ''
  try {
    const roll = await readRoll()
    if (disposed || version !== loadVersion) return
    if (viewer.value?.open) viewer.value.close()
    photos.value.forEach(p=>revoke(p.url)); clearZip(); selected.value = []; selecting.value = false
    photos.value = roll.photos.map(p=>({...p,url:urlFor(p.blob)}))
  } catch { if (!disposed && version === loadVersion) error.value = 'Could not read your local photographs. Please try again.' }
  finally { if (!disposed && version === loadVersion) loading.value = false }
}
async function openPhoto(photo) {
  if (selecting.value) { toggle(photo.id); return }
  focusBefore = document.activeElement; activeId.value = photo.id
  await nextTick(); if (viewer.value && !viewer.value.open) viewer.value.showModal()
}
function closeViewer() { viewer.value?.close() }
function onClose() { activeId.value = null; focusBefore?.focus() }
function move(delta) { const p = sorted.value[index.value+delta]; if (p) activeId.value = p.id }
function key(e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1) } }
function touchStart(e) { const p=e.changedTouches[0]; touch = e.touches.length === 1 ? [p.clientX,p.clientY] : null }
function touchEnd(e) { if (!touch) return; const p=e.changedTouches[0]; const dx=p.clientX-touch[0], dy=p.clientY-touch[1]; touch=null; if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4) move(dx<0?1:-1) }
async function prepareZip(items) {
  if (preparing.value || !items.length) return
  clearZip(); error.value = ''; preparing.value = true
  try {
    const blob = await makePhotoZip([...items])
    if (!disposed) zip.value = { url:urlFor(blob), count:items.length }
  } catch { if (!disposed) error.value = 'Could not prepare your ZIP. Please try again.' }
  finally { preparing.value = false }
}
function openReset() { resetError.value=''; resetOpen.value=true }
async function restart() {
  if(resetting.value) return
  resetting.value=true; resetError.value=''
  try { await resetRoll(); window.location.assign('/try') }
  catch { resetError.value='Could not reset local storage. Please try again.'; resetting.value=false }
}
onMounted(load)
onBeforeUnmount(()=>{ disposed=true; viewer.value?.close(); for(const url of urls) URL.revokeObjectURL(url); urls.clear() })
</script>
<template>
  <section class="odc-gallery" aria-labelledby="gallery-title">
    <nav v-if="!props.embedded" class="odc-gallery__nav"><a href="/try/camera"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to camera</a><a href="/try/admin">Explore admin <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></nav>
    <div class="odc-gallery__heading">
      <div><p class="odc-demo__eyebrow"><span></span> THE DEMO EDITION</p><h1 id="gallery-title">Your gallery<span>.</span></h1><p>Good times, real moments. Your photographs, all in one place.</p></div>
      <div v-if="!loading" class="odc-gallery__count"><strong>{{ String(photos.length).padStart(2,'0') }} / 05</strong><span>Photographs taken</span></div>
    </div>
    <p class="odc-gallery__privacy"><i class="fa-solid fa-lock" aria-hidden="true"></i> Only you can see these photos. Nothing is uploaded.</p>
    <p v-if="error" class="odc-gallery__error" role="alert">{{ error }} <button v-if="!photos.length" @click="load">Try again</button></p>
    <div v-if="loading" class="odc-gallery__empty" role="status"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Loading your gallery…</div>
    <div v-else-if="!photos.length && !error" class="odc-gallery__empty"><i class="fa-solid fa-camera-retro" aria-hidden="true"></i><h2>No photos yet</h2><p>Take your first photo and it will appear here instantly.</p><a href="/try/camera" class="odc-gallery__primary">Try the camera <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
    <template v-else-if="photos.length">
      <div class="odc-gallery__toolbar">
        <label class="odc-gallery__sort"><i class="fa-solid fa-arrow-down-wide-short" aria-hidden="true"></i><span class="sr-only">Sort photographs</span><select v-model="sort" :disabled="preparing"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
        <button :disabled="preparing" :aria-pressed="selecting" @click="toggleMode"><i class="fa-solid fa-list-check" aria-hidden="true"></i> {{ selecting ? 'Done' : 'Select' }}</button>
        <button v-if="!selecting" class="odc-gallery__primary" :disabled="preparing" @click="prepareZip(sorted)"><i class="fa-solid fa-file-zipper" aria-hidden="true"></i> Download all</button>
      </div>
      <div v-if="selecting" class="odc-gallery__selection"><span>{{ selected.length }} selected</span><button :disabled="preparing" @click="selectAll">{{ allSelected ? 'Deselect all' : 'Select all' }}</button><button :disabled="preparing || !selected.length" @click="clearSelection">Clear</button><button class="odc-gallery__primary" :disabled="preparing || !selected.length" @click="prepareZip(sorted.filter(p=>selected.includes(p.id)))"><i class="fa-solid fa-download" aria-hidden="true"></i> Download selected</button></div>
      <div v-if="preparing || zip" class="odc-gallery__download" role="status"><span v-if="preparing"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Preparing your ZIP…</span><template v-else><span>Your ZIP is ready ({{ zip.count }} photos).</span><a class="odc-gallery__primary" :href="zip.url" download="odc-demo-photos.zip"><i class="fa-solid fa-download" aria-hidden="true"></i> Save ZIP</a><button aria-label="Dismiss download" @click="clearZip"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></template></div>
      <div class="odc-gallery__grid"><article v-for="(photo,i) in sorted" :key="photo.id" class="odc-gallery__tile" :class="{'is-selected':selected.includes(photo.id)}"><button class="odc-gallery__image" :aria-label="`${selecting ? 'Select' : 'View'} photo ${i+1}`" :aria-pressed="selecting ? selected.includes(photo.id) : undefined" :disabled="preparing && selecting" @click="openPhoto(photo)"><img :src="photo.url" :alt="`Demo photograph ${i+1}`" loading="lazy"/><span v-if="selecting" class="odc-gallery__check"><i v-if="selected.includes(photo.id)" class="fa-solid fa-check" aria-hidden="true"></i></span></button><div class="odc-gallery__tile-footer"><span>Photo {{ String(i+1).padStart(2,'0') }}</span><a :href="photo.url" :download="photoFilename(photo)" :aria-label="`Download photo ${i+1}`"><i class="fa-solid fa-download" aria-hidden="true"></i></a></div></article></div>
    </template>
    <div v-if="!props.embedded" class="odc-gallery__bottom"><p>Photos expire after 24 hours and are cleared when you next open the roll. Private browsing or clearing browser data may erase them sooner.</p><button :disabled="preparing || loading" @click="openReset"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Restart demo</button></div>
    <dialog ref="viewer" class="odc-gallery-viewer" aria-label="Photograph viewer" @close="onClose" @keydown="key">
      <template v-if="active"><header><span>{{ index+1 }} / {{ sorted.length }}</span><button autofocus aria-label="Close photo viewer" @click="closeViewer"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header><div class="odc-gallery-viewer__image" @touchstart.passive="touchStart" @touchend.passive="touchEnd" @touchcancel="touch=null"><img :src="active.url" :alt="`Demo photograph ${index+1}`"/></div><footer><button :disabled="index===0" aria-label="Previous photo" @click="move(-1)"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><a :href="active.url" :download="photoFilename(active)"><i class="fa-solid fa-download" aria-hidden="true"></i> Download</a><button :disabled="index===sorted.length-1" aria-label="Next photo" @click="move(1)"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></footer></template>
    </dialog>
    <DemoDialog v-if="!props.embedded" :open="resetOpen" title="Restart your demo?" message="Your five shots will be restored and all demo photographs on this device will be permanently deleted. This cannot be undone." confirm-label="Restart demo" icon="fa-rotate-left" :busy="resetting" :error="resetError" @close="resetOpen=false" @confirm="restart"/>
  </section>
</template>
