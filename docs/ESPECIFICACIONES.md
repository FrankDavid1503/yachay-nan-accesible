# Especificación funcional y técnica — versión 1.0

## 1. Contexto y alcance
UNCP Accesible permite a un estudiante con cuadriplejia o movilidad severamente limitada realizar operaciones académicas mediante alternativas de entrada. La capacidad de voz y movimiento varía por persona. No asumir que puede hablar, mover la cabeza o accionar un pulsador. No es una herramienta médica ni un sistema oficial. El móvil Voz Propia es un proyecto separado; no requiere integración. Datos, horarios y trámites de demostración exclusivamente.

P0 = necesario para la entrega; P1 = mejora posterior. Todos los modos de entrada descritos son P0, sujetos a disponibilidad real del dispositivo; si falta soporte, mostrar estado y mantener rutas alternativas. No sustituir detección real por simulación; un simulador de pruebas separado y etiquetado es admisible.

## 2. Actores y rutas
| Ruta | Función | Prioridad |
|---|---|---|
| /configuracion | Elegir modos, calibrar, probar, guardar o continuar sin permisos | P0 |
| /acceso | Entrar a cuenta ficticia con un botón; sin contraseña obligatoria | P0 |
| /inicio | Servicios y estado de ayudas | P0 |
| /matricula | Selección, revisión y confirmación | P0 |
| /tramites | Tipo de solicitud, revisión, registro | P0 |
| /solicitudes | Listado, detalle y estado | P0 |
| /horario | Horario derivado de matrícula | P0 |
| /accesibilidad | Ajustes disponibles también antes del ingreso | P0 |
| /ayuda | Comandos, controles, permisos, alternativas | P0 |
| /constancia | Comprobante imprimible accesible, marcado DEMO | P1 |

La primera visita abre configuración. No exigir configuración para entrar; siempre ofrecer «Continuar con teclado o dispositivo de apoyo» y «Entrar en modo demostración». Guardar preferencias localmente; acceso demo puede restaurarse al recargar. Si ruta privada sin sesión demo, redirigir a acceso preservando destino permitido. Atrás/adelante del navegador funciona; una ruta desconocida muestra página con enlace de inicio. Cerrar sesión detiene cámara, voz y barrido, no borra matrícula salvo acción de reinicio confirmada.

## 3. Requisitos funcionales y reglas
**RF01 Configuración:** seleccionar un modo principal (teclado/dispositivo externo, voz, cabeza con permanencia o gesto, barrido con pulsador), configurar opciones compatibles; teclado siempre disponible. Ajustes de contraste, tamaño y lectura son independientes. Guardar sin obligar permisos. Calibrar y probar antes de activar sensores. Botón Pausar accesible persistente.

**RF02 Acceso:** tarjeta de estudiante ficticio (no pedir DNI, contraseña, CAPTCHA ni escritura). Botón «Entrar en modo demostración». Identificar la sesión como DEMO en interfaz. No presentar autenticación de seguridad real.

**RF03 Inicio:** navegación a matrícula, trámites, solicitudes, horario, accesibilidad, ayuda. Mostrar estado real de voz/cámara/barrido; no usar verde como única señal. Cada tarjeta es un enlace único, sin controles anidados.

**RF04 Matrícula:** paso 1 lista de cursos con checkbox y número de voz estable, código, créditos, horario y estado. No seleccionar automáticamente. Permitir marcar/desmarcar; total calculado. Validar mínimo 1, máximo 22 créditos (regla ficticia), sin choques por día e intervalo [inicio, fin), sin cursos duplicados. Mostrar error específico junto al control y resumen; conservar selección. Paso 2 revisar y volver a editar. Paso 3 confirmar explícitamente mediante botón/acción de voz específica; diálogo accesible opcional para última confirmación, cancelar por Escape. Guardar una sola vez (bloquear doble activación) con ID y fecha ISO. Mostrar resumen, confirmación visual y lectura opcional. Matrícula confirmada no se duplica; permitir consultar y reiniciar demo con confirmación. No emitir documentos oficiales.

**RF05 Trámites:** elegir constancia de matrícula, constancia de estudios o récord académico; motivo opcional mediante texto o selección predefinida, no exigir escribir. Revisar tipo y motivo, confirmar, generar folio DEMO-0001 incremental y estado «Registrado (simulación)». No simular aprobación institucional, pago ni envío real. Mostrar resultado y enlace a solicitudes.

**RF06 Solicitudes:** lista ordenada por fecha descendente, filtro por tipo o estado, detalle con folio, fecha, tipo, motivo y estado. Estado vacío con enlace a trámites. No inventar cambios de estado automáticos. 

**RF07 Horario:** lista por día de cursos confirmados con hora inicio/fin, no depender de cuadrícula visual; estado vacío antes de matrícula. Si se ofrece cuadrícula, también lista equivalente. 

