<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
const props = defineProps({ open: Boolean, title: String, message: String, confirmLabel: { type: String, default: 'Confirm' }, busy: Boolean, error: String, icon: { type: String, default: 'fa-circle-info' } })
const emit = defineEmits(['close', 'confirm'])
const dialog = ref(null)
const cancel = ref(null)
let previousFocus
watch(() => props.open, async (open) => {
  if (open) {
    previousFocus = document.activeElement
    await nextTick()
    if (props.open && dialog.value && !dialog.value.open) { dialog.value.showModal(); cancel.value?.focus() }
  } else if (dialog.value?.open) { dialog.value.close(); previousFocus?.focus() }
}, { flush: 'post', immediate: true })
function dismiss() { if (!props.busy) emit('close') }
onBeforeUnmount(() => { if (dialog.value?.open) dialog.value.close() })
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="odc-demo-dialog" aria-labelledby="odc-dialog-title" aria-describedby="odc-dialog-message" @cancel.prevent="dismiss" @click.self="dismiss">
      <div class="odc-demo-dialog__panel">
        <button class="odc-demo-dialog__close" type="button" aria-label="Close dialog" :disabled="busy" @click="dismiss"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        <span class="odc-demo-dialog__icon"><i class="fa-solid" :class="icon" aria-hidden="true"></i></span>
        <h2 id="odc-dialog-title">{{ title }}</h2>
        <p id="odc-dialog-message">{{ message }}</p>
        <p v-if="error" class="odc-demo-dialog__error" role="alert">{{ error }}</p>
        <div class="odc-demo-dialog__actions">
          <button ref="cancel" type="button" :disabled="busy" @click="dismiss">Cancel</button>
          <button class="odc-demo-dialog__confirm" type="button" :disabled="busy" @click="emit('confirm')">{{ busy ? 'Please wait…' : confirmLabel }}</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.odc-demo-dialog { position: fixed; inset: 0; margin: auto; width: min(440px, calc(100% - 32px)); max-height: calc(100% - 32px); padding: 0; border: 1px solid #39343f; border-radius: 20px; background: #19171d; color: #fff; font-family: 'DM Sans', sans-serif; box-shadow: 0 24px 90px #0009; }
.odc-demo-dialog::backdrop { background: #08070bc9; backdrop-filter: blur(6px); }
.odc-demo-dialog__panel { position: relative; padding: 28px; }
.odc-demo-dialog__close { position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; border: 0; border-radius: 50%; background: #ffffff0d; color: #fff; cursor: pointer; }
.odc-demo-dialog__icon { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; background: #7437ff26; color: #b99aff; font-size: 22px; margin-bottom: 20px; }
.odc-demo-dialog h2 { font-family: Manrope, sans-serif; font-size: 25px; line-height: 1.2; font-weight: 800; margin: 0 0 12px; }
.odc-demo-dialog p { color: #c1bacb; font-size: 15px; line-height: 1.6; margin: 0; }
.odc-demo-dialog p.odc-demo-dialog__error { color: #ffaaaa; margin-top: 12px; }
.odc-demo-dialog__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 24px; }
.odc-demo-dialog__actions button { min-height: 48px; padding: 10px; border: 1px solid #45404b; border-radius: 10px; background: transparent; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
.odc-demo-dialog__actions .odc-demo-dialog__confirm { background: #7437ff; border-color: #7437ff; }
.odc-demo-dialog button:focus-visible { outline: 2px solid #c6afff; outline-offset: 3px; }
.odc-demo-dialog button:disabled { opacity: .55; cursor: default; }
@media (max-width: 380px) { .odc-demo-dialog__panel { padding: 20px; } }
</style>
