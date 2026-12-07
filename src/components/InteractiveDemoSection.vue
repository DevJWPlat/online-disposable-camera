<script setup>
import logo from '@/assets/brand/logo-stacked.png'
</script>

<template>
  <section id="interactive-demo" class="interactive-demo" aria-labelledby="interactive-demo-title">
    <div class="wrapper demo-promo-grid">
      <div class="demo-promo-copy">
        <p class="demo-promo-kicker">TRY BEFORE YOU BUY</p>
        <h2 id="interactive-demo-title">Don't just take our word for it.<br /><em>Take a photo.</em></h2>
        <p class="demo-promo-description">Experience the camera for yourself. Take five photos, explore your gallery and see exactly what your event organiser sees.</p>
        <a href="/try" class="demo-promo-button">Try it for free <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        <ul class="demo-promo-features">
          <li><i class="fa-solid fa-check" aria-hidden="true"></i> No account</li>
          <li><i class="fa-solid fa-check" aria-hidden="true"></i> No photo uploads</li>
          <li><i class="fa-solid fa-check" aria-hidden="true"></i> No app</li>
        </ul>
      </div>
      <a class="demo-promo-art" href="/try" aria-label="Open the interactive camera demo">
        <div class="demo-promo-label" aria-hidden="true"><span>THE DEMO EDITION</span><span>05 EXP.</span></div>
        <div class="odc-demo__camera-art" aria-hidden="true">
          <div class="odc-demo__camera-top"><span>ONLINE / DIGITAL</span><span class="odc-demo__flash"></span></div>
          <div class="odc-demo__camera-body">
            <img :src="logo" alt="" />
            <div class="odc-demo__lens"><div><i></i></div></div>
            <span class="odc-demo__grip"></span>
          </div>
          <div class="odc-demo__camera-bottom"><span>DISPOSABLE CAMERA</span><span>05 EXP.</span></div>
        </div>
        <div class="demo-promo-label" aria-hidden="true"><span>GOOD TIMES. REAL MOMENTS.</span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></div>
      </a>
    </div>
  </section>
</template>

<style scoped>
.interactive-demo { background: #111014; color: #fff; padding: clamp(48px, 7vw, 100px) 0; }
.demo-promo-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .9fr); align-items: center; gap: clamp(32px, 7vw, 100px); }
.demo-promo-kicker { color: #b99aff; font-size: 12px; font-weight: 800; letter-spacing: .28em; margin: 0 0 18px; }
.demo-promo-copy h2 { font-family: 'Manrope', sans-serif; font-size: clamp(34px, 4.5vw, 68px); line-height: 1.03; letter-spacing: -.055em; font-weight: 800; margin: 0; }
.demo-promo-copy h2 em { color: #b99aff; font-style: normal; }
.demo-promo-description { color: #c4c0cb; font-size: clamp(16px, 1.4vw, 19px); line-height: 1.65; max-width: 520px; margin: 22px 0 28px; }
.demo-promo-button { display: inline-flex; justify-content: center; align-items: center; gap: 24px; min-height: 58px; border-radius: 999px; padding: 0 28px; background: #7437ff; color: #fff; font-weight: 700; transition: background 180ms ease, transform 180ms ease; }
.demo-promo-button:hover { background: #6128ec; transform: translateY(-2px); }
.demo-promo-button:focus-visible, .demo-promo-art:focus-visible { outline: 3px solid #b99aff; outline-offset: 5px; }
.demo-promo-features { display: flex; flex-wrap: wrap; gap: 10px 20px; margin: 22px 0 0; padding: 0; list-style: none; color: #c4c0cb; font-size: 13px; }
.demo-promo-features i { color: #b99aff; margin-right: 4px; }
.demo-promo-art { display: flex; flex-direction: column; justify-content: space-between; gap: 30px; min-height: clamp(250px, 30vw, 420px); padding: clamp(18px, 2.3vw, 32px); border-radius: 20px; background: #7437ff; color: #fff; overflow: hidden; }
.demo-promo-label { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 10px; font-weight: 800; letter-spacing: .12em; }
.odc-demo__camera-art { width: min(100%, 420px); margin: auto; background: #171619; border: 2px solid #29272f; border-radius: 12px; box-shadow: 0 17px 35px #24105d70; overflow: hidden; transform: rotate(-5deg); }
.odc-demo__camera-top, .odc-demo__camera-bottom { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; font-size: 8px; font-weight: 800; letter-spacing: .12em; }
.odc-demo__flash { width: 40px; height: 15px; background: repeating-linear-gradient(90deg,#e9e7ef 0 3px,#b6b3c1 3px 4px); border: 2px solid #fff; border-radius: 3px; }
.odc-demo__camera-body { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 9px; padding: 12px 14px; background: #f8f7fa; color: #111; }
.odc-demo__camera-body img { width: 38%; object-fit: contain; }
.odc-demo__lens { display: grid; place-items: center; width: 39%; aspect-ratio: 1; border-radius: 50%; border: 5px solid #25232b; background: #54515d; box-shadow: 0 0 0 3px #b9b5c3; }
.odc-demo__lens > div { display: grid; place-items: center; width: 82%; aspect-ratio: 1; border: 5px solid #18171c; border-radius: 50%; background: #0b0913; }
.odc-demo__lens i { width: 75%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 30% 28%, #b19aff 0, #5125ae 12%, #21153f 33%, #08070e 68%); }
.odc-demo__grip { width: 9%; height: 68%; align-self: stretch; background: repeating-linear-gradient(90deg,#7437ff 0 3px,#5c23d8 3px 5px); border-radius: 3px; }
@media (max-width: 800px) { .demo-promo-grid { grid-template-columns: minmax(0, 1fr); } .demo-promo-art { min-height: 270px; } }
@media (max-width: 620px) { .demo-promo-button { width: 100%; } .demo-promo-art { min-height: 235px; } }
</style>
