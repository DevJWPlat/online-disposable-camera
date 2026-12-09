<script setup>
import { onMounted, onBeforeUnmount, nextTick } from 'vue'
import SiteHeader from '@/components/SiteHeader.vue'
import HeroSection from '@/components/HeroSection.vue'
import HowItWorksBanner from '@/components/HowItWorksBanner.vue'
import InteractiveDemoSection from '@/components/InteractiveDemoSection.vue'
import ThemesSection from '@/components/ThemesSection.vue'
import CustomThemesSection from '@/components/CustomThemesSection.vue'
import BothSidesSection from '@/components/BothSidesSection.vue'
import KindWordsSection from '@/components/KindWordsSection.vue'
import PricingSection from '@/components/PricingSection.vue'
import FaqSection from '@/components/FaqSection.vue'
import ContactSection from '@/components/ContactSection.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import ComingSoonPage from '@/components/ComingSoonPage.vue'

const SHOW_COMING_SOON = false

async function scrollToInitialHash() {
  if (!window.location.hash) return

  let id
  try {
    id = decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return
  }

  await nextTick()

  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'instant',
      block: 'start',
    })
  })
}

onMounted(() => {
  scrollToInitialHash()
  if (document.readyState !== 'complete') {
    window.addEventListener('load', scrollToInitialHash, { once: true })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('load', scrollToInitialHash)
})

</script>

<template>
  <ComingSoonPage v-if="SHOW_COMING_SOON" />

  <main v-else id="top" class="min-h-screen overflow-x-clip bg-[#f7f5ef] text-[#101010]">
    <SiteHeader /> 
    <HeroSection />
    <HowItWorksBanner />
    <InteractiveDemoSection />
    <ThemesSection />
    <CustomThemesSection />
    <BothSidesSection />
    <KindWordsSection />
    <PricingSection />
    <FaqSection />
    <ContactSection />
    <SiteFooter />
  </main>
</template>
