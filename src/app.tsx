import { useCallback, useEffect, useRef, useState } from 'react'
import { Accessibility, AlertCircle, ArrowDown, ArrowUp, CircleHelp, Contrast, GraduationCap, Keyboard, LogOut, Menu, Mic, Pause, Play, ScanLine, UserRound, Volume2 } from 'lucide-react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAssist, type Assist } from './assist'
import { Certificate, EnrollmentPage, RequestsForm, RequestsPage, Schedule } from './academic'
import { current, defaultPreferences, enrollmentErrors, enrollmentFrom, load, makeRequest, preferencesFrom, prefix, requestsFrom, save, student, withAcademicLock, type Enrollment, type Preferences } from './data'
import { modeOptions, Settings } from './settings'
import { ActionLink, AssistDialogContext, Button, destinations, DeviceStatus, Dialog, PageTitle, Stepper } from './ui'

const privatePaths = ['/inicio', '/matricula', '/tramites', '/solicitudes', '/horario', '/constancia']
const validSession = (data: unknown) => {
  if (typeof data !== 'boolean') throw new Error('Sesión inválida')
  return data
}

function Home({ assist, preferences }: { assist: Assist; preferences: Preferences }) {
  const mode = modeOptions.find(option => option.id === preferences.primaryMode)
  return <>
    <section className="welcome">
      <div className="welcome-copy"><p className="session-label"><UserRound size={17} aria-hidden="true" /> Sesión de demostración</p>
        <PageTitle title="Bienvenido, estudiante" description="Gestiona tu matrícula, trámites y horario del periodo demo en un solo lugar." /></div>
      <div className="welcome-art" aria-hidden="true"><GraduationCap size={90} strokeWidth={1.2} /></div>
    </section>
    <section className="services" aria-labelledby="service-title">
      <h2 id="service-title">Servicios principales</h2>
      <div className="service-grid">{destinations.slice(1, 5).map(({ name, icon: Icon, path, description }) => <Link className="service-card" to={path} key={path}>
        <span className="icon-tile large"><Icon size={27} aria-hidden="true" /></span>
        <span><strong>{name}</strong><span className="muted">{description}</span></span>
      </Link>)}</div>
    </section>
    <section className="panel dashboard-access" aria-labelledby="home-access">
      <div className="access-heading"><span className="icon-tile"><Accessibility size={25} aria-hidden="true" /></span><div>
        <h2 id="home-access">Herramientas de accesibilidad</h2>
        <p>Modo configurado: <strong>{mode?.name}</strong></p></div>
        <ActionLink to="/accesibilidad">Personalizar</ActionLink>
      </div>
      <DeviceStatus assist={assist} />
      <ul className="preference-summary"><li><Contrast size={18} aria-hidden="true" /> Alto contraste: {preferences.highContrast ? 'Sí' : 'No'}</li>
        <li>Tamaño de texto: {preferences.textScale} %</li><li><Volume2 size={18} aria-hidden="true" /> Lectura: {preferences.readAloud ? 'Activada' : 'Desactivada'}</li></ul>
    </section>
  </>
}

function Access({ enter }: { enter: () => void }) {
  return <div className="access-page">
    <Stepper labels={['Configuración', 'Acceso', 'Panel']} step={1} />
    <section className="panel access-card">
      <PageTitle title="Acceso de demostración" description="Explora los servicios académicos con una cuenta ficticia." symbol={<UserRound size={25} aria-hidden="true" />} />
      <div className="profile"><strong>{student.name}</strong><span>{student.id} · {student.program}</span><span>{student.term}</span></div>
      <Button kind="primary" onClick={enter} data-voice="Entrar en modo demostración">Entrar en modo demostración</Button>
      <div className="actions"><ActionLink to="/accesibilidad">Ajustes de accesibilidad</ActionLink><ActionLink to="/ayuda">Consultar ayuda</ActionLink></div>
    </section>
  </div>
}

