# Plan de pruebas y definición de terminado
Todos los casos comienzan Pendiente. Automatizar reglas y navegación; usar sensores reales cuando estén disponibles. Mocks de APIs solo verifican integración, no reconocimiento real.

| ID | Procedimiento | Resultado esperado |
|---|---|---|
| PF01 | Primera visita, no conceder permisos, continuar y entrar | Acceso demo completo por teclado |
| PF02 | Abrir matrícula, siguiente sin selección | Error visible/anunciado; no avanza |
| PF03 | Seleccionar cursos 1 y 3 | Total 7 créditos; revisión correcta |
| PF04 | Seleccionar cursos 1 y 5 | Choque lunes; no permite confirmar hasta corregir |
| PF05 | Probar catálogo inyectado con >22 créditos | Rechazo de exceso; conservar selección |
| PF06 | Volver desde revisión, quitar curso | Total actualizado, selección conservada |
| PF07 | Abrir diálogo, Escape/cancelar | No registra; foco vuelve al disparador |
| PF08 | Confirmar 1 y 3, repetir acción rápidamente | Una matrícula, 7 créditos, éxito |
| PF09 | Recargar e ingresar de nuevo | Matrícula persistente y horario lunes/miércoles |
| PF10 | Crear trámite sin motivo escrito | Folio único DEMO, estado registrado |
| PF11 | Crear segundo trámite y filtrar | Ambos folios distintos; filtro correcto |
| PF12 | Abrir horario antes de matrícula | Estado vacío con enlace |
| PF13 | Restablecer solo ajustes | Datos académicos conservados |
| PF14 | Reiniciar demo y confirmar | Datos y preferencias restaurados, sensores apagados |
| PF15 | Storage bloqueado o JSON inválido | Alternativa segura con aviso; no crash |
| PF16 | Ruta desconocida y navegación atrás | Página de recuperación; historial coherente |
| PA01 | Completar acceso, matrícula y trámite solo Tab/Enter/Espacio | Todas las acciones alcanzables, sin ratón |
| PA02 | Abrir/cerrar diálogo con teclado | Foco contenido mientras abierto y restaurado al cerrar |
| PA03 | Activar barrido, seleccionar con pulsador/tecla | Avance visible, una selección por pulsación |
| PA04 | Cambiar barrido 1500 a 3000 ms | Intervalo actualizado, pausa funcional |
| PA05 | Voz real: abrir matrícula, seleccionar curso uno, siguiente | Acciones correctas o error explícito; sin falsa ejecución |
| PA06 | Voz: comando desconocido y confirmación fuera de contexto | No ejecuta acción; lista comandos disponibles |
| PA07 | Denegar micrófono/cámara o navegador sin soporte | Aviso y alternativa funcional |
| PA08 | Cámara real: calibrar, mover cabeza cómodamente, seleccionar objetivo | Puntero responde; selección intencional; sin exigir amplitud |
| PA09 | Gesto real: probar, mantener gesto, volver a neutral | Una activación; rearme correcto |
| PA10 | Permanencia: abandonar objetivo antes del tiempo, luego mantener | Cancela primera, activa una vez segunda |
| PA11 | Perder rostro o cambiar ruta durante permanencia | No activa objetivo anterior; pausa/estado real |
| PA12 | Pausar, cerrar sesión, ocultar pestaña | Sin activaciones; recursos detenidos según especificación |
| PA13 | Activar síntesis y reconocimiento | No reconoce su propia lectura; confirmación visual disponible |
| PA14 | Cambiar contraste y texto a 200 % | Dos personalizaciones visibles, persistentes y sin recortes |
| PA15 | 320 CSS px, zoom y orientación | Flujo usable, sin scroll horizontal global |
| PA16 | Medir contraste y tamaño de botones | Cumple criterios medidos o registrar defectos |
| PA17 | Lector de pantalla disponible | Nombres, estados, encabezados y alertas comprensibles |
| PA18 | Ejecutar axe por ruta y diálogo | Sin errores detectados pendientes de resolución; no equivale a conformidad |
| PA19 | Probar Chrome/Edge y Firefox/Safari disponibles | Registrar soporte real por navegador y alternativas |
| PA20 | Probar dispositivo físico de apoyo si disponible | Registrar modelo, entrada y resultado; si no, No probado |

## Evidencia y reporte
Por caso: ID, fecha, versión/commit, entorno, pasos, esperado, observado, estado (Aprobado/Fallido/No probado), archivo evidencia, defecto y reintento. No contabilizar no probados como aprobados. Tasa de éxito = aprobados/(aprobados+fallidos)×100; informar además cobertura = ejecutados/planificados×100. Si denominador cero, N/A.

## Demostración sugerida
1. Abrir configuración y mostrar texto/contraste; activar un modo sin manos disponible.
2. Entrar demo y completar matrícula con cursos 1 y 3, mostrando revisión y confirmación.
3. Crear un trámite sin escritura obligatoria, consultar folio y horario.
4. Mostrar alternativa ante permiso denegado y pausa. Demostrar al menos dos ajustes de personalización.
5. Mostrar resultados reales de evaluación; no declarar 100 % accesible. Tener respaldo local y video de una ejecución real, no sustituir demo por mockups.

## Definición de terminado
Código compilable, scripts ejecutados con salida real; rutas y flujos P0 completos; no botones falsos; teclado operativo en todas las pantallas; modos asistidos con estados y alternativas; persistencia y errores correctos; pruebas de reglas, UI y accesibilidad documentadas; sin secretos, datos reales ni grabaciones; README y guía de despliegue; defectos críticos resueltos o declarados como bloqueantes, capacidades no verificadas identificadas. P1 no bloquea P0. El usuario debe verificar dispositivos y permisos en su propio entorno antes de la exposición.