**RF08 Ajustes:** modificar preferencias en cualquier ruta, probar mecanismos, pausar/reanudar, restablecer ajustes con confirmación, conservar datos académicos al restablecer solo preferencias. Mostrar acciones compatibles y permisos actuales.

**RF09 Ayuda:** lista de comandos contextuales, instrucciones de teclado y pulsador, calibración, permisos denegados y alternativas sin sensores. No incluir contactos institucionales inventados.

**RF10 Reinicio:** botón en ajustes, confirmar borrado de datos demo, restaurar catálogo y preferencias seguras, cerrar sensores y regresar a configuración.

## 4. Arquitectura
React + Vite + TypeScript, React Router, CSS modular o Tailwind con tokens; usar versión compatible documentada y lockfile. MediaPipe Tasks Vision (Face Landmarker) para inferencia facial local; Web Speech API para voz cuando exista, SpeechSynthesis para lectura, getUserMedia para cámara. No solicitar audio con getUserMedia adicional si el reconocimiento no lo necesita. Sin backend obligatorio ni llaves secretas. Node LTS compatible con Vite elegido; registrar versión exacta.

Estructura sugerida:
```
src/
  app/                 router, providers, layout
  pages/               una pantalla por ruta
  components/          Button, Dialog, Field, Status, Stepper
  features/enrollment/ reglas, estado y vistas
  features/requests/   reglas, estado y vistas
  accessibility/       registry, input coordinator, keyboard, scan,
                       speech, face, dwell, preferences, calibration
  data/                demo seed, schemas, storage adapter
  styles/              tokens, themes, responsive
  tests/               unitarios e integración
 e2e/                  Playwright
```
Coordinador único de acciones: NAVIGATE, NEXT, BACK, SELECT(targetId), CONFIRM(contextId), CANCEL, PAUSE. Resolver contra registro de controles visibles y habilitados, no ejecutar cadenas arbitrarias ni clicar por coordenadas sin comprobar objetivo. Interfaz común de adaptadores start/stop/status; cancelar listeners y temporizadores al desmontar. Separar lógica académica de presentación. En cambios de ruta cancelar permanencia, actualizar lista de comandos y anunciar encabezado. 

## 5. Modelo y persistencia
Catálogo inmutable en datos/demo.json. Preferencias con versionado, validar tipos y rangos al leer. Claves localStorage `uncp-demo:v1:preferences`, `uncp-demo:v1:enrollment`, `uncp-demo:v1:requests`; sesión demo en sessionStorage. Enrollment: id, courseIds[], confirmedAt, status=confirmed. Request: id, typeId, reason, createdAt, status=registered. Preferencias: primaryMode, scanIntervalMs, switchKey, dwellMs, sensitivity, gestureType, textScale, highContrast, readAloud. Guardar preferencias, no biometría/calibración facial cruda. Si almacenamiento falla, mantener estado en memoria y advertir que no persistirá. JSON corrupto: recuperar valores seguros, avisar; nunca borrar silenciosamente otros datos. No utilizar innerHTML con entradas del usuario. Limitar motivo a 300 caracteres.

## 6. Requisitos no funcionales
- Responsive desde 320 CSS px, zoom 200 %, navegación sin scroll horizontal global; targets preferidos de 48×48 CSS px; no animaciones imprescindibles.
- Sin audio/cámara automáticos, sin rastreadores, sin datos personales reales. Informar que reconocimiento de voz del navegador puede usar procesamiento externo según proveedor; ofrecer alternativa local sin micrófono.
- HTTPS en despliegue, localhost para pruebas. No depender de claves o servicios pagos. Empaquetar o documentar procedencia/licencia de modelos y assets; no usar escudo oficial generado como auténtico, emplear marca textual del prototipo o recurso autorizado.
- Carga diferida del modelo facial; el portal funciona mientras carga o falla. Reducir frecuencia de inferencia según capacidad, detener al ocultar pestaña o salir. No bloquear interfaz durante carga. Mostrar errores accionables.
- Compatibilidad objetivo: Chrome/Edge escritorio para demo, Firefox/Safari como evaluación de alternativas; comprobar navegador/dispositivo reales, no afirmar compatibilidad universal.

## 7. Entrega y fases
1. Shell, configuración, datos, rutas, matrícula y trámites por teclado.
2. Barrido, preferencias, síntesis y voz con detección de soporte.
3. Cámara, calibración, cabeza, gesto y permanencia; privacidad y pruebas de permisos.
4. Integración, responsive, pruebas WCAG, manual, despliegue y evidencia.
Scripts esperados: npm ci, npm run dev, npm run lint, npm run typecheck, npm test, npm run test:e2e, npm run build, npm run preview. Configurar Vercel con build `npm run build`, salida `dist` y rewrite SPA (sin interceptar assets existentes). No incluir node_modules ni secretos. Documentar pasos y resultados reales en README del aplicativo.
