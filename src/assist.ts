import { useCallback, useEffect, useRef, useState } from 'react'
import { normalize, type Preferences } from './data'
import type { createFace } from './face'

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onstart: (() => void) | null
  onend: (() => void) | null
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  start: () => void
  abort: () => void
}
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
const recognitionClass = () => (window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition
const selector = 'a[href],button,input:not([type="hidden"]),select,textarea'
const visible = (element: HTMLElement) => Boolean(element.getClientRects().length && getComputedStyle(element).visibility === 'visible')
const eligible = (element: HTMLElement) => visible(element)
  && !element.matches(':disabled,[aria-disabled="true"]')
  && !element.closest('[inert],[hidden],[aria-hidden="true"]')
const nativeEditing = (element: HTMLElement | null) => element?.matches('textarea,input:not([type="checkbox"]):not([type="radio"]),select,[contenteditable="true"]')
const activeRegion = () => document.querySelector<HTMLDialogElement>('dialog[open]') ?? document.body
const controls = () => Array.from(activeRegion().querySelectorAll<HTMLElement>(selector)).filter(eligible)

type Action = { kind: 'select'; target: HTMLElement } | { kind: 'command'; phrase: string }

function resolveAction(action: Action) {
  if (action.kind === 'select') return controls().includes(action.target) ? action.target : null
  const matches = controls().filter(node => node.dataset.voice?.split('|').some(command => normalize(command) === action.phrase))
  return matches.length === 1 ? matches[0] : null
}

function selectTarget(action: Action) {
  const node = resolveAction(action)
  if (!node) return false
  node.focus({ preventScroll: action.kind === 'select' })
  if (!nativeEditing(node)) node.click()
  return true
}

export function useAssist(prefs: Preferences, route: string) {
  const preferences = useRef(prefs)
  preferences.current = prefs
  const [scan, setScan] = useState(false)
  const [dwell, setDwell] = useState(false)
  const [camera, setCamera] = useState('Apagada')
  const [voice, setVoice] = useState('Inactivo')
  const [reading, setReading] = useState(false)
  const [phrase, setPhrase] = useState('')
  const [guidance, setGuidance] = useState('')
  const [calibration, setCalibration] = useState(0)
  const [trial, setTrial] = useState(false)
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null)
  const [progress, setProgress] = useState(0)
  const face = useRef<ReturnType<typeof createFace> | undefined>(undefined)
  const faceGeneration = useRef(0)
  const faceStage = useRef(0)
  const recognition = useRef<Recognition | undefined>(undefined)
  const voiceWanted = useRef(false)
  const speaking = useRef<SpeechSynthesisUtterance | null>(null)
  const lastVoice = useRef({ command: '', time: 0 })
  const selected = useRef<HTMLElement | null>(null)
  const previewHost = useRef<HTMLDivElement | null>(null)
  const previewVideo = useRef<HTMLVideoElement | null>(null)
  const target = useRef<{ node: HTMLElement; since: number; fired: boolean; region: Element } | null>(null)
  const lastExternalPoint = useRef<{ x: number; y: number } | null>(null)
  const activationTime = useRef(-Infinity)
  const safetyLatch = useRef(false)
  const startVoiceRef = useRef<() => void>(() => undefined)

  const clearTarget = useCallback(() => {
    target.current?.node.removeAttribute('data-dwell-target')
    target.current = null
    setProgress(0)
  }, [])

  const clearScan = useCallback(() => {
    selected.current?.removeAttribute('data-scanning')
    selected.current = null
  }, [])

  const setCameraPreviewHost = useCallback((host: HTMLDivElement | null) => {
    previewHost.current = host
    const video = previewVideo.current
    if (!video) return
    video.className = 'camera-preview-video'
    if (host) {
      video.hidden = false
      video.removeAttribute('aria-hidden')
      video.removeAttribute('style')
      if (video.parentElement !== host) host.appendChild(video)
      return
    }
    // Keep the capture element attached to the document when the settings
    // route unmounts. Detached video elements can stop advancing currentTime,
    // which would pause facial inference while navigating the demo.
    video.setAttribute('aria-hidden', 'true')
    video.hidden = true
    video.style.position = 'fixed'
    video.style.width = '1px'
    video.style.height = '1px'
    video.style.opacity = '0'
    video.style.pointerEvents = 'none'
    document.body.appendChild(video)
  }, [])

  const setCameraPreview = useCallback((video: HTMLVideoElement | null) => {
    if (previewVideo.current && previewVideo.current !== video) previewVideo.current.remove()
    previewVideo.current = video
    if (!video) return
    video.hidden = false
    video.removeAttribute('aria-hidden')
    video.className = 'camera-preview-video'
    if (previewHost.current) {
      video.removeAttribute('style')
      previewHost.current.appendChild(video)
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
  }, [])

  const stopVoiceEngine = useCallback(() => {
    const engine = recognition.current
    recognition.current = undefined
    if (engine) {
      engine.onstart = engine.onend = engine.onerror = engine.onresult = null
      engine.abort()
    }
  }, [])

  const stopVoice = useCallback(() => {
    voiceWanted.current = false
    stopVoiceEngine()
    setVoice('Inactivo')
  }, [stopVoiceEngine])

  const stopReading = useCallback(() => {
    if (!speaking.current) return
    speaking.current = null
    setReading(false)
    window.speechSynthesis?.cancel()
    if (voiceWanted.current && !document.hidden) startVoiceRef.current()
  }, [])

  const speak = useCallback((message: string) => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setGuidance('La lectura en voz alta no está disponible en este navegador.')
      return
    }
    stopVoiceEngine()
    if (voiceWanted.current) setVoice('En pausa durante la lectura')
    const utterance = new SpeechSynthesisUtterance(message)
    speaking.current = utterance
    setReading(true)
    window.speechSynthesis.cancel()
    utterance.lang = preferences.current.voiceLanguage
    const done = () => {
      if (speaking.current !== utterance) return
      speaking.current = null
      setReading(false)
      if (voiceWanted.current && !document.hidden) startVoiceRef.current()
    }
    utterance.onend = done
    utterance.onerror = done
    window.speechSynthesis.speak(utterance)
  }, [stopVoiceEngine])

  const pause = useCallback((announce = true) => {
    setScan(false)
    clearScan()
    setDwell(false)
    lastExternalPoint.current = null
    clearTarget()
    faceGeneration.current++
    face.current?.stop()
    face.current = undefined
    faceStage.current = 0
    setPoint(null)
    setCalibration(0)
    setTrial(false)
    setCamera('Apagada')
    stopVoice()
    stopReading()
    if (announce) setGuidance('Ayudas de interacción en pausa. El teclado sigue disponible.')
  }, [clearScan, clearTarget, stopReading, stopVoice])

  const handleVoice = useCallback((transcript: string) => {
    const command = normalize(transcript)
    setPhrase(transcript)
    const now = performance.now()
    if (command === lastVoice.current.command && now - lastVoice.current.time < 1100) return
    lastVoice.current = { command, time: now }
    if (command === 'pausar voz') { stopVoice(); setGuidance('Reconocimiento en pausa.'); return }
    if (command === 'detener lectura') { stopReading(); return }
    if (command === 'leer pantalla') {
      const scope = activeRegion() === document.body ? document.querySelector('main') : activeRegion()
      const summary = Array.from(scope?.querySelectorAll('h1,h2,p[data-summary]') ?? [])
        .filter(node => visible(node as HTMLElement)).slice(0, 5).map(node => node.textContent).join('. ')
      if (summary) speak(summary)
      return
    }
    if (!selectTarget({ kind: 'command', phrase: command })) {
      const suggestions = [...new Set(controls().flatMap(node => node.dataset.voice?.split('|').slice(0, 1) ?? []))].slice(0, 9)
      setGuidance(`Comando no disponible aquí. Puedes decir ${[...suggestions, 'leer pantalla', 'pausar voz'].join(', ')}.`)
    } else {
      setGuidance('')
    }
  }, [speak, stopReading, stopVoice])

  const startVoice = useCallback(() => {
    const BrowserRecognition = recognitionClass()
    if (!BrowserRecognition) { setVoice('No compatible · Usa teclado o barrido'); return }
    if (recognition.current || document.hidden) return
    voiceWanted.current = true
    setGuidance('')
    const engine = new BrowserRecognition()
    recognition.current = engine
    engine.interimResults = false
    engine.continuous = true
    engine.lang = preferences.current.voiceLanguage
    engine.onstart = () => setVoice('Escuchando')
    engine.onend = () => {
      if (recognition.current !== engine) return
      recognition.current = undefined
      voiceWanted.current = false
      setVoice(previous => previous.startsWith('Error') ? previous : 'Inactivo · Activa el micrófono para continuar')
    }
    engine.onerror = ({ error }) => {
      voiceWanted.current = false
      const messages: Record<string, string> = {
        'no-speech': 'No se detectó voz',
        network: 'El servicio de voz no pudo conectarse',
        'not-allowed': 'Permiso denegado · Revisa los permisos del navegador',
        'service-not-allowed': 'El navegador no autorizó el servicio',
        'audio-capture': 'Micrófono no disponible',
      }
      setVoice(`Error · ${messages[error] ?? 'No se pudo reconocer la voz'}`)
    }
    engine.onresult = event => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (!event.results[i].isFinal) continue
        setVoice('Procesando')
        handleVoice(event.results[i][0].transcript)
        if (recognition.current === engine) setVoice('Escuchando')
        break
      }
    }
    try { setVoice('Solicitando micrófono'); engine.start() } catch {
      recognition.current = undefined
      voiceWanted.current = false
      setVoice('Error · No se pudo iniciar el micrófono')
    }
  }, [handleVoice])
  startVoiceRef.current = startVoice

  useEffect(() => {
    clearTarget()
    clearScan()
    lastExternalPoint.current = null
    safetyLatch.current = false
    stopReading()
  }, [route, clearTarget, clearScan, stopReading])

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) pause() }
    const filterRepeat = (event: KeyboardEvent) => {
      if (event.repeat && preferences.current.primaryMode === 'scan' && event.code === preferences.current.switchKey
        && document.activeElement?.matches('#resume-assist,#resume-dialog-scan,[data-scanning]')) event.preventDefault()
    }
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]') && !event.defaultPrevented) pause()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('keydown', onEscape)
    window.addEventListener('keydown', filterRepeat, true)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('keydown', onEscape)
      window.removeEventListener('keydown', filterRepeat, true)
      pause(false)
    }
  }, [pause])

  const scanStep = useCallback((direction: number) => {
    const targets = controls().filter(node => !node.matches('.skip-link'))
    const current = targets.indexOf(selected.current as HTMLElement)
    clearScan()
    if (!targets.length) return
    const node = targets[current < 0 ? (direction > 0 ? 0 : targets.length - 1) : (current + direction + targets.length) % targets.length]
    selected.current = node
    node.setAttribute('data-scanning', 'true')
    node.focus({ preventScroll: true })
    node.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [clearScan])

  const startScan = useCallback(() => {
    setGuidance('Barrido activo. La tecla configurada selecciona la opción enfocada y pausa el barrido.')
    setScan(true)
  }, [])

  useEffect(() => {
    if (!scan) return
    const timer = window.setInterval(() => scanStep(1), prefs.scanIntervalMs)
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.code !== prefs.switchKey) return
      const node = selected.current
      if (!node || document.activeElement !== node || !controls().includes(node)) return
      if (nativeEditing(node)) { setScan(false); clearScan(); return }
      event.preventDefault()
      if (event.repeat) return
      setScan(false)
      if (node.id === 'pause-assist') {
        pause()
        requestAnimationFrame(() => document.getElementById('resume-assist')?.focus())
        return
      }
      clearScan()
      selectTarget({ kind: 'select', target: node })
      setGuidance('Barrido en pausa. Usa «Reanudar barrido» para volver a recorrer los controles.')
      requestAnimationFrame(() => {
        const id = document.querySelector('dialog[open]') ? 'resume-dialog-scan' : 'resume-assist'
        document.getElementById(id)?.focus()
      })
    }
    const stopOnTab = (event: KeyboardEvent) => {
      if (event.key === 'Tab') { setScan(false); clearScan() }
    }
    window.addEventListener('keydown', keydown, true)
    window.addEventListener('keydown', stopOnTab, true)
    const onBlur = () => { if (!document.querySelector('dialog[open]')) { setScan(false); clearScan() } }
    window.addEventListener('blur', onBlur)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('keydown', keydown, true)
      window.removeEventListener('keydown', stopOnTab, true)
      window.removeEventListener('blur', onBlur)
    }
  }, [scan, prefs.scanIntervalMs, prefs.switchKey, route, scanStep, clearScan, pause])

  const updateTarget = useCallback((x: number, y: number, method: 'dwell' | 'gesture', gestured = false, moved = false) => {
    const now = performance.now()
    const region = activeRegion()
    const raw = document.elementFromPoint(x, y)
    const node = raw?.closest<HTMLElement>(selector)
      ?? raw?.closest<HTMLLabelElement>('label')?.control
    if (target.current && target.current.region !== region) {
      clearTarget()
      activationTime.current = now
      safetyLatch.current = true
      return
    }
    if (!node || !region.contains(node) || !eligible(node) || nativeEditing(node)
      || (faceStage.current === 2 && node.dataset.trial !== 'true' && node.id !== 'pause-assist')) {
      safetyLatch.current = false
      if (target.current) clearTarget()
      return
    }
    if (safetyLatch.current && !moved) return
    safetyLatch.current = false
    if (target.current?.node !== node) {
      clearTarget()
      target.current = { node, since: now, fired: false, region }
      node.setAttribute('data-dwell-target', 'true')
    }
    const record = target.current
    if (record.fired) return
    const duration = preferences.current.dwellMs
    if (method === 'dwell') setProgress(Math.min(1, (now - record.since) / duration))
    if ((method === 'gesture' ? gestured : now - record.since >= duration) && now - activationTime.current > 450) {
      record.fired = true
      activationTime.current = now
      selectTarget({ kind: 'select', target: node })
    }
  }, [clearTarget])

  useEffect(() => {
    if (!dwell) return
    let frame: number
    let moved = false
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      lastExternalPoint.current = { x: event.clientX, y: event.clientY }
      moved = true
    }
    const reset = () => { lastExternalPoint.current = null; clearTarget() }
    const tick = () => {
      const pos = lastExternalPoint.current
      if (pos) updateTarget(pos.x, pos.y, 'dwell', false, moved)
      moved = false
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('scroll', reset, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('scroll', reset, true)
      reset()
    }
  }, [dwell, updateTarget, clearTarget])

  useEffect(() => {
    const onScroll = () => {
      if (target.current) {
        clearTarget()
        activationTime.current = performance.now()
      }
    }
    window.addEventListener('scroll', onScroll, true)
    return () => window.removeEventListener('scroll', onScroll, true)
  }, [clearTarget])

  const startFace = async () => {
    pause(false)
    const token = faceGeneration.current
    setCamera('Preparando cámara')
    try {
      const { createFace } = await import('./face')
      if (token !== faceGeneration.current) return
      let previousPoint: { x: number; y: number } | undefined
      face.current = createFace({
        status: setCamera,
        preview: setCameraPreview,
        scroll: direction => {
          if (faceStage.current !== 3) return
          window.scrollBy({ top: direction * Math.round(innerHeight * 0.55), behavior: 'smooth' })
          clearTarget()
          setGuidance(direction > 0 ? 'Desplazamiento hacia abajo con la cabeza.' : 'Desplazamiento hacia arriba con la cabeza.')
        },
        clear: () => { previousPoint = undefined; setPoint(null); clearTarget() },
        neutralReady: () => { faceStage.current = 2; setCalibration(2) },
        point: (x, y, gesture) => {
          setPoint({ x, y })
          const moved = !previousPoint || Math.hypot(previousPoint.x - x, previousPoint.y - y) > 4
          if (moved) previousPoint = { x, y }
          updateTarget(x, y, preferences.current.primaryMode === 'gesture' ? 'gesture' : 'dwell', gesture, moved)
        },
      }, () => preferences.current)
      faceStage.current = 1
      setCalibration(1)
      await face.current.start()
    } catch {
      if (token !== faceGeneration.current) return
      setCamera('Modelo no disponible · Usa teclado o barrido')
    }
  }

  return {
    scan, dwell, camera, voice, phrase, guidance, point, progress, calibration, trial, reading,
    gestureMode: prefs.primaryMode === 'gesture',
    voiceSupported: Boolean(recognitionClass()),
    cameraSupported: window.isSecureContext && Boolean(navigator.mediaDevices?.getUserMedia),
    active: scan || dwell || reading || camera.startsWith('Activa') || calibration > 0
      || ['Escuchando', 'Procesando', 'Solicitando micrófono', 'En pausa durante la lectura'].includes(voice),
    pause, startScan, scanStep, startVoice, stopVoice, speak, stopReading, startFace,
    setCameraPreviewHost,
    startDwell: () => { setDwell(true); setGuidance('Permanencia activa. Mantén el puntero sobre una opción para seleccionarla.') },
    sample: () => face.current?.sample(),
    trialHit: () => {
      if (target.current?.fired) { setTrial(true); setGuidance('Objetivo de ensayo seleccionado con la ayuda facial.') }
      else setGuidance('Para validar el ensayo, selecciona este objetivo con el puntero de cámara.')
    },
    finishTrial: () => { faceStage.current = 3; setCalibration(3); clearTarget(); setGuidance('Control facial activado.') },
  }
}

export type Assist = ReturnType<typeof useAssist>
