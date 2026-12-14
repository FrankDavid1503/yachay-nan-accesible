import { useState } from 'react'
import { Accessibility, AudioLines, CircleDot, ScanFace, Keyboard, MousePointer2, SlidersHorizontal, ScanLine, Check, MonitorUp, Contrast, Volume2, CircleHelp, ShieldCheck, Video } from 'lucide-react'
import type { Assist } from './assist'
import { scales, type Preferences } from './data'
import { ActionLink, Button, DeviceStatus, Dialog, PageTitle } from './ui'

export const modeOptions = [
  { id: 'keyboard', name: 'Teclado', description: 'Usa Tab, Enter y Espacio o tu dispositivo de apoyo.', icon: Keyboard },
  { id: 'scan', name: 'Pulsador', description: 'Recorre las opciones con barrido automático.', icon: CircleDot },
  { id: 'voice', name: 'Control por voz', description: 'Navega y elige opciones con comandos hablados.', icon: AudioLines },
  { id: 'head', name: 'Control de cabeza', description: 'Mueve el puntero con la cámara y selecciona por permanencia.', icon: MonitorUp },
  { id: 'gesture', name: 'Gestos faciales', description: 'Apunta con la cabeza y selecciona con un gesto voluntario.', icon: ScanFace },
  { id: 'dwell', name: 'Permanencia', description: 'Selecciona al mantener tu puntero externo sobre una opción.', icon: MousePointer2 },
] as const

type Props = {
  onboarding?: boolean
  preferences: Preferences
  change: (next: Partial<Preferences>) => void
  onSave: () => void
  onContinue: () => void
  onEnter: () => void
  onReset: (all: boolean) => void
  assist: Assist
}

function TimeControl({ id, label, value, min, max, step, update }: {
  id: string; label: string; value: number; min: number; max: number; step: number; update: (value: number) => void
}) {
  return <div className="setting">
    <label htmlFor={id}>{label}</label>
    <div className="time-field">
      <Button aria-label={`Reducir ${label.toLowerCase()}`} onClick={() => update(Math.max(min, value - step))} disabled={value <= min}>−</Button>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        aria-valuetext={`${value / 1000} segundos`} onChange={event => update(Number(event.target.value))} />
      <Button aria-label={`Aumentar ${label.toLowerCase()}`} onClick={() => update(Math.min(max, value + step))} disabled={value >= max}>+</Button>
      <output htmlFor={id}>{new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(value / 1000)} s</output>
    </div>
  </div>
}

