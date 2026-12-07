<script setup>
import { useDemoCamera } from './useDemoCamera.js'
const { videoRef, canvasRef, remainingCounter, uploading, loading, error, captureFlash, captureConfirmed, flashEnabled, cameraStarting, cameraSwitching, cameraReady, cameraError, isFrontCamera, startCamera, switchCamera, toggleFlash, takePicture } = useDemoCamera()
</script>
<template>
  <section class="demo-camera" aria-label="Demo camera">
    <video ref="videoRef" :class="{ mirrored: isFrontCamera }" autoplay muted playsinline></video>
    <canvas ref="canvasRef" hidden></canvas>
    <div class="demo-camera__shade"></div>
    <header class="demo-camera__top">
      <a href="/try" aria-label="Back to demo"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></a>
      <div class="demo-camera__count"><strong aria-live="polite">{{ remainingCounter }}</strong> SHOTS LEFT</div>
      <a href="/try/gallery" aria-label="View gallery"><i class="fa-solid fa-images" aria-hidden="true"></i></a>
    </header>
    <div v-if="!cameraReady && !cameraSwitching" class="demo-camera__message">
      <i class="fa-solid fa-camera" aria-hidden="true"></i>
      <h1>Ready to shoot?</h1>
      <p>{{ error || cameraError || 'Allow camera access to take your five demo photographs. They stay on this device.' }}</p>
      <button v-if="!error" type="button" :disabled="loading || cameraStarting" @click="startCamera">{{ cameraStarting ? 'Opening camera…' : 'Enable camera' }}</button>
      <a v-else href="/try/camera">Reload camera</a>
      <a class="demo-camera__secondary" href="/try/admin"><span>Explore the organiser demo instead</span> <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
    </div>
    <span v-if="cameraSwitching" class="demo-camera__switching" role="status">Switching camera…</span>
    <p v-if="cameraReady && !captureConfirmed && (error || uploading)" class="demo-camera__status" role="status">{{ error || 'Saving to your device…' }}</p>
    <div class="demo-camera__controls">
      <button type="button" :disabled="!cameraReady || uploading" :aria-pressed="flashEnabled" aria-label="Toggle flash" @click="toggleFlash"><i class="fa-solid fa-bolt" aria-hidden="true"></i><span>{{ flashEnabled ? 'ON' : 'OFF' }}</span></button>
      <button type="button" class="demo-camera__shutter" :disabled="!cameraReady || uploading || loading" aria-label="Take photograph" @click="takePicture"><i class="fa-solid fa-camera" aria-hidden="true"></i></button>
      <button type="button" :disabled="!cameraReady || uploading || cameraStarting" aria-label="Switch camera" @click="switchCamera"><i class="fa-solid fa-camera-rotate" aria-hidden="true"></i><span>FLIP</span></button>
    </div>
    <div class="demo-camera__confirmation" :class="{ 'is-visible': captureConfirmed }" role="status" aria-live="polite" aria-atomic="true">
      <div v-if="captureConfirmed" class="demo-camera__confirmation-badge">
        <span class="demo-camera__confirmation-icon"><i class="fa-solid fa-check" aria-hidden="true"></i></span>
        <strong>Photo taken</strong>
      </div>
    </div>
    <div v-if="captureFlash" class="demo-camera__flash" aria-hidden="true"></div>
  </section>
