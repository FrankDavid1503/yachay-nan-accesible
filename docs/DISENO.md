# Diseño de interfaz — referencias tipo Figma
Los tres PNG son mockups generados, no Figma editable. Reproducir jerarquía, tarjetas, navegación y estados, pero no copiar las afirmaciones de conformidad ni permisos activos. Usar la marca textual «UNCP Accesible · Yachay Ñan».

## Sistema visual
| Token | Valor |
|---|---|
| Header/nav | #0B2342 |
| Primary | #4338CA |
| Primary hover / enlaces | #3730A3 |
| Background | #F5F8FC |
| Surface | #FFFFFF |
| Text | #102038 |
| Secondary text | #40516A |
| Border control | #687A92 |
| Success text | #126136 |
| Error text | #A51C30 |
| Focus | #005FCC, con separación blanca; en oscuro #FFD54A |

Fuente system-ui/Arial, base 18 px, títulos 32/26/22, line-height 1.5; usar rem y permitir 100/125/150/200 % sin cortes. Espaciado 8/16/24/32 px; radios 12 px. Botones mínimo preferido 48 px de alto y ancho, separación 8 px; etiqueta visible más icono. Alto contraste: fondo negro, texto blanco, enlaces amarillo claro, foco amarillo; conservar estados con texto e icono. Verificar contraste real de todas las combinaciones, no inferir a partir de paleta.

Actualización solicitada el 13/12/2026: acentos azul (#0645C0), turquesa (#0F766E), violeta (#6D28D9), ámbar (#92400E) y rosa (#BE185D) en iconos y bordes superiores de tarjetas. Los radios nativos y el borde de selección conservan el estado independientemente del color. Cabecera con degradado azul oscuro–índigo y bienvenida azul oscuro–verde oscuro. Los adornos de color se desactivan en alto contraste. Véanse las mediciones en `WCAG.md`.

La calibración muestra el mismo elemento de vídeo que procesa el detector, al lado de las instrucciones cuando hay espacio y debajo en pantallas estrechas. La vista es en espejo, sin audio ni grabación; muestra un estado textual y puede ocultarse sin detener el control facial. Cancelar o pausar libera la cámara. No solicita permisos al entrar en la pantalla ni al cambiar de modo.

## Pantallas
01 Configuración (mockups/01_configuracion.png): encabezado, 6 tarjetas de modos, estados reales de dispositivos, panel de parámetros, pruebas y calibración, guardar/continuar sin permisos. No confundir modo principal y ayudas complementarias; tarjetas de modo principal son radio buttons, opciones independientes switches/checkboxes. 
02 Acceso: tarjeta central con estudiante demo, explicación del carácter académico, entrar sin escritura, enlace a ajustes, ayuda y barra de estado.
03 Inicio (mockups/02_inicio.png): header, menú lateral, bienvenida, 4 tarjetas principales, panel de accesibilidad y estado. Mantener menú accesible sin duplicar botones dentro de tarjetas. 
04 Matrícula (mockups/03_matricula.png): indicador de tres pasos, lista de cursos, panel de comandos, revisión, diálogo y éxito. No usar una imagen de los cursos; generar DOM a partir de datos. Error en línea, conservar selección, incluir volver/cancelar. 
05 Trámites: tres tarjetas con tipo, motivo opcional, paso revisión, confirmación y folio.
06 Solicitudes: filtros nativos, lista de tarjetas con folio, estado y detalle; estado vacío.
07 Horario: lista agrupada por día, cursos y rangos, alternativa a tabla densa.
08 Ajustes: controles de configuración reutilizados, calibración en diálogo o pantalla dedicada, ajustes guardados, reset.
09 Ayuda: guía de comandos por contexto, explicación de indicadores, cómo pausar y cambiar modo.
10 Estados: sin soporte, permiso denegado, modelo cargando, rostro perdido, comando desconocido, almacenamiento no disponible, error de validación, éxito; todos con texto y acción alternativa.

## Responsive
Escritorio >=1024: menú 240 px, área principal flexible, panel de comandos opcional 280 px. Tablet: menú compacto con texto, panel debajo de contenido. Móvil: navegación en flujo normal con botón expandible accesible, tarjetas apiladas, lista de cursos en bloques; nunca ocultar la acción de pausa. Evitar barras fijas que tapen foco. A 320 CSS px y 200 % zoom permitir desplazamiento vertical, sin recorte de contenido ni de controles. No forzar orientación. Usar prefers-reduced-motion; progreso de permanencia sin destellos.
