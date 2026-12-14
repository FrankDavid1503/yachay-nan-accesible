import { createContext, useContext, useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Check, CircleHelp, GraduationCap, CalendarDays, House, FileText, ListChecks, Accessibility, ScanLine, Mic, Video } from 'lucide-react'
import { Link, type LinkProps } from 'react-router-dom'
import type { Assist } from './assist'

export const destinations = [
  { path: '/inicio', name: 'Inicio', command: 'Abrir inicio', icon: House },
  { path: '/matricula', name: 'Matrícula', command: 'Abrir matrícula', icon: GraduationCap, description: 'Selecciona y registra tus asignaturas del periodo demo.' },
  { path: '/tramites', name: 'Trámites', command: 'Abrir trámites', icon: FileText, description: 'Solicita constancias o tu récord académico de demostración.' },
  { path: '/solicitudes', name: 'Mis solicitudes', command: 'Abrir solicitudes', icon: ListChecks, description: 'Consulta los estados y folios de tus trámites registrados.' },
  { path: '/horario', name: 'Horario', command: 'Abrir horario', icon: CalendarDays, description: 'Revisa por día el horario de tus asignaturas matriculadas.' },
  { path: '/accesibilidad', name: 'Accesibilidad', command: 'Abrir ajustes', icon: Accessibility },
  { path: '/ayuda', name: 'Ayuda', command: 'Abrir ayuda', icon: CircleHelp },
]

export function Button({ kind = 'secondary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary' | 'quiet' | 'danger' }) {
  return <button type="button" className={`button ${kind} ${className}`} {...props} />
}
export function ActionLink({ kind = 'secondary', className = '', ...props }: LinkProps & { kind?: 'primary' | 'secondary'; 'data-voice'?: string }) {
  return <Link className={`button ${kind} ${className}`} {...props} />
}

const keyboardRows = [
  ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'],
  ['k', 'l', 'm', 'n', 'ñ', 'o', 'p', 'q', 'r', 's'],
  ['t', 'u', 'v', 'w', 'x', 'y', 'z', '.', ',', '-'],
]

