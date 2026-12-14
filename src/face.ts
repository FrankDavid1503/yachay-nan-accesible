import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { Preferences } from './data'

type Sample = { x: number; y: number; mouthOpen: number; smile: number }
type FaceSignal = {
  point: (x: number, y: number, gesture: boolean) => void
  clear: () => void
  status: (message: string) => void
  neutralReady: () => void
  scroll: (direction: -1 | 1) => void
  preview?: (video: HTMLVideoElement | null) => void
}
const wasm = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm'
const model = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
const range = (value: number, max: number) => Math.max(3, Math.min(max - 3, value))
const horizontalGain = { low: 1.6, medium: 2.7, high: 4.2 }
const verticalGain = { low: 4.2, medium: 5.8, high: 7.5 }
const deadZone = { low: 0.04, medium: 0.03, high: 0.02 }
const verticalDeadZone = { low: 0.03, medium: 0.02, high: 0.015 }

export function amplifyFaceOffset(value: number, sensitivity: Preferences['sensitivity'], axis: 'horizontal' | 'vertical') {
  const dead = axis === 'vertical' ? verticalDeadZone[sensitivity] : deadZone[sensitivity]
  const multiplier = axis === 'vertical' ? verticalGain[sensitivity] : horizontalGain[sensitivity]
  return Math.sign(value) * Math.min(0.5, Math.max(0, Math.abs(value) - dead) * multiplier)
}

