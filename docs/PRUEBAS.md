# Resultados de pruebas

## Actualización: control facial persistente, desplazamiento con la cabeza y teclado en pantalla · 14/12/2026

Cambios en `src/face.ts`, `src/assist.ts`, `src/settings.tsx`, `src/ui.tsx`, `src/academic.tsx` y `src/style.css`. Se conserva el historial de evaluación original más abajo; no se consideran verificadas las pruebas físicas pendientes.

| Comprobación | Resultado observado |
| --- | --- |
| Dependencias | `npm ci --prefer-offline --no-audit --no-fund`: 211 paquetes instalados con el lockfile existente. La caché no contenía todos los paquetes para una instalación completamente offline. |
| Lint y tipos | `npm run lint` y `npm run typecheck`: sin errores. |
| Unitarias | `npm test`: 13/13 aprobadas (7 de datos, 5 del ciclo de vida de la cámara y 1 del mapeo vertical). |
| Regresión de navegador | Las 10 pruebas de `e2e/prototipo.spec.ts` aprobaron en Chrome, incluido el diálogo de guardado inicial, el guardado desde Ajustes y el teclado en pantalla para motivos. |
| Control facial | Las 3 pruebas nuevas de `e2e/camara.spec.ts` aprobaron: vista previa lateral con estado de reconocimiento, persistencia al entrar a Inicio y Accesibilidad, liberación al cancelar, permiso denegado y alternativa de teclado. |
| Guardado de preferencias | El botón abre una confirmación accesible. «Ir al inicio» activa la sesión demo y lleva a la página de trabajo; «Seguir en ajustes/configuración» conserva la ruta y muestra el aviso de guardado. |
| Desplazamiento vertical | El ajuste «Desplazamiento vertical con la cabeza» se guarda en preferencias; una inclinación cómoda fuera de la zona muerta amplía el recorrido vertical del puntero y desplaza aproximadamente media ventana hacia arriba o abajo. Solo se activa después de completar la calibración. La comprobación con una cámara física sigue pendiente. |
| Accesibilidad | Axe no detectó infracciones en los dos temas evaluados. A 320 CSS px y texto al 200 %, el ancho de documento fue de 320 px. |
| Contraste | Pares nuevos calculados con luminancia sRGB. Botón principal 7,90:1; mínimo entre los cinco acentos sobre sus fondos, 4,95:1. Valores en `WCAG.md`. |
| Compilación | `npm run build`: compilación de producción generada por Vite. |
| Evidencia visual | `evidencia/10-calibracion-320px.png` y trazas de Playwright en `test-results/`. |

**Alcance de los sensores:** los tests unitarios usan APIs simuladas; la prueba de navegador emplea el dispositivo sintético de Chromium y un modelo facial simulado exclusivamente en Playwright. No se ha validado calibración, gestos ni precisión con cámara física. La aplicación de producción sigue usando MediaPipe real y no contiene estos sustitutos.

**Defectos encontrados y corregidos:** faltaba una confirmación visual durante la activación de la cámara y el botón global de reanudación llevaba a Ajustes en vez de activar la ayuda en la ruta actual. Ahora el vídeo aparece en una ventana lateral durante la calibración, conserva un estado textual, se libera al cancelar, el botón inicia la modalidad elegida desde cualquier ruta y el control facial sigue montado durante la navegación. Las pruebas de cámara y las pruebas de regresión deben repetirse con la configuración de navegador documentada.

**Entorno:** Windows, Node.js 22.14.0 y npm 10.9.2; navegador Chrome instalado. La instalación, Vitest, Vite y Playwright requirieron ejecutar fuera del entorno restringido después de errores de acceso a caché/configuración. Los intentos bloqueados no se contabilizan como pruebas aprobadas.

Para repetir las verificaciones de cámara en PowerShell:

```powershell
$env:UNCP_BROWSER_CHANNEL = 'chrome'
npm run test:e2e -- e2e/camara.spec.ts --workers=1
```

