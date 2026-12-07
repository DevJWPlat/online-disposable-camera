<script setup>
const props = defineProps({ step: { type: Object, required: true }, index: Number, total: Number })
const emit = defineEmits(['back', 'next', 'close'])
</script>

<template>
  <aside class="odc-tour" aria-labelledby="odc-tour-title" @keydown.esc.stop.prevent="emit('close')">
    <div class="odc-tour__top">
      <span><i class="fa-solid fa-compass" aria-hidden="true"></i> GUIDED TOUR · {{ index + 1 }} / {{ total }}</span>
      <button type="button" aria-label="Close guided tour" @click="emit('close')"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="odc-tour__progress" aria-hidden="true"><span v-for="n in total" :key="n" :class="{ 'is-complete': n <= index + 1 }"></span></div>
    <h2 id="odc-tour-title" tabindex="-1">{{ props.step.title }}</h2>
    <p>{{ props.step.description }}</p>
    <div class="odc-tour__actions">
      <button type="button" @click="emit('close')">Skip tour</button>
      <div>
        <button v-if="index > 0" type="button" @click="emit('back')"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Back</button>
        <button type="button" class="odc-admin__primary" @click="emit('next')">{{ index === total - 1 ? 'Finish tour' : 'Next' }} <i class="fa-solid" :class="index === total - 1 ? 'fa-check' : 'fa-arrow-right'" aria-hidden="true"></i></button>
      </div>
    </div>
    <span class="odc-tour__pointer" aria-hidden="true"><i class="fa-solid fa-arrow-down"></i></span>
  </aside>
</template>