function Help({ assist }: { assist: Assist }) {
  return <>
    <PageTitle title="Ayuda de interacción" description="Aprende a navegar, pausar o cambiar las ayudas de interacción de la demostración." symbol={<CircleHelp size={28} aria-hidden="true" />} />
    <div className="help-grid">
      <section className="panel"><h2><Keyboard size={23} aria-hidden="true" /> Teclado y pulsador</h2>
        <ul><li>Tab y Mayús + Tab cambian el foco. Enter activa enlaces y botones, y Espacio activa botones y casillas.</li>
          <li>Usa las flechas de tu teclado dentro de opciones y listas nativas.</li>
          <li>Configura Espacio o Enter en el modo Pulsador. Cuando el barrido enmarque una opción, pulsa una vez para elegir y pausar.</li>
          <li>Escape cierra el diálogo abierto o pausa las ayudas. Los controles «Anterior en barrido» y «Siguiente en barrido» permiten recorrer manualmente.</li></ul>
      </section>
      <section className="panel"><h2><Mic size={23} aria-hidden="true" /> Comandos por voz</h2>
        <p>Activa el micrófono en ajustes. El reconocimiento depende del navegador y su proveedor puede procesar la voz fuera de tu equipo.</p>
        <ul><li>En la sesión demo: {destinations.map(entry => `«${entry.command}»`).join(', ')}.</li>
          <li>En selección de matrícula: «seleccionar curso uno» a «seleccionar curso cinco», «quitar curso uno» a «quitar curso cinco» y «siguiente».</li>
          <li>En trámites: «elegir constancia de matrícula», «elegir constancia de estudios», «elegir récord académico» y «siguiente».</li>
          <li>En revisión: «abrir confirmación» o «volver». En el diálogo: «confirmar matrícula» o «confirmar solicitud», según el caso, y «cancelar».</li>
          <li>También puedes decir «leer pantalla», «detener lectura» o «pausar voz».</li></ul>
        {assist.phrase && <p>Última frase: {assist.phrase}</p>}
      </section>
      <section className="panel"><h2><ScanLine size={23} aria-hidden="true" /> Cabeza, gestos y permanencia</h2>
        <p>Elige el modo, activa la cámara, registra una postura cómoda y selecciona un objetivo de ensayo. Ajusta la sensibilidad o vuelve a calibrar si el puntero se desplaza demasiado.</p>
        <p>En Permanencia puedes usar un puntero externo sin cámara. El progreso se reinicia al salir del objetivo y la selección se suspende si se pierde el rostro o se detecta más de uno.</p>
        <p>Si el permiso está bloqueado, revisa el icono de permisos junto a la dirección del navegador. Puedes seguir con teclado o pulsador.</p>
      </section>
      <section className="panel"><h2><Pause size={23} aria-hidden="true" /> Pausa y estado</h2>
        <p>«Pausar ayudas» detiene la cámara, la voz, la lectura, el barrido y la permanencia. Cuando regreses a la pestaña, puedes reactivar la ayuda elegida.</p>
        <DeviceStatus assist={assist} /><div className="actions"><ActionLink kind="primary" to="/accesibilidad">Abrir ajustes</ActionLink></div>
      </section>
    </div>
  </>
}