export function KeyboardTextArea({ label, value, onChange, maxLength = 300, rows = 3, suggestions = [] }: {
  label: string
  value: string
  onChange: (value: string) => void
  maxLength?: number
  rows?: number
  suggestions?: string[]
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const inputId = useId()
  const helpId = `${inputId}-help`

  const insertText = (text: string) => {
    const input = inputRef.current
    const start = input?.selectionStart ?? value.length
    const end = input?.selectionEnd ?? value.length
    const next = `${value.slice(0, start)}${text}${value.slice(end)}`.slice(0, maxLength)
    onChange(next)
    requestAnimationFrame(() => {
      if (!input) return
      const cursor = Math.min(start + text.length, next.length)
      input.focus()
      input.setSelectionRange(cursor, cursor)
    })
  }

  const removeLast = () => {
    const input = inputRef.current
    const start = input?.selectionStart ?? value.length
    const end = input?.selectionEnd ?? value.length
    if (start !== end) {
      const next = `${value.slice(0, start)}${value.slice(end)}`
      onChange(next)
      requestAnimationFrame(() => { input?.focus(); input?.setSelectionRange(start, start) })
      return
    }
    if (!start) return
    const previous = Array.from(value.slice(0, start)).slice(0, -1).join('')
    const next = `${previous}${value.slice(end)}`
    onChange(next)
    requestAnimationFrame(() => { input?.focus(); input?.setSelectionRange(previous.length, previous.length) })
  }

  return <div className="keyboard-entry">
    <label className="field" htmlFor={inputId}>
      <span>{label}</span>
      <textarea ref={inputRef} id={inputId} value={value} onChange={event => onChange(event.target.value)}
        maxLength={maxLength} rows={rows} aria-describedby={helpId} />
    </label>
    <p id={helpId} className="muted keyboard-help">Puedes escribir con tu teclado o usar el teclado en pantalla.</p>
    {suggestions.length > 0 && <div className="keyboard-suggestions" aria-label="Frases sugeridas">
      <span className="keyboard-label">Frases sugeridas</span>
      {suggestions.map(suggestion => <Button key={suggestion} className="keyboard-suggestion" onClick={() => insertText(suggestion)}>
        {suggestion}
      </Button>)}
    </div>}
    <div className="on-screen-keyboard" role="group" aria-label="Teclado en pantalla">
      {keyboardRows.map(row => <div className="keyboard-row" key={row.join('')}>
        {row.map(key => <Button key={key} className="keyboard-key" aria-label={`Escribir ${key}`} onClick={() => insertText(key)}>{key.toUpperCase()}</Button>)}
      </div>)}
      <div className="keyboard-row keyboard-controls">
        <Button className="keyboard-key keyboard-key-wide" aria-label="Escribir un espacio" onClick={() => insertText(' ')}>Espacio</Button>
        <Button className="keyboard-key" aria-label="Borrar último carácter" onClick={removeLast}>Borrar</Button>
        <Button className="keyboard-key" aria-label="Limpiar texto" onClick={() => { onChange(''); requestAnimationFrame(() => inputRef.current?.focus()) }}>Limpiar</Button>
      </div>
    </div>
  </div>
}

export function PageTitle({ title, description, symbol }: { title: string; description: string; symbol?: ReactNode }) {
  return <header className="page-title">
    {symbol && <span className="icon-tile large">{symbol}</span>}
    <div><h1 id="page-title" tabIndex={-1}>{title}</h1><p data-summary>{description}</p></div>
  </header>
}

export function Stepper({ labels, step }: { labels: string[]; step: number }) {
  return <ol className="stepper" aria-label="Progreso">
    {labels.map((label, index) => <li className={index <= step ? 'reached' : ''} key={label} aria-current={step === index ? 'step' : undefined}>
      <span className="step-index" aria-hidden="true">{index < step ? <Check size={17} /> : index + 1}</span><span>{label}</span>
    </li>)}
  </ol>
}

export const AssistDialogContext = createContext<{
  resumeScan: (() => void) | null
  pause: (() => void) | null
  stopReading: (() => void) | null
}>({ resumeScan: null, pause: null, stopReading: null })

export function Dialog({ title, children, onDismiss }: { title: string; children: ReactNode; onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const { resumeScan, pause, stopReading } = useContext(AssistDialogContext)
  useEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    dialog?.showModal()
    dialog?.querySelector<HTMLElement>('h2')?.focus()
    return () => {
      dialog?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])
  return <dialog ref={ref} aria-labelledby={id} onCancel={event => { event.preventDefault(); onDismiss() }}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const focusable = Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled)') ?? [])
      const first = focusable[0]
      const last = focusable.at(-1)
      if (event.shiftKey && (document.activeElement === first || document.activeElement?.id === id)) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }}>
    <h2 id={id} tabIndex={-1}>{title}</h2>
    {children}
    {(resumeScan || pause || stopReading) && <div className="actions">
      {resumeScan && <Button id="resume-dialog-scan" onClick={resumeScan}>Reanudar barrido en el diálogo</Button>}
      {pause && <Button onClick={pause} data-voice="Pausar ayudas">Pausar ayudas</Button>}
      {stopReading && <Button onClick={stopReading}>Detener lectura</Button>}
    </div>}
  </dialog>
}

export function DeviceStatus({ assist, includeScan = true }: { assist: Assist; includeScan?: boolean }) {
  const status = [
    { icon: Video, name: 'Cámara', value: assist.cameraSupported ? assist.camera : 'Sin soporte en este contexto' },
    { icon: Mic, name: 'Micrófono', value: assist.voiceSupported ? assist.voice : 'No compatible' },
    ...(includeScan ? [{ icon: ScanLine, name: 'Barrido', value: assist.scan ? 'En ejecución' : 'Inactivo' }] : []),
  ]
  return <ul className="devices" aria-label="Estado de las ayudas de interacción">
    {status.map(entry => <li key={entry.name}><entry.icon aria-hidden="true" size={22} />
      <div><strong>{entry.name}</strong><span role="status">{entry.value}</span></div>
    </li>)}
  </ul>
}

export function VoicePanel({ commands, assist }: { commands: string[]; assist: Assist }) {
  return <aside className="voice-panel" aria-labelledby="voice-panel-heading">
    <h2 id="voice-panel-heading"><Mic size={21} aria-hidden="true" /> Comandos de voz</h2>
    <ul>{commands.map(command => <li key={command}>«{command}»</li>)}</ul>
    <Link to="/ayuda">Consultar guía de voz</Link>
    {assist.phrase && <p className="muted">Último comando: {assist.phrase}</p>}
  </aside>
}