No se ha publicado esta actualización en Vercel. La demo local se inicia con `node demo.mjs` y se abre en `http://127.0.0.1:4177/configuracion`.

**Enlace verificado en esta sesión:** `http://127.0.0.1:4179/configuracion`. Los puertos anteriores servían compilaciones previas, por lo que se inició esta copia con `UNCP_DEMO_PORT=4179`. La ruta de configuración respondió HTTP 200 y sirvió el HTML de la compilación actualizada; el servidor local quedó activo en segundo plano.

## Evaluación original

**Versión evaluada:** UNCP Accesible 1.0.0 · **Fecha:** 13 de diciembre de 2026 · **Entorno:** Windows, Node.js 22.14.0, npm 10.9.2, Chrome 158.0.8127.107.

| Comprobación | Resultado |
| --- | --- |
| Instalación reproducible con el lockfile | `npm ci --offline` completó la instalación de 211 paquetes desde la caché. |
| Lint y comprobación de tipos | Lint y TypeScript completados sin errores. |
| Pruebas unitarias | 7 de 7 aprobadas con Vitest. |
| Playwright en Chrome | 8 de 8 aprobadas en Chrome. Axe no detectó infracciones en los 18 estados evaluados. |
| Compilación y ejecución de producción | Vite compiló el sitio. La versión de producción sirvió una ruta directa y completó acceso, matrícula, horario y trámites. Se midieron Pausar ayudas (162 × 48), Continuar con teclado (372 × 48) y Guardar preferencias (307 × 48) en CSS px. |
| Evidencia visual | Capturas de la ejecución real en `evidencia/`. |

## Casos funcionales

| ID | Procedimiento y resultado observado | Estado |
| --- | --- | --- |
| PF01 | Primera visita y entrada demo sin permisos mediante Tab y Enter. | Aprobado |
| PF02 | Intento de avanzar sin cursos. Aparece el mensaje de selección mínima. | Aprobado |
| PF03 | Cursos 1 y 3. La lista y el total muestran 7 créditos. | Aprobado |
| PF04 | Cursos 1 y 5. Se detecta choque de horario del lunes y se conserva la selección. | Aprobado |
| PF05 | Catálogo unitario de 23 créditos. Rechaza el exceso y permite intervalos consecutivos a 22 créditos. | Aprobado |
| PF06 | Volver desde la revisión. Conserva los cursos y actualiza el total tras quitarlos. | Aprobado |
| PF07 | Escape desde el diálogo. No hay registro y el foco vuelve al botón de confirmación. | Aprobado |
| PF08 | Doble activación de confirmación. Se guarda una matrícula con los dos cursos. | Aprobado |
| PF09 | Recarga de la pestaña. Se restaura la matrícula y aparecen lunes y miércoles en el horario. | Aprobado |
| PF10 | Solicitud sin texto obligatorio. Se guarda el folio DEMO-0001 con estado simulado. | Aprobado |
| PF11 | Segundo trámite con motivo predefinido. Folio distinto, filtro y detalle. | Aprobado |
| PF11a | Motivo personalizado: frase sugerida, teclas del teclado en pantalla, borrar y limpiar. | Aprobado |
| PF12 | Horario anterior a la matrícula. El aviso incluye un enlace a matrícula. | Aprobado |
| PF13 | Restablecer preferencias con solicitudes guardadas. Se conservan ambos folios. | Aprobado |
| PF14 | Reinicio confirmado. Se restablecen preferencias y se vacían las solicitudes en el recorrido automatizado. | Aprobado |
| PF15 | JSON corrupto y escrituras bloqueadas. Aparece el aviso y se puede seguir navegando. | Aprobado |
| PF16 | Entrada a enlace privado, navegación hacia atrás y ruta desconocida. | Aprobado |

## Casos de accesibilidad e interacción

