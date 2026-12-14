import { useEffect, useRef, useState } from 'react'
import { AlertCircle, BookOpen, CalendarDays, Check, CircleCheck, FileText, GraduationCap, ListChecks, Printer } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Assist } from './assist'
import { courses, days, enrollmentErrors, formattedDate, numerals, overlaps, requestTypes, rules, selectedCourses, student, totalCredits, typeName, type Course, type Enrollment, type RequestRecord } from './data'
import { ActionLink, Button, Dialog, KeyboardTextArea, PageTitle, Stepper, VoicePanel } from './ui'

function CourseList({ list }: { list: Course[] }) {
  return <ul className="data-list">{list.map(course =>
    <li key={course.id}><BookOpen size={21} aria-hidden="true" /><div><strong>{course.name}</strong>
      <span className="muted">{course.code} · {course.credits} créditos · {course.day}, {course.start}–{course.end}</span>
    </div></li>)}</ul>
}

const enrollmentSteps = ['Seleccionar asignaturas', 'Revisar matrícula', 'Confirmar matrícula']

export function EnrollmentPage({ enrollment, onConfirm, assist }: {
  enrollment: Enrollment | null; onConfirm: (ids: string[]) => Promise<boolean>; assist: Assist
}) {
  const [ids, setIds] = useState<string[]>([])
  const [step, setStep] = useState(0)
  const [dialog, setDialog] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const sent = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const errors = attempted ? enrollmentErrors(ids) : []
  const selected = selectedCourses(enrollment?.courseIds ?? ids)
  const total = totalCredits(selected)
  useEffect(() => { if (step > 0 || attempted) heading.current?.focus() }, [step, attempted])
  useEffect(() => { if (enrollment) heading.current?.focus() }, [enrollment])

  const update = (id: string) => setIds(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  const advance = () => {
    setAttempted(true)
    if (enrollmentErrors(ids).length === 0) setStep(1)
    else window.requestAnimationFrame(() => document.querySelector<HTMLElement>('#enrollment-errors')?.focus())
  }
  async function confirm() {
    if (sent.current) return
    sent.current = true
    setSaving(true)
    try {
      if (await onConfirm(ids)) setDialog(false)
      else setSaveError(true)
    } catch { setSaveError(true) }
    finally { setSaving(false); sent.current = false }
  }

  return <>
    <PageTitle title="Matrícula" description={student.term} symbol={<GraduationCap size={28} aria-hidden="true" />} />
    <Stepper labels={enrollmentSteps} step={enrollment || dialog ? 2 : step} />
    {enrollment ? <div className="enrollment-result">
      <section className="result" aria-labelledby="enrollment-result-title">
        <CircleCheck aria-hidden="true" size={34} /><div><h2 id="enrollment-result-title" ref={heading} tabIndex={-1}>Matrícula demo confirmada</h2>
          <p>{enrollment.id} · {formattedDate(enrollment.confirmedAt)} · {total} créditos</p></div>
      </section>
      <CourseList list={selected} />
      <div className="actions"><ActionLink kind="primary" to="/horario">Ver mi horario</ActionLink><ActionLink to="/constancia">Ver constancia demo</ActionLink>
        <ActionLink to="/inicio">Volver al inicio</ActionLink></div>
    </div> : <div className="with-aside">
      <section className="panel flow-panel">
        {step === 0 ? <>
          <h2 ref={heading} tabIndex={-1}>Selecciona tus asignaturas</h2>
          <p>Marca al menos una asignatura. Puedes matricular hasta {rules.maxCredits} créditos.</p>
          {errors.length > 0 && <div id="enrollment-errors" className="error" role="alert" tabIndex={-1}><strong>Revisa tu selección</strong>
            <ul>{errors.map(message => <li key={message}>{message}</li>)}</ul>
          </div>}
          <fieldset aria-describedby={errors.length ? 'enrollment-errors' : undefined}>
            <legend>Asignaturas disponibles</legend>
            <div className="choice-list">
              {courses.map(course => {
                const checked = ids.includes(course.id)
                const word = numerals[course.voiceNumber - 1]
                const conflict = attempted && checked ? selected.find(other => overlaps(course, other)) : undefined
                return <label key={course.id} className={`choice ${checked ? 'is-selected' : ''}`}>
                  <input type="checkbox" checked={checked} onChange={() => update(course.id)} aria-labelledby={`name-${course.id}`}
                    aria-invalid={conflict ? true : undefined}
                    aria-describedby={`info-${course.id} voice-${course.id}${conflict ? ` conflict-${course.id}` : ''}`}
                    data-voice={`${checked ? 'Quitar' : 'Seleccionar'} curso ${word}|${checked ? 'Quitar' : 'Seleccionar'} curso ${course.voiceNumber}`} />
                  <span><strong id={`name-${course.id}`}>{course.name}</strong>
                    <span id={`info-${course.id}`} className="muted">{course.code} · {course.credits} créditos · {course.day}, {course.start}–{course.end}</span>
                    <span className="visually-hidden" id={`voice-${course.id}`}>Número de voz {course.voiceNumber}.</span>
                    {conflict && <span id={`conflict-${course.id}`} className="choice-error">Se cruza con {conflict.name}.</span>}
                  </span>
                  <span className="course-index" aria-hidden="true">{course.voiceNumber}</span>
                </label>
              })}
            </div>
          </fieldset>
          <div className="total" role="status"><span>Total de créditos</span><strong>{total} de {rules.maxCredits}</strong></div>
          <div className="actions"><ActionLink to="/inicio" data-voice="Volver">Volver</ActionLink><Button kind="primary" onClick={advance} data-voice="Siguiente|Revisar matrícula">Revisar matrícula</Button></div>
        </> : <>
          <h2 ref={heading} tabIndex={-1}>Revisa tu matrícula</h2>
          <p>Comprueba las asignaturas antes de confirmar tu matrícula demo.</p>
          <CourseList list={selected} />
          <div className="total"><span>Total de créditos</span><strong>{total}</strong></div>
          <div className="actions"><Button onClick={() => setStep(0)} data-voice="Volver">Volver a la selección</Button>
            <Button kind="primary" onClick={() => { setSaveError(false); setDialog(true) }} data-voice="Abrir confirmación|Revisar matrícula">Abrir confirmación</Button></div>
        </>}
      </section>
      <VoicePanel assist={assist} commands={step === 0 ? ['Seleccionar curso uno', 'Quitar curso uno', 'Siguiente', 'Volver'] : ['Abrir confirmación', 'Volver']} />
    </div>}
    {dialog && !enrollment && <Dialog title="Confirmar matrícula" onDismiss={() => { if (!saving) setDialog(false) }}>
      <p data-summary>Vas a registrar {selected.length} {selected.length === 1 ? 'asignatura' : 'asignaturas'} por un total de {total} créditos en el periodo demo.</p>
      {saveError && <p role="alert" className="error">No se pudo registrar la matrícula. Revisa la selección y vuelve a intentar.</p>}
      <div className="actions"><Button disabled={saving} onClick={() => setDialog(false)} data-voice="Cancelar">Cancelar</Button>
        <Button kind="primary" disabled={saving} onClick={confirm} data-voice="Confirmar matrícula"><Check size={20} aria-hidden="true" />{saving ? 'Registrando…' : 'Confirmar matrícula'}</Button></div>
    </Dialog>}
  </>
}

const motives = ['Uso personal', 'Beca o postulación', 'Archivo académico']

export function RequestsForm({ onConfirm, assist }: { onConfirm: (type: string, reason: string) => Promise<RequestRecord>; assist: Assist }) {
  const [type, setType] = useState('')
  const [reasonChoice, setReasonChoice] = useState('')
  const [typedReason, setTypedReason] = useState('')
  const [step, setStep] = useState(0)
  const [invalid, setInvalid] = useState(false)
  const [dialog, setDialog] = useState(false)
  const [record, setRecord] = useState<RequestRecord | null>(null)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState(false)
  const sent = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const reason = reasonChoice === 'custom' ? typedReason.trim() : reasonChoice
  useEffect(() => { if (step || invalid || record) heading.current?.focus() }, [step, invalid, record])

  async function confirm() {
    if (sent.current || !type) return
    sent.current = true
    setSaving(true)
    try { setRecord(await onConfirm(type, reason)); setDialog(false) }
    catch { setFailure(true) }
    finally { setSaving(false); sent.current = false }
  }

  return <>
    <PageTitle title="Trámites" description="Registra una solicitud de demostración y consulta su folio." symbol={<FileText size={28} aria-hidden="true" />} />
    <Stepper labels={['Elegir trámite', 'Revisar solicitud', 'Confirmar solicitud']} step={dialog || record ? 2 : step} />
    {record ? <>
      <section className="result"><CircleCheck size={34} aria-hidden="true" /><div><h2 tabIndex={-1} ref={heading}>Solicitud demo registrada</h2>
        <p>{record.id} · {typeName(record.typeId)} · Registrado (simulación)</p></div></section>
      <div className="actions"><ActionLink kind="primary" to="/solicitudes">Ver mis solicitudes</ActionLink>
        <Button onClick={() => { setRecord(null); setType(''); setReasonChoice(''); setTypedReason(''); setStep(0); requestAnimationFrame(() => heading.current?.focus()) }}>Registrar otra solicitud</Button></div>
    </> : <div className="with-aside">
      <section className="panel flow-panel">
        {step === 0 ? <>
          <h2 tabIndex={-1} ref={heading}>Elige un trámite</h2>
          {invalid && <p id="request-error" role="alert" className="error">Elige el tipo de trámite para continuar.</p>}
          <fieldset aria-describedby={invalid ? 'request-error' : undefined}>
            <legend>Tipo de trámite</legend>
            <div className="choice-list">{requestTypes.map(item => <label className={`choice ${type === item.id ? 'is-selected' : ''}`} key={item.id}>
              <input type="radio" name="request-type" checked={type === item.id} onChange={() => { setType(item.id); setInvalid(false) }} data-voice={`Elegir ${item.name}`} />
              <strong>{item.name}</strong>
            </label>)}</div>
          </fieldset>
          <fieldset className="reason-box"><legend>Motivo (opcional)</legend>
            <div className="radio-row">{['', ...motives, 'custom'].map(item => <label key={item}>
              <input type="radio" name="reason" checked={reasonChoice === item} onChange={() => setReasonChoice(item)}
                data-voice={item === 'custom' ? undefined : item ? `Motivo ${item}` : 'Sin motivo'} />{item === 'custom' ? 'Escribir motivo' : item || 'Sin motivo'}
            </label>)}</div>
            {reasonChoice === 'custom' && <KeyboardTextArea label={`Describe el motivo (hasta ${rules.maxReasonLength} caracteres)`}
              value={typedReason} onChange={setTypedReason} maxLength={rules.maxReasonLength} suggestions={['Solicito información', 'Para uso personal', 'Para mi postulación', 'Necesito este documento']} />}
          </fieldset>
          <div className="actions"><ActionLink to="/inicio" data-voice="Volver">Volver</ActionLink>
            <Button kind="primary" data-voice="Siguiente" onClick={() => { if (type) setStep(1); else setInvalid(true) }}>Revisar solicitud</Button></div>
        </> : <>
          <h2 tabIndex={-1} ref={heading}>Revisa tu solicitud</h2>
          <dl className="details"><dt>Tipo</dt><dd>{typeName(type)}</dd><dt>Motivo</dt><dd>{reason || 'Sin motivo'}</dd></dl>
          <div className="actions"><Button onClick={() => setStep(0)} data-voice="Volver">Volver a editar</Button>
            <Button kind="primary" onClick={() => { setFailure(false); setDialog(true) }} data-voice="Abrir confirmación|Siguiente">Abrir confirmación</Button></div>
        </>}
      </section>
      <VoicePanel assist={assist} commands={step === 0 ? ['Elegir constancia de matrícula', 'Elegir constancia de estudios', 'Elegir récord académico', 'Siguiente'] : ['Abrir confirmación', 'Volver']} />
    </div>}
    {dialog && <Dialog title="Confirmar solicitud" onDismiss={() => { if (!saving) setDialog(false) }}>
      <p data-summary>Se registrará «{typeName(type)}» con estado «Registrado (simulación)».</p>
      {failure && <p role="alert" className="error">No se pudo registrar la solicitud. Puedes volver a intentarlo.</p>}
      <div className="actions"><Button disabled={saving} data-voice="Cancelar" onClick={() => setDialog(false)}>Cancelar</Button>
        <Button disabled={saving} kind="primary" data-voice="Confirmar solicitud" onClick={confirm}>{saving ? 'Registrando…' : 'Confirmar solicitud'}</Button></div>
    </Dialog>}
  </>
}

export function RequestsPage({ requests }: { requests: RequestRecord[] }) {
  const [typeId, setTypeId] = useState('')
  const [status, setStatus] = useState('')
  const [detail, setDetail] = useState<RequestRecord | null>(null)
  const results = requests.filter(item => (!typeId || item.typeId === typeId) && (!status || item.status === status))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || Number(b.id.slice(5)) - Number(a.id.slice(5)))
  return <>
    <PageTitle title="Mis solicitudes" description="Consulta el estado y detalle de tus trámites demo." symbol={<ListChecks size={28} aria-hidden="true" />} />
    {requests.length === 0 ? <Empty icon={<ListChecks aria-hidden="true" />} title="Aún no tienes solicitudes" description="Registra un trámite de demostración para obtener un folio."><ActionLink to="/tramites" kind="primary">Ir a trámites</ActionLink></Empty> : <>
      <fieldset className="panel filters"><legend>Filtrar solicitudes</legend>
        <div className="field"><label htmlFor="request-filter-type">Tipo</label>
          <select id="request-filter-type" value={typeId} onChange={event => setTypeId(event.target.value)}>
            <option value="">Todos los tipos</option>{requestTypes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
        <div className="field"><label htmlFor="request-filter-status">Estado</label>
          <select id="request-filter-status" value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">Todos los estados</option><option value="registered">Registrado (simulación)</option></select></div>
        <Button onClick={() => { setTypeId(''); setStatus('') }}>Limpiar filtros</Button>
      </fieldset>
      <p role="status">{results.length} {results.length === 1 ? 'solicitud encontrada' : 'solicitudes encontradas'}</p>
      {results.length === 0 && <p>No hay solicitudes con esos filtros.</p>}
      <ul className="request-list">{results.map(item => <li className="panel request-row" key={item.id}>
        <div><strong>{item.id} · {typeName(item.typeId)}</strong><p className="muted">{formattedDate(item.createdAt)}</p><span className="success-text"><Check size={16} aria-hidden="true" /> Registrado (simulación)</span></div>
        <Button onClick={() => setDetail(item)} aria-label={`Ver detalle de ${item.id}`}>Ver detalle</Button>
      </li>)}</ul>
    </>}
    {detail && <Dialog title={`Solicitud ${detail.id}`} onDismiss={() => setDetail(null)}>
      <dl className="details"><dt>Tipo</dt><dd>{typeName(detail.typeId)}</dd><dt>Fecha</dt><dd>{formattedDate(detail.createdAt)}</dd>
        <dt>Motivo</dt><dd>{detail.reason || 'Sin motivo'}</dd><dt>Estado</dt><dd>Registrado (simulación)</dd></dl>
      <Button onClick={() => setDetail(null)} data-voice="Cancelar|Cerrar detalle">Cerrar detalle</Button>
    </Dialog>}
  </>
}

function Empty({ icon, title, description, children }: { icon: React.ReactNode; title: string; description: string; children: React.ReactNode }) {
  return <section className="panel empty"><span className="icon-tile large">{icon}</span><h2>{title}</h2><p>{description}</p>{children}</section>
}

export function Schedule({ enrollment }: { enrollment: Enrollment | null }) {
  const list = selectedCourses(enrollment?.courseIds ?? [])
  return <>
    <PageTitle title="Mi horario" description="Consulta el horario de las asignaturas que matriculaste en la demo." symbol={<CalendarDays size={28} aria-hidden="true" />} />
    {!enrollment ? <Empty icon={<CalendarDays aria-hidden="true" />} title="Todavía no tienes horario" description="Confirma tu matrícula demo para ver las asignaturas organizadas por día."><ActionLink to="/matricula" kind="primary">Ir a matrícula</ActionLink></Empty>
      : <div className="schedule">{days.map(day => {
        const group = list.filter(course => course.day === day).sort((a, b) => a.start.localeCompare(b.start))
        return group.length ? <section className="panel" key={day}><h2>{day}</h2><ul className="data-list">
          {group.map(course => <li key={course.id}><p><strong>{course.start}–{course.end}</strong><span>{course.name} · {course.code}</span></p></li>)}
        </ul></section> : null
      })}</div>}
  </>
}

export function Certificate({ enrollment }: { enrollment: Enrollment | null }) {
  return <>
    <PageTitle title="Constancia de matrícula DEMO" description="Comprobante de demostración académica, sin validez oficial." symbol={<FileText size={28} aria-hidden="true" />} />
    {enrollment ? <section className="panel certificate"><h2>{student.name}</h2><p>{student.program} · {student.term}</p>
      <p>{enrollment.id} · {formattedDate(enrollment.confirmedAt)}</p><CourseList list={selectedCourses(enrollment.courseIds)} />
      <Button className="no-print" kind="primary" onClick={() => window.print()}><Printer size={20} aria-hidden="true" /> Imprimir constancia demo</Button>
    </section> : <div className="notice"><AlertCircle aria-hidden="true" /><p>Confirma una <Link to="/matricula">matrícula demo</Link> para generar la constancia.</p></div>}
  </>
}
