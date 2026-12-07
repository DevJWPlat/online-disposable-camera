import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { readRoll, savePhoto } from './demoStorage.js'

function canvasToBlob(canvas, quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not capture photograph'))), 'image/jpeg', quality)
  })
}

const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms))

export function useDemoCamera() {
  let disposed = false
  let cameraVersion = 0

  const videoRef = ref(null)
  const canvasRef = ref(null)

  const shotsRemaining = ref(5)
  const loading = ref(true)
  const uploading = ref(false)
  const error = ref('')
  const rollId = ref(null)
  const captureFlash = ref(false)
  const captureConfirmed = ref(false)
  const flashEnabled = ref(false)
  const hardwareTorchAvailable = ref(false)
  const cameraStarting = ref(false)
  const cameraSwitching = ref(false)
  const cameraReady = ref(false)
  const cameraError = ref('')
  const facingMode = ref('environment')

  let cameraStream = null

  const isFrontCamera = computed(() => facingMode.value === 'user')
  const remainingCounter = computed(() => String(Math.max(0, shotsRemaining.value)).padStart(2, '0'))
  const shotsTaken = computed(() => Math.max(0, 5 - shotsRemaining.value))

  async function startSession() {
    loading.value = true
    error.value = ''
    try {
      const roll = await readRoll()
      rollId.value = roll.id
      shotsRemaining.value = 5 - roll.photos.length
      if (shotsRemaining.value <= 0) { window.location.replace('/try/finished'); return false }
      return !disposed
    } catch (err) {
      error.value = 'Local photo storage is unavailable. Check your browser settings and reload.'
      return false
    } finally { loading.value = false }
  }

  const getActiveVideoTrack = () => cameraStream?.getVideoTracks?.()[0] || null

  function refreshTorchCapability() {
    hardwareTorchAvailable.value = false
    if (isFrontCamera.value) return
    const track = getActiveVideoTrack()
    if (!track) return
    try {
      hardwareTorchAvailable.value = track.getCapabilities?.()?.torch === true
    } catch {
      hardwareTorchAvailable.value = false
    }
  }

  async function setHardwareTorch(enabled) {
    if (isFrontCamera.value) return false
    const track = getActiveVideoTrack()
    if (!track || track.readyState !== 'live') return false
    try {
      const capabilities = track.getCapabilities?.()
      if (capabilities && capabilities.torch !== true) {
        hardwareTorchAvailable.value = false
        return false
      }
      await track.applyConstraints({ advanced: [{ torch: enabled }] })
      hardwareTorchAvailable.value = true
      return true
    } catch (err) {
      if (enabled) console.info('Hardware torch unavailable, using screen flash fallback.', err)
      hardwareTorchAvailable.value = false
      return false
    }
  }

  function showScreenFlash(duration = 760) {
    captureFlash.value = true
    window.setTimeout(() => {
      captureFlash.value = false
    }, duration)
  }

  function stopCamera() {
    cameraVersion++
    if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop())
    cameraStream = null
    cameraReady.value = false
    hardwareTorchAvailable.value = false
    if (videoRef.value) videoRef.value.srcObject = null
  }

  async function startCamera() {
    if (cameraStarting.value || loading.value || error.value) return
    cameraStarting.value = true
    cameraReady.value = false
    cameraError.value = ''
    stopCamera()
    const version = cameraVersion
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not support the in-site camera.')
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: facingMode.value }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      })
      if (disposed || version !== cameraVersion) { stream.getTracks().forEach(track => track.stop()); return }
      cameraStream = stream
      await nextTick()
      if (!videoRef.value) throw new Error('Camera preview is unavailable.')
      videoRef.value.srcObject = cameraStream
      await videoRef.value.play()
      if (disposed || version !== cameraVersion) return
      cameraReady.value = true
      refreshTorchCapability()
    } catch (err) {
      stopCamera()
      console.error('startCamera failed:', err)
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        cameraError.value = 'Camera access was denied. Allow camera permission in your browser settings, then try again.'
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        cameraError.value = 'No camera could be found on this device.'
      } else if (err?.name === 'NotReadableError') {
        cameraError.value = 'Your camera is being used by another app. Close it and try again.'
      } else {
        cameraError.value = err?.message || 'The camera could not be started.'
      }
    } finally {
      cameraStarting.value = false
    }
  }

  async function switchCamera() {
    if (!cameraReady.value || cameraStarting.value || cameraSwitching.value || uploading.value || loading.value || error.value) return
    cameraSwitching.value = true
    try {
      facingMode.value = facingMode.value === 'environment' ? 'user' : 'environment'
      await startCamera()
    } finally {
      cameraSwitching.value = false
    }
  }

  function toggleFlash() {
    flashEnabled.value = !flashEnabled.value
  }

  async function saveCapture(blob) {
    const roll = await savePhoto(rollId.value, blob)
    shotsRemaining.value = 5 - roll.photos.length
    if (disposed) return
    captureConfirmed.value = true
    await sleep(650)
    captureConfirmed.value = false
    if (disposed) return
    if (shotsRemaining.value <= 0) {
      stopCamera()
      window.location.replace('/try/finished')
    }
  }

  async function takePicture() {
    if (!cameraReady.value || uploading.value || loading.value || shotsRemaining.value <= 0) return
    const video = videoRef.value
    const canvas = canvasRef.value
    if (!video || !canvas) {
      error.value = 'The camera is not ready yet.'
      return
    }
    if (!video.videoWidth || !video.videoHeight) {
      error.value = 'Wait for the camera to finish loading.'
      return
    }
    const context = canvas.getContext('2d')
    if (!context) {
      error.value = 'The photograph could not be captured.'
      return
    }

    error.value = ''
    uploading.value = true
    let hardwareTorchUsed = false

    try {
      if (flashEnabled.value) {
        hardwareTorchUsed = await setHardwareTorch(true)
        if (hardwareTorchUsed) {
          // Let auto exposure react to the light before capturing.
          await sleep(520)
        } else {
          // Front camera or no torch: a longer screen flash lights the subject.
          showScreenFlash(760)
          await sleep(320)
        }
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      if (isFrontCamera.value) {
        context.save()
        context.translate(canvas.width, 0)
        context.scale(-1, 1)
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
        context.restore()
      } else {
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
      }

      if (hardwareTorchUsed) {
        await sleep(120)
        await setHardwareTorch(false)
        hardwareTorchUsed = false
      }

      const photoBlob = await canvasToBlob(canvas)
      if (!disposed) await saveCapture(photoBlob)
    } catch (err) {
      error.value = err.message || 'Photo could not be saved locally'
      console.error('takePicture failed:', err)
    } finally {
      if (hardwareTorchUsed) await setHardwareTorch(false)
      uploading.value = false
    }
  }

  const onPageHide = () => { stopCamera() }
  const onPageShow = event => { if (event.persisted) startSession() }
  onMounted(async () => {
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('pageshow', onPageShow)
    await startSession()
  })
  onBeforeUnmount(() => { disposed = true; window.removeEventListener('pagehide', onPageHide); window.removeEventListener('pageshow', onPageShow); stopCamera() })

  return {
    videoRef,
    canvasRef,
    shotsRemaining,
    shotsTaken,
    remainingCounter,
    loading,
    uploading,
    error,
    captureFlash,
    captureConfirmed,
    flashEnabled,
    hardwareTorchAvailable,
    cameraStarting,
    cameraSwitching,
    cameraReady,
    cameraError,
    isFrontCamera,
    startCamera,
    startSession,
    switchCamera,
    toggleFlash,
    takePicture,
  }
}