| ID | Procedimiento y alcance | Estado |
| --- | --- | --- |
| PA01 | Acceso, dos cursos y una solicitud mediante teclado en Playwright. | Aprobado |
| PA02 | Diálogo de matrícula. El foco se mantiene en el diálogo y se restaura después de Escape. | Aprobado |
| PA03 | Espacio emula un pulsador y detiene el barrido tras seleccionar. | Aprobado |
| PA04 | Intervalo ajustado a 3000 ms mediante botones. Pausa verificada. | Aprobado |
| PA05 | Reconocimiento de voz con un micrófono y voz real. | No probado |
| PA06 | API de voz simulada. El comando fuera de contexto se rechaza y el exacto ejecuta la acción visible. | Aprobado en integración |
| PA07 | Se simuló la denegación en la API de voz. Mensaje explícito y teclado disponible. Falta denegación con cámara y navegador real. | No probado completo |
| PA08 | Calibración, control con la cabeza y ensayo con una cámara real. | No probado |
| PA09 | Gesto voluntario mantenido y rearme con cámara. | No probado |
| PA10 | El puntero externo sale del objetivo, vuelve y lo mantiene. Se comprueba una activación y la pausa. | Aprobado |
| PA11 | Pérdida de rostro en cámara real. La cancelación por salida del objetivo se comprueba con puntero externo. | No probado completo |
| PA12 | Pausa de barrido y permanencia automatizada. Falta verificar el ciclo de vida completo de cámara y micrófono físicos. | No probado completo |
| PA13 | Interacción de síntesis y reconocimiento con audio real. | No probado |
| PA14 | Tema de alto contraste y tamaño de texto de 200 %, conservados al recargar. | Aprobado |
| PA15 | Reflow de cinco rutas a 320 CSS px y texto al 200 %. Zoom y orientación de navegadores reales pendientes. | No probado completo. 320 CSS px sin desplazamiento horizontal en las cinco rutas verificadas. |
| PA16 | Contraste calculado y muestra de botones principales medida en la compilación. Falta inventario de todos los controles. | No probado completo |
| PA17 | Lector de pantalla en recorrido completo. | No probado |
| PA18 | Axe WCAG A/AA aplicado en 11 rutas, revisión, diálogo y cinco vistas estrechas. | Aprobado en los 18 estados evaluados. |
| PA19 | Verificación principal en Chrome de escritorio. Se deja pendiente el recorrido completo en otros navegadores. | No probado completo |
| PA20 | Pulsador físico. El equivalente de teclado se probó en PA03. | No probado |
| PA21 | Campo de motivo con teclado en pantalla, frases sugeridas y alternativa de teclado físico. Axe sin infracciones en el estado. | Aprobado |

**Cobertura de aceptación:** 24 de 36 casos completos (66,7 %). 24 aprobados, 0 fallidos y 12 pendientes o parciales. Tasa de éxito entre los casos completos de 100 %. Las verificaciones parciales no cuentan como aprobadas completas.

## Evidencia y reintentos

- `src/data.test.ts` contiene las comprobaciones unitarias y `e2e/prototipo.spec.ts` contiene los recorridos de navegador e integración.
- Capturas de configuración, inicio, matrícula, diálogo, resultado, horario, detalle de solicitud y tema de alto contraste en `evidencia/`. El video adjunto se grabó sobre el sitio compilado con los datos ficticios de la demo.
- La primera ejecución de Vite en el entorno aislado no pudo leer la configuración. Tras ejecutar el compilador con acceso local, se completó la primera compilación.
- El primer recorrido E2E detectó una carrera al entrar desde un enlace directo, un filtro con nombre accesible ambiguo y dos botones con el mismo texto para activar permanencia. Se corrigieron los tres puntos. Se amplió el tiempo de prueba para el recorrido con teclado y el análisis con axe.
- La evaluación automatizada y las capturas no establecen conformidad WCAG integral. Véase la [matriz de accesibilidad](WCAG.md).

## Verificación complementaria en Edge

Edge 159.0.4402.55 en Windows. El recorrido de producción verificó la entrada desde la ruta privada de matrícula, la confirmación, la conservación de la matrícula tras restablecer ajustes y su eliminación al reiniciar la demo.