export function createFace(signal: FaceSignal, pref: () => Preferences) {
  let generation = 0
  let landmarker: FaceLandmarker | undefined
  let stream: MediaStream | undefined
  let frame = 0
  let video: HTMLVideoElement | undefined
  let neutral: Sample | undefined
  let samples: Sample[] | undefined
  let stableSince = 0
  let gestureSince = 0
  let lastGesture = -Infinity
  let armed = false
  let previousStatus = ''
  let lastFrame = 0
  let lastScroll = -Infinity
  let lastVideoTime = -1
  let x = innerWidth / 2
  let y = innerHeight / 2

  function status(message: string) {
    if (message !== previousStatus) {
      previousStatus = message
      signal.status(message)
    }
  }

  function suspend() {
    stableSince = 0
    gestureSince = 0
    armed = false
    if (samples) samples = []
    signal.clear()
  }

  function stop() {
    generation++
    cancelAnimationFrame(frame)
    stream?.getTracks().forEach(track => track.stop())
    stream = undefined
    if (video) {
      signal.preview?.(null)
      video.pause()
      video.srcObject = null
      video.remove()
    }
    video = undefined
    landmarker?.close()
    landmarker = undefined
    samples = undefined
    neutral = undefined
    suspend()
    status('Apagada')
  }

  function consume(sample: Sample, now: number) {
    stableSince ||= now
    if (now - stableSince < 350) return
    if (samples) {
      const first = samples[0]
      if (first && Math.hypot(first.x - sample.x, first.y - sample.y) > 0.045) samples = []
      samples.push(sample)
      status('Registrando tu postura cómoda')
      if (samples.length >= 12) {
        const captured = samples
        const average = (key: keyof Sample) => captured.reduce((sum, row) => sum + row[key], 0) / captured.length
        neutral = { x: average('x'), y: average('y'), mouthOpen: average('mouthOpen'), smile: average('smile') }
        samples = undefined
        x = innerWidth / 2
        y = innerHeight / 2
        signal.neutralReady()
      }
      return
    }
    if (!neutral) {
      status('Un rostro detectado · Registra tu postura')
      return
    }
    status('Activa · Un rostro detectado')
    const { sensitivity, gestureType, gestureMs, headScroll } = pref()
    const verticalOffset = sample.y - neutral.y
    if (headScroll && Math.abs(verticalOffset) >= 0.08 && now - lastScroll >= 700) {
      lastScroll = now
      signal.scroll(verticalOffset > 0 ? 1 : -1)
    }
    const horizontalOffset = amplifyFaceOffset(neutral.x - sample.x, sensitivity, 'horizontal')
    const verticalOffsetForPointer = amplifyFaceOffset(sample.y - neutral.y, sensitivity, 'vertical')
    x = range(x + 0.25 * (innerWidth * (0.5 + horizontalOffset) - x), innerWidth)
    y = range(y + 0.32 * (innerHeight * (0.5 + verticalOffsetForPointer) - y), innerHeight)
    const threshold = Math.min(0.9, neutral[gestureType] + 0.26)
    const value = sample[gestureType]
    let gesture = false
    if (value < threshold - 0.12) { armed = true; gestureSince = 0 }
    if (armed && value >= threshold && now - lastGesture >= 1000) {
      gestureSince ||= now
      if (now - gestureSince >= gestureMs) {
        armed = false
        lastGesture = now
        gestureSince = 0
        gesture = true
      }
    } else {
      gestureSince = 0
    }
    signal.point(x, y, gesture)
  }

  function loop(now: number) {
    if (!video || !landmarker) return
    if (video.readyState < 2 || now - lastFrame < 80 || video.currentTime === lastVideoTime) {
      frame = requestAnimationFrame(loop)
      return
    }
    lastFrame = now
    lastVideoTime = video.currentTime
    try {
      const result = landmarker.detectForVideo(video, now)
      if (result.faceLandmarks.length !== 1) {
        suspend()
        status(result.faceLandmarks.length ? 'Varios rostros · Selección suspendida' : 'Rostro fuera de cuadro · Selección suspendida')
      } else {
        const nose = result.faceLandmarks[0][1]
        const blends = result.faceBlendshapes[0]?.categories ?? []
        const score = (name: string) => blends.find(category => category.categoryName === name)?.score ?? 0
        consume({ x: nose.x, y: nose.y, mouthOpen: score('jawOpen'), smile: (score('mouthSmileLeft') + score('mouthSmileRight')) / 2 }, now)
      }
      frame = requestAnimationFrame(loop)
    } catch {
      stop()
      status('Error de inferencia · Usa teclado o barrido')
    }
  }

  async function start() {
    stop()
    const token = generation
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      status('Sin soporte · Abre en HTTPS o localhost')
      return
    }
    status('Esperando permiso de cámara')
    let timeout: ReturnType<typeof setTimeout> | undefined
    try {
      const capture = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
      if (token !== generation) { capture.getTracks().forEach(track => track.stop()); return }
      stream = capture
      for (const track of stream.getVideoTracks()) track.addEventListener('ended', () => {
        if (token === generation) { stop(); status('Cámara desconectada · Usa teclado o barrido') }
      }, { once: true })
      video = document.createElement('video')
      video.muted = true
      video.playsInline = true
      video.autoplay = true
      video.setAttribute('aria-label', 'Vista en directo de tu cámara, sin audio')
      video.srcObject = stream
      if (signal.preview) {
        signal.preview(video)
      } else {
        video.setAttribute('aria-hidden', 'true')
        video.hidden = true
        video.style.position = 'fixed'
        video.style.width = '1px'
        video.style.height = '1px'
        video.style.opacity = '0'
        video.style.pointerEvents = 'none'
        document.body.appendChild(video)
      }
      await video.play()
      if (token !== generation) {
        capture.getTracks().forEach(track => track.stop())
        signal.preview?.(null)
        video.remove()
        return
      }
      status('Cargando modelo facial')
      const loading = (async () => {
        const files = await FilesetResolver.forVisionTasks(wasm)
        const instance = await FaceLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: model, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numFaces: 2,
          outputFaceBlendshapes: true,
        })
        if (token !== generation) { instance.close(); return }
        landmarker = instance
      })()
      await Promise.race([loading, new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error('timeout')), 25000) })])
      if (token !== generation) return
      lastVideoTime = -1
      frame = requestAnimationFrame(loop)
    } catch (error) {
      if (token !== generation) return
      stop()
      const denied = error instanceof DOMException && ['NotAllowedError', 'SecurityError'].includes(error.name)
      status(denied ? 'Permiso denegado · Revisa los permisos del navegador' : 'Cámara o modelo no disponible · Usa teclado o barrido')
    } finally {
      clearTimeout(timeout)
    }
  }
  return { start, stop, sample: () => { if (stream) { samples = []; neutral = undefined; suspend() } } }
}
