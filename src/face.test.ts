import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision'
import { amplifyFaceOffset, createFace } from './face'
import { defaultPreferences } from './data'

vi.mock('@mediapipe/tasks-vision', () => ({
  FilesetResolver: { forVisionTasks: vi.fn() },
  FaceLandmarker: { createFromOptions: vi.fn() },
}))

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}

function fixture() {
  const track = { stop: vi.fn(), addEventListener: vi.fn() }
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] }
  const video = { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), remove: vi.fn(), style: {}, setAttribute: vi.fn(), srcObject: null }
  const getUserMedia = vi.fn().mockResolvedValue(stream)
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  vi.stubGlobal('document', { body: { appendChild: vi.fn() }, createElement: () => video })
  const signal = { point: vi.fn(), clear: vi.fn(), status: vi.fn(), neutralReady: vi.fn(), scroll: vi.fn(), preview: vi.fn() }
  const engine = createFace(signal, () => defaultPreferences)
  return { track, stream, video, getUserMedia, signal, engine }
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('window', { isSecureContext: true })
  vi.stubGlobal('innerWidth', 1280)
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('requestAnimationFrame', vi.fn().mockReturnValue(1))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  vi.mocked(FilesetResolver.forVisionTasks).mockResolvedValue({ wasmLoaderPath: '', wasmBinaryPath: '' })
  vi.mocked(FaceLandmarker.createFromOptions).mockResolvedValue({ close: vi.fn() } as unknown as FaceLandmarker)
})

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

describe('Vista de cámara y ciclo de vida (APIs simuladas)', () => {
  it('amplía el movimiento vertical para alcanzar los extremos con una inclinación cómoda', () => {
    expect(amplifyFaceOffset(0.08, 'medium', 'vertical')).toBeGreaterThan(amplifyFaceOffset(0.08, 'medium', 'horizontal'))
    expect(amplifyFaceOffset(0.08, 'medium', 'vertical')).toBeGreaterThan(0.3)
    expect(amplifyFaceOffset(-0.08, 'medium', 'vertical')).toBeLessThan(-0.3)
    expect(amplifyFaceOffset(1, 'high', 'vertical')).toBe(0.5)
  })

  it('entrega la vista previa y libera la captura al detener', async () => {
    const { engine, video, stream, track, getUserMedia, signal } = fixture()
    await engine.start()
    expect(getUserMedia).toHaveBeenCalledOnce()
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: false }))
    expect(video.srcObject).toBe(stream)
    expect(signal.preview).toHaveBeenCalledWith(video)
    engine.stop()
    expect(track.stop).toHaveBeenCalledOnce()
    expect(video.srcObject).toBeNull()
    expect(video.remove).toHaveBeenCalledOnce()
    expect(signal.preview).toHaveBeenLastCalledWith(null)
  })

  it('con permiso denegado no muestra vídeo ni carga el modelo', async () => {
    const { engine, signal, getUserMedia } = fixture()
    getUserMedia.mockRejectedValue(new DOMException('Denegado', 'NotAllowedError'))
    await engine.start()
    expect(signal.status).toHaveBeenLastCalledWith(expect.stringContaining('Permiso denegado'))
    expect(FilesetResolver.forVisionTasks).not.toHaveBeenCalled()
  })

  it('si se cancela mientras espera permiso, detiene la captura tardía', async () => {
    const { engine, stream, track, getUserMedia } = fixture()
    const pending = deferred<typeof stream>()
    getUserMedia.mockReturnValue(pending.promise)
    const starting = engine.start()
    engine.stop()
    pending.resolve(stream)
    await starting
    expect(track.stop).toHaveBeenCalledOnce()
    expect(FilesetResolver.forVisionTasks).not.toHaveBeenCalled()
  })

  it('un fallo de modelo retira la vista y libera los tracks', async () => {
    const { engine, track, video, signal } = fixture()
    vi.mocked(FilesetResolver.forVisionTasks).mockRejectedValue(new Error('Sin red'))
    await engine.start()
    expect(track.stop).toHaveBeenCalledOnce()
    expect(video.srcObject).toBeNull()
    expect(video.remove).toHaveBeenCalledOnce()
    expect(signal.status).toHaveBeenLastCalledWith(expect.stringContaining('modelo no disponible'))
  })

  it('la espera máxima del modelo apaga la cámara y cierra una carga tardía', async () => {
    vi.useFakeTimers()
    const { engine, track, video } = fixture()
    const pending = deferred<FaceLandmarker>()
    const close = vi.fn()
    vi.mocked(FaceLandmarker.createFromOptions).mockReturnValue(pending.promise)
    const starting = engine.start()
    await vi.advanceTimersByTimeAsync(25000)
    await starting
    expect(track.stop).toHaveBeenCalledOnce()
    expect(video.remove).toHaveBeenCalledOnce()
    pending.resolve({ close } as unknown as FaceLandmarker)
    await Promise.resolve()
    expect(close).toHaveBeenCalledOnce()
  })
})