</template>
<style scoped>
.demo-camera { position:fixed; inset:0; background:#111014; color:white; isolation:isolate; overflow:hidden; }
.demo-camera video,.demo-camera__shade,.demo-camera__flash { position:absolute; inset:0; width:100%; height:100%; }
.demo-camera video { object-fit:cover; z-index:-2; }
.demo-camera video.mirrored { transform:scaleX(-1); }
.demo-camera__shade { z-index:-1; background:linear-gradient(#0009,transparent 25%,transparent 70%,#000b); pointer-events:none; }
.demo-camera__top { position:absolute; top:max(20px,env(safe-area-inset-top)); left:max(18px,env(safe-area-inset-left)); right:max(18px,env(safe-area-inset-right)); display:flex; align-items:center; justify-content:space-between; gap:12px; }
.demo-camera__top a,.demo-camera__controls button { display:grid; place-items:center; background:#17151de6; border:1px solid #ffffff50; border-radius:16px; width:52px; height:52px; font-size:20px; color:white; }
.demo-camera__count { background:#7437ff; border-radius:14px; padding:10px 16px; font-size:11px; letter-spacing:.09em; font-weight:800; }
.demo-camera__count strong { font-size:24px; margin-right:6px; }
.demo-camera__controls { position:absolute; bottom:max(25px,calc(env(safe-area-inset-bottom) + 12px)); left:0; right:0; display:flex; align-items:center; justify-content:center; gap:clamp(20px,8vw,64px); }
.demo-camera__controls button { height:60px; width:60px; align-content:center; gap:4px; cursor:pointer; }
.demo-camera__controls button span { font-size:10px; font-weight:800; }
.demo-camera__controls button[aria-pressed=true] { background:#7437ff; }
.demo-camera__controls .demo-camera__shutter { width:86px; height:86px; border:5px solid white; border-radius:50%; background:#7437ff; font-size:26px; }
.demo-camera button:disabled { opacity:.45; cursor:not-allowed; }
.demo-camera__message { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:min(88%,380px); padding:26px; background:#18151f; border:1px solid #ffffff30; border-radius:20px; text-align:center; }
.demo-camera__message > i { color:#bb9bff; font-size:30px; }
.demo-camera__message h1 { font-size:25px; font-weight:800; margin:12px 0; }
.demo-camera__message p { color:#b9b5c5; font-size:14px; line-height:1.5; }
.demo-camera__message button,.demo-camera__message a { display:block; width:100%; background:#7437ff; padding:12px; border-radius:10px; margin-top:16px; font-weight:700; }
.demo-camera__message a.demo-camera__secondary { display:flex; align-items:center; justify-content:center; gap:6px; background:transparent; border:1px solid #ffffff35; font-size:13px; margin-top:10px; }
.demo-camera__secondary > i { flex-shrink:0; }
@media (max-width: 799px) { .demo-camera__message a.demo-camera__secondary { font-size:11px; padding-inline:8px; line-height:1.4; } }
.demo-camera__switching { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); color:#b9b5c5; font-size:13px; pointer-events:none; }
.demo-camera__status { position:absolute; bottom:135px; left:50%; transform:translateX(-50%); background:#18151f; padding:10px 16px; border-radius:12px; width:max-content; max-width:90%; text-align:center; }
.demo-camera__confirmation { position:absolute; inset:0; z-index:4; display:grid; place-items:center; pointer-events:none; }
.demo-camera__confirmation.is-visible { background:#100d1866; animation:demo-capture-in 140ms ease-out; }
.demo-camera__confirmation-badge { display:flex; flex-direction:column; align-items:center; gap:10px; background:#18151ff5; border:1px solid #b99aff66; border-radius:20px; padding:20px 30px; color:white; box-shadow:0 8px 32px #0005; }
.demo-camera__confirmation-icon { display:grid; place-items:center; width:48px; height:48px; border-radius:50%; background:#7437ff; font-size:23px; }
.demo-camera__confirmation-badge strong { font-size:17px; }
@keyframes demo-capture-in { from { opacity:0; } to { opacity:1; } }
@media (prefers-reduced-motion:reduce) { .demo-camera__confirmation.is-visible { animation:none; } }
.demo-camera__flash { background:white; pointer-events:none; z-index:3; }
.demo-camera button:focus-visible,.demo-camera a:focus-visible { outline:3px solid #c9afff; outline-offset:4px; }
@media (orientation:landscape) and (max-height:650px) { .demo-camera__top { right:100px; } .demo-camera__controls { inset:12px 12px 12px auto; flex-direction:column; gap:12px; } .demo-camera__controls .demo-camera__shutter { width:70px;height:70px; } .demo-camera__status { bottom:15px; } .demo-camera__message { max-height:75vh; overflow:auto; } }
</style>