export function App() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [warning, setWarning] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [savePrompt, setSavePrompt] = useState(false)
  const warn = useCallback(() => setWarning(true), [])
  const [prefs, setPrefs] = useState(() => load('preferences', defaultPreferences, preferencesFrom, warn))
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs
  const [enrollment, setEnrollment] = useState(() => load('enrollment', null, enrollmentFrom, warn))
  const [requests, setRequests] = useState(() => load('requests', [], requestsFrom, warn))
  const [session, setSession] = useState(() => load('session', false, validSession, warn))
  const [menuOpen, setMenuOpen] = useState(false)
  const assist = useAssist(prefs, pathname)
  const onboarding = !session && pathname === '/configuracion'
  const restricted = !session && privatePaths.includes(pathname)
  const redirect = new URLSearchParams(search).get('destino')
  const loggedLayout = session && !onboarding
  const nextPath = redirect && privatePaths.includes(redirect) ? redirect : '/inicio'

  useEffect(() => {
    setMenuOpen(false)
    setConfirmation(new URLSearchParams(search).get('guardado') === '1' ? 'Preferencias guardadas en este navegador.' : '')
    const focus = requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.querySelector<HTMLElement>('#page-title')?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(focus)
  }, [pathname, search])

  useEffect(() => {
    const synchronize = (event: StorageEvent) => {
      if (event.key === prefix + 'preferences') {
        const updated = load('preferences', defaultPreferences, preferencesFrom, warn)
        prefsRef.current = updated
        setPrefs(updated)
      }
      if (event.key === prefix + 'enrollment') setEnrollment(load('enrollment', null, enrollmentFrom, warn))
      if (event.key === prefix + 'requests') setRequests(load('requests', [], requestsFrom, warn))
    }
    window.addEventListener('storage', synchronize)
    return () => window.removeEventListener('storage', synchronize)
  }, [warn])

  useEffect(() => {
    document.documentElement.dataset.contrast = prefs.highContrast ? 'high' : 'default'
    document.documentElement.style.fontSize = `${prefs.textScale}%`
  }, [prefs.highContrast, prefs.textScale])

  function change(next: Partial<Preferences>) {
    if (next.primaryMode && next.primaryMode !== prefs.primaryMode) assist.pause(false)
    if (next.voiceAux === false && prefs.primaryMode !== 'voice') assist.stopVoice()
    if (next.voiceLanguage && next.voiceLanguage !== prefs.voiceLanguage) assist.stopVoice()
    if (next.readAloud === false) assist.stopReading()
    const updated = { ...prefsRef.current, ...next }
    prefsRef.current = updated
    setPrefs(updated)
    setConfirmation('')
  }

  function enter() {
    save('session', true, warn)
    setSession(true)
    if (pathname !== '/acceso') navigate(nextPath)
  }
  function logout() {
    assist.pause(false)
    save('session', false, warn)
    setSession(false)
    navigate('/acceso')
  }
  function savePreferences() {
    save('preferences', prefsRef.current, warn)
    setConfirmation('')
    setSavePrompt(true)
  }
  function continueAfterPreferences() {
    setSavePrompt(false)
    if (!session) {
      save('session', true, warn)
      setSession(true)
    }
    navigate('/inicio?guardado=1')
  }
  function stayAfterPreferences() {
    setSavePrompt(false)
    setConfirmation('Preferencias guardadas en este navegador.')
  }
  function continueKeyboard() {
    const keyboard = { ...prefsRef.current, primaryMode: 'keyboard' as const, voiceAux: false }
    prefsRef.current = keyboard
    assist.pause(false)
    setPrefs(keyboard)
    save('preferences', keyboard, warn)
    navigate('/acceso')
  }
  async function reset(all: boolean) {
    assist.pause(false)
    prefsRef.current = defaultPreferences
    setPrefs(defaultPreferences)
    save('preferences', defaultPreferences, warn)
    if (all) {
      await withAcademicLock(() => {
        setEnrollment(null)
        setRequests([])
        save('enrollment', null, warn)
        save('requests', [], warn)
        save('session', false, warn)
        setSession(false)
      })
      navigate('/configuracion')
    } else setConfirmation('Se restauraron las preferencias predeterminadas.')
  }
  const addEnrollment = (ids: string[]) => withAcademicLock(() => {
    const existing = current('enrollment', enrollment, enrollmentFrom, warn)
    if (existing) { setEnrollment(existing); return true }
    if (enrollmentErrors(ids).length) return false
    const record: Enrollment = { id: 'MAT-DEMO-0001', courseIds: ids, confirmedAt: new Date().toISOString(), status: 'confirmed' }
    save('enrollment', record, warn)
    setEnrollment(record)
    if (prefs.readAloud) assist.speak('Matrícula demo confirmada.')
    return true
  })
  const addRequest = (type: string, reason: string) => withAcademicLock(() => {
    const list = current('requests', requests, requestsFrom, warn)
    const record = makeRequest(list, type, reason)
    const updated = [...list, record]
    save('requests', updated, warn)
    setRequests(updated)
    if (prefs.readAloud) assist.speak(`Solicitud demo registrada. Folio ${record.id}.`)
    return record
  })

  const startPrimary = () => {
    if (prefs.primaryMode === 'scan') assist.startScan()
    else if (prefs.primaryMode === 'dwell') assist.startDwell()
    else if (prefs.primaryMode === 'head' || prefs.primaryMode === 'gesture') void assist.startFace()
    else if (prefs.primaryMode === 'voice' || prefs.voiceAux) assist.startVoice()
    else assist.pause()
  }
  const resumeLabel = prefs.primaryMode === 'scan' ? 'Reanudar barrido' : prefs.primaryMode === 'dwell' ? 'Reanudar permanencia' : 'Reanudar ayuda'
  const configurable = prefs.primaryMode !== 'keyboard' || prefs.voiceAux
  const settings = (initial = false) => <Settings key={initial ? 'first' : 'settings'} onboarding={initial} assist={assist} preferences={prefs}
    change={change} onSave={savePreferences} onContinue={continueKeyboard} onEnter={enter} onReset={reset} />

  return <>
    <a className="skip-link" href="#contenido" onClick={event => { event.preventDefault(); document.getElementById('contenido')?.focus() }}>Saltar al contenido</a>
    <header className="topbar">
      <div className="top-inner"><Link className="brand" to={session ? '/inicio' : '/configuracion'}>
        <span className="brand-icon"><Accessibility size={27} aria-hidden="true" /></span>
        <span><strong>UNCP Accesible</strong><small>Yachay Ñan · Accesibilidad universitaria</small></span>
      </Link>
      <div className="top-actions">
        {loggedLayout ? <><span className="demo-chip"><UserRound size={16} aria-hidden="true" /> DEMO</span>
          <Button kind="quiet" onClick={logout}><LogOut size={18} aria-hidden="true" /> Cerrar sesión demo</Button></>
          : <Link to="/ayuda" data-voice="Abrir ayuda"><CircleHelp size={18} aria-hidden="true" /> Ayuda</Link>}
      </div></div>
    </header>
    <AssistDialogContext.Provider value={{
      resumeScan: prefs.primaryMode === 'scan' && !assist.scan ? assist.startScan : null,
      pause: assist.active ? () => assist.pause() : null,
      stopReading: assist.reading ? assist.stopReading : null,
    }}>
    <div className={`site-body ${loggedLayout ? 'with-nav' : 'public-layout'}`}>
      {loggedLayout && <aside className="sidebar"><Button className="mobile-menu" aria-expanded={menuOpen} aria-controls="portal-nav" data-voice="Abrir menú|Cerrar menú" onClick={() => setMenuOpen(value => !value)}>
        <Menu size={20} aria-hidden="true" /> Menú de servicios</Button>
        <nav id="portal-nav" className={menuOpen ? 'expanded' : ''} aria-label="Servicios del portal">
          {destinations.map(({ path, name, icon: Icon, command }) => <NavLink to={path} key={path} data-voice={command}><Icon size={21} aria-hidden="true" /> {name}</NavLink>)}
        </nav>
        <div className="sidebar-note"><Accessibility aria-hidden="true" size={22} /><span>Datos de demostración</span></div>
      </aside>}
      <div className="content">
        <section className="assist-bar" aria-label="Controles de accesibilidad">
          <span className="assist-current"><Keyboard size={19} aria-hidden="true" /> {(assist.calibration > 0 || assist.camera !== 'Apagada') ? 'Control de cabeza activo' : assist.scan ? 'Barrido activo' : assist.dwell ? 'Permanencia activa' : assist.voice === 'Escuchando' ? 'Voz activa' : 'Teclado disponible'}</span>
          <div className="actions">
            {assist.scan && <span className="scan-label">Barrido</span>}
            <Button id="pause-assist" kind="quiet" data-voice="Pausar ayudas" onClick={() => assist.pause()}><Pause size={17} aria-hidden="true" /> Pausar ayudas</Button>
            {assist.reading && <Button kind="quiet" onClick={assist.stopReading}>Detener lectura</Button>}
            {configurable && !assist.active && <Button id="resume-assist" kind="quiet" onClick={startPrimary}><Play size={17} aria-hidden="true" /> {resumeLabel}</Button>}
          </div>
        </section>
        <div className="feedback" aria-live="polite">{assist.guidance && <p>{assist.guidance}</p>}{confirmation && <p>{confirmation}</p>}</div>
        {warning && <div className="notice storage-warning" role="status"><AlertCircle size={22} aria-hidden="true" />
          <p>El almacenamiento local está bloqueado o contiene datos inválidos. Puedes seguir en esta pestaña. Algunos cambios podrían perderse al recargar.</p>
        </div>}
        <main id="contenido" tabIndex={-1} aria-labelledby="page-title">
          {restricted ? <Navigate replace to={`/acceso?destino=${encodeURIComponent(pathname)}`} /> : <Routes>
            <Route path="/" element={<Navigate replace to={session ? '/inicio' : '/configuracion'} />} />
            <Route path="/configuracion" element={session ? settings() : settings(true)} />
            <Route path="/acceso" element={session ? <Navigate replace to={nextPath} /> : <Access enter={enter} />} />
            <Route path="/inicio" element={<Home assist={assist} preferences={prefs} />} />
            <Route path="/matricula" element={<EnrollmentPage enrollment={enrollment} onConfirm={addEnrollment} assist={assist} />} />
            <Route path="/tramites" element={<RequestsForm onConfirm={addRequest} assist={assist} />} />
            <Route path="/solicitudes" element={<RequestsPage requests={requests} />} />
            <Route path="/horario" element={<Schedule enrollment={enrollment} />} />
            <Route path="/constancia" element={<Certificate enrollment={enrollment} />} />
            <Route path="/accesibilidad" element={settings()} />
            <Route path="/ayuda" element={<Help assist={assist} />} />
            <Route path="*" element={<><PageTitle title="Página no encontrada" description="La dirección no corresponde a un servicio de la demo." />
              <ActionLink kind="primary" to={session ? '/inicio' : '/configuracion'}>Ir al inicio</ActionLink></>} />
          </Routes>}
        </main>
        <footer className="footer"><span>UNCP Accesible</span><span>Yachay Ñan · Accesibilidad universitaria</span></footer>
    </div>
    </div>
    </AssistDialogContext.Provider>
    {savePrompt && <Dialog title="Preferencias guardadas" onDismiss={stayAfterPreferences}>
      <p>Ya guardamos tus preferencias en este navegador. ¿Quieres ir al inicio para continuar con la demostración?</p>
      <div className="actions">
        <Button kind="primary" data-voice="Ir al inicio" onClick={continueAfterPreferences}>Ir al inicio</Button>
        <Button data-voice={onboarding ? 'Seguir en configuración' : 'Seguir en ajustes'} onClick={stayAfterPreferences}>{onboarding ? 'Seguir en configuración' : 'Seguir en ajustes'}</Button>
      </div>
    </Dialog>}
    {assist.calibration === 3 && <aside className="scroll-controls" aria-label="Desplazamiento de página">
      <Button kind="quiet" data-voice="Subir pantalla" aria-label="Subir página" onClick={() => window.scrollBy({ top: -Math.round(innerHeight * 0.55), behavior: 'smooth' })}>
        <ArrowUp size={22} aria-hidden="true" /><span>Subir</span>
      </Button>
      <Button kind="quiet" data-voice="Bajar pantalla" aria-label="Bajar página" onClick={() => window.scrollBy({ top: Math.round(innerHeight * 0.55), behavior: 'smooth' })}>
        <ArrowDown size={22} aria-hidden="true" /><span>Bajar</span>
      </Button>
    </aside>}
    {assist.point && <div className="face-pointer" style={{ left: assist.point.x, top: assist.point.y }} aria-hidden="true" />}
    {assist.progress > 0 && !assist.gestureMode && <div className="dwell-meter"><span id="dwell-progress-label">Permanencia</span>
      <progress value={assist.progress} max={1} aria-labelledby="dwell-progress-label" /></div>}
  </>
}