export function Settings({ onboarding, preferences: prefs, change, onSave, onContinue, onEnter, onReset, assist }: Props) {
  const [reset, setReset] = useState<'preferences' | 'all' | null>(null)
  const [tested, setTested] = useState(0)
  const cameraMode = ['head', 'gesture'].includes(prefs.primaryMode)
  const voiceMode = prefs.primaryMode === 'voice' || prefs.voiceAux
  return <>
    {onboarding && <p className="eyebrow"><Accessibility size={18} aria-hidden="true" /> Configuración de accesibilidad</p>}
    <PageTitle title={onboarding ? 'Configura tu forma de interacción' : 'Ajustes de accesibilidad'}
      description="Elige cómo navegar y personaliza la lectura. Puedes continuar con el teclado o con un dispositivo de apoyo." />
    <div className={`setup-grid${cameraMode ? ' setup-grid-camera' : ''}`}>
      <div className="setup-main">
        <fieldset className="mode-field">
          <legend>Modo principal</legend>
          <div className="mode-grid">
            {modeOptions.map(({ id, name, description, icon: Icon }) => <label className={`mode-card ${prefs.primaryMode === id ? 'is-selected' : ''}`} key={id}>
              <input type="radio" name="primary-mode" value={id} checked={prefs.primaryMode === id} aria-labelledby={`mode-${id}-label`}
                onChange={() => change({ primaryMode: id })} aria-describedby={`mode-${id}-desc`} />
              <span className="icon-tile"><Icon size={26} aria-hidden="true" /></span>
              <strong id={`mode-${id}-label`}>{name}</strong><span id={`mode-${id}-desc`} className="muted">{description}</span>
            </label>)}
          </div>
        </fieldset>
        <section className={`panel try-panel${cameraMode ? ' camera-test-panel' : ''}`}>
          <h2><ScanLine size={22} aria-hidden="true" /> Prueba tu modo</h2>
          {prefs.primaryMode === 'keyboard' && <><p>Pulsa Tab hasta el botón de ensayo y actívalo con Enter o Espacio.</p>
            <Button onClick={() => setTested(value => value + 1)}>Probar selección</Button></>}
          {prefs.primaryMode === 'scan' && <>
            <p>El foco recorre los controles. Usa {prefs.switchKey === 'Space' ? 'Espacio' : 'Enter'} para elegir. Después de seleccionar, el barrido se pausa.</p>
            <div className="actions"><Button onClick={assist.startScan}>{assist.scan ? 'Barrido en ejecución' : 'Probar barrido'}</Button>
              <Button onClick={() => assist.scanStep(-1)}>Anterior en barrido</Button><Button onClick={() => assist.scanStep(1)}>Siguiente en barrido</Button>
              <Button onClick={() => setTested(value => value + 1)}>Probar selección</Button></div>
          </>}
          {prefs.primaryMode === 'dwell' && <>
            <p>Activa la ayuda y deja quieto el puntero sobre el botón de ensayo.</p>
            <div className="actions"><Button onClick={assist.dwell ? () => assist.pause() : assist.startDwell}>{assist.dwell ? 'Detener permanencia' : 'Activar permanencia'}</Button>
              <Button onClick={() => setTested(value => value + 1)}>Probar selección</Button></div>
          </>}
          {cameraMode && <div className="calibration-layout">
            <div className="calibration">
              <p>La cámara se usa para calcular el movimiento en tu navegador. Si lo prefieres, continúa con el teclado o barrido.</p>
              <Button kind="primary" onClick={assist.startFace}><Video size={19} aria-hidden="true" />{assist.calibration > 0 ? 'Reiniciar calibración' : 'Activar cámara y calibrar'}</Button>
              {assist.calibration > 0 && <ol>
                <li>Adopta una postura cómoda frente a la cámara.</li>
                <li>Registra tu postura neutral y ajusta la sensibilidad a tu rango. En vertical, una inclinación pequeña recorre una zona amplia para reducir el esfuerzo.
                  <Button onClick={assist.sample} disabled={assist.calibration === 1 && !assist.camera.startsWith('Un rostro detectado')}>Registrar postura neutral</Button></li>
                <li>Mueve el puntero hacia una opción de ensayo con una inclinación cómoda; no necesitas llegar al límite de la cámara. {prefs.primaryMode === 'gesture' ? 'Haz el gesto configurado y vuelve a tu postura neutral.' : 'Mantén el puntero sobre el objetivo.'}
                  {assist.calibration >= 2 && <div className="trial-targets">
                    <Button data-trial="true" onClick={assist.trialHit}>Objetivo de ensayo 1</Button>
                    <Button data-trial="true" onClick={assist.trialHit}>Objetivo de ensayo 2</Button>
                  </div>}
                </li>
              </ol>}
              {assist.calibration === 2 && <Button kind="primary" data-trial="true" disabled={!assist.trial} onClick={assist.finishTrial}>Usar control facial</Button>}
              {assist.calibration > 0 && <Button kind="quiet" onClick={() => assist.pause()}>Cancelar calibración</Button>}
              <p className="camera-status" role="status">Estado de cámara: {assist.camera}. La cámara se procesa en el navegador y no se guarda ninguna imagen.</p>
            </div>
            {assist.calibration > 0 && <aside className="camera-preview-panel" aria-labelledby="camera-preview-title">
              <h3 id="camera-preview-title"><Video size={20} aria-hidden="true" /> Vista de cámara</h3>
              <div className="camera-preview-frame" ref={assist.setCameraPreviewHost} aria-label="Vista previa local de la cámara" />
              <p className="camera-preview-status" role="status">{assist.camera}</p>
              <p className="muted">La imagen se muestra solo para calibrar y se procesa en este navegador.</p>
            </aside>}
          </div>}
          {voiceMode && <div className="voice-test">
            <p>El proveedor de tu navegador puede procesar la voz fuera del equipo. Activa el micrófono si deseas probarlo, por ejemplo con «abrir ayuda».</p>
            <div className="actions"><Button onClick={assist.startVoice} disabled={!assist.voiceSupported}>Activar micrófono</Button><Button onClick={assist.stopVoice}>Detener voz</Button></div>
          </div>}
          {tested > 0 && <p role="status" className="success-text">Ensayo registrado. Selecciones: {tested}.</p>}
          {assist.phrase && <p className="muted">Última frase: {assist.phrase}</p>}
        </section>
      </div>
      <div className="setup-side">
        <DeviceStatus assist={assist} includeScan={false} />
        <section className="panel personalization">
          <h2><SlidersHorizontal size={22} aria-hidden="true" /> Personalización</h2>
          <fieldset className="setting scale">
            <legend>Tamaño de texto</legend>
            <div className="segmented">{scales.map(scale => <label key={scale}>
              <input type="radio" name="text-scale" value={scale} checked={prefs.textScale === scale} onChange={() => change({ textScale: scale })} />
              <span>{scale} %</span>
            </label>)}</div>
          </fieldset>
          <label className="setting toggle-row"><span><Contrast size={19} aria-hidden="true" /> Alto contraste</span>
            <input type="checkbox" className="toggle" checked={prefs.highContrast} onChange={event => change({ highContrast: event.target.checked })} /></label>
          <label className="setting toggle-row"><span><Volume2 size={19} aria-hidden="true" /> Lectura en voz alta</span>
            <input type="checkbox" className="toggle" checked={prefs.readAloud} onChange={event => change({ readAloud: event.target.checked })} /></label>
          {prefs.readAloud && <Button onClick={() => assist.speak('Esta es una prueba de lectura en voz alta.')}>Probar lectura</Button>}
          {prefs.primaryMode === 'scan' && <>
            <TimeControl id="scan-time" label="Intervalo de barrido" value={prefs.scanIntervalMs} min={750} max={5000} step={250}
              update={scanIntervalMs => change({ scanIntervalMs })} />
            <fieldset className="setting"><legend>Tecla del pulsador</legend><div className="radio-row">
              {(['Space', 'Enter'] as const).map(key => <label key={key}><input type="radio" name="switch-key" checked={prefs.switchKey === key}
                onChange={() => change({ switchKey: key })} />{key === 'Space' ? 'Espacio' : 'Enter'}</label>)}</div>
            </fieldset>
          </>}
          {['head', 'dwell'].includes(prefs.primaryMode) &&
            <TimeControl id="dwell-time" label="Tiempo de permanencia" value={prefs.dwellMs} min={600} max={3000} step={100}
              update={dwellMs => change({ dwellMs })} />}
          {cameraMode && <fieldset className="setting"><legend>Sensibilidad de movimiento</legend><div className="radio-row">
            {(['low', 'medium', 'high'] as const).map((sensitivity, index) => <label key={sensitivity}>
              <input type="radio" name="sensitivity" checked={prefs.sensitivity === sensitivity} onChange={() => change({ sensitivity })} />{['Baja', 'Media', 'Alta'][index]}
            </label>)}</div></fieldset>}
          {cameraMode && <label className="setting toggle-row"><span><MonitorUp size={19} aria-hidden="true" /> Desplazamiento vertical con la cabeza</span>
            <input type="checkbox" className="toggle" checked={prefs.headScroll} onChange={event => change({ headScroll: event.target.checked })} /></label>}
          {prefs.primaryMode === 'gesture' && <>
            <fieldset className="setting"><legend>Gesto de selección</legend><div className="radio-row">
              {(['mouthOpen', 'smile'] as const).map((gestureType, index) => <label key={gestureType}>
                <input type="radio" name="gesture-type" checked={prefs.gestureType === gestureType} onChange={() => change({ gestureType })} />{['Abrir la boca', 'Sonreír'][index]}
              </label>)}</div></fieldset>
            <TimeControl id="gesture-time" label="Duración del gesto" value={prefs.gestureMs} min={300} max={1500} step={100}
              update={gestureMs => change({ gestureMs })} />
          </>}
          {prefs.primaryMode !== 'voice' && <label className="setting toggle-row"><span><AudioLines size={19} aria-hidden="true" /> Voz como ayuda adicional</span>
            <input type="checkbox" className="toggle" checked={prefs.voiceAux} onChange={event => change({ voiceAux: event.target.checked })} /></label>}
          {voiceMode && <fieldset className="setting"><legend>Idioma del reconocimiento</legend><div className="radio-row">
            {(['es-PE', 'es-ES'] as const).map((voiceLanguage, index) => <label key={voiceLanguage}>
              <input type="radio" name="voice-language" checked={prefs.voiceLanguage === voiceLanguage} onChange={() => change({ voiceLanguage })} />{['Perú', 'España'][index]}
            </label>)}</div></fieldset>}
        </section>
      </div>
    </div>
    <div className="notice"><ShieldCheck size={23} aria-hidden="true" /><p>La cámara y el micrófono solo se activan cuando tú lo decides. Puedes usar los servicios demo sin conceder permisos.</p></div>
    <div className="actions setup-actions">
      <Button kind="primary" onClick={onSave} data-voice="Guardar preferencias"><Check size={21} aria-hidden="true" />{onboarding ? 'Guardar preferencias y continuar' : 'Guardar preferencias'}</Button>
      {onboarding ? <>
        <Button onClick={onContinue} data-voice="Continuar con teclado">Continuar con teclado o dispositivo de apoyo</Button>
        <Button kind="quiet" onClick={onEnter} data-voice="Entrar en modo demostración">Entrar en modo demostración</Button>
      </> : <>
        <Button onClick={() => setReset('preferences')}>Restablecer solo ajustes</Button>
        <Button kind="quiet" onClick={() => setReset('all')}>Reiniciar demostración</Button>
      </>}
    </div>
    {onboarding && <div className="setup-help"><ActionLink to="/ayuda"><CircleHelp size={18} aria-hidden="true" /> Consultar ayuda</ActionLink></div>}
    {reset && <Dialog title={reset === 'all' ? 'Reiniciar demostración' : 'Restablecer ajustes'} onDismiss={() => setReset(null)}>
      <p>{reset === 'all' ? 'Se borrarán la matrícula y las solicitudes de demostración de este navegador. También se restablecerán las preferencias.' : 'Se restaurarán las preferencias predeterminadas. La matrícula y las solicitudes seguirán disponibles.'}</p>
      <div className="actions"><Button data-voice="Cancelar" onClick={() => setReset(null)}>Cancelar</Button>
        <Button kind="danger" onClick={() => { onReset(reset === 'all'); setReset(null) }}>{reset === 'all' ? 'Borrar datos demo' : 'Restablecer preferencias'}</Button></div>
    </Dialog>}
  </>
}
