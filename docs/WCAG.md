# Matriz de accesibilidad WCAG 2.2

Evaluación de los criterios prioritarios de las especificaciones. Los resultados corresponden a los recorridos descritos en el [reporte de pruebas](PRUEBAS.md). El alcance es un prototipo académico. La evaluación integral de conformidad queda pendiente. [Recomendación WCAG 2.2 del W3C](https://www.w3.org/TR/WCAG22/)

| Criterio | Nivel | Implementación y evidencia | Alcance verificado |
| --- | --- | --- | --- |
| 1.1.1 Contenido no textual | A | Iconos del portal decorativos, ocultos con `aria-hidden`. El estado y el nombre de cada acción son texto. | DOM y comprobaciones automatizadas en las rutas. |
| 1.3.1 Información y relaciones | A | Landmarks, encabezados, listas, grupos con `fieldset` y `legend`, y pares de datos con `dl`. | DOM y comprobaciones automatizadas en las rutas. |
| 1.4.1 Uso del color | A | Los estados están acompañados de texto. Las opciones marcadas usan controles nativos. | Capturas de configuración y matrícula y revisión del DOM. |
| 1.4.3 Contraste mínimo | AA | Pares de color medidos y análisis automatizado de texto. | Valores de la tabla inferior. |
| 1.4.4 Cambio de tamaño | AA | Unidades rem y ajuste de texto que llega a 200 %. | Prueba PA14 con el control propio. Zoom del navegador pendiente de comprobación manual. |
| 1.4.10 Reflow | AA | Paneles apilados y navegación móvil desplegable. | 320 CSS px con texto al 200 % en los estados de PA15. |
| 1.4.11 Contraste no textual | AA | Bordes de controles y marcadores de foco. | Combinaciones medidas en la tabla inferior. Revisión de todos los estados visuales pendiente. |
| 2.1.1 Teclado | A | Tab, Mayús + Tab, Enter, Espacio y flechas nativas. | PA01 cubre acceso, matrícula y trámite. |
| 2.1.2 Sin trampas de teclado | A | Diálogos nativos con Escape y retorno del foco. | PA02 verifica el ciclo y la salida del diálogo de matrícula. |
| 2.1.4 Atajos de caracteres | A | Espacio/Enter en barrido activo y sobre el control que tiene el foco. | Prueba de barrido con tecla emulada. |
| 2.4.1 Evitar bloques | A | Enlace visible al enfocarse «Saltar al contenido». | Presente en el DOM de las rutas. |
| 2.4.3 Orden del foco | A | Orden del DOM, foco de ruta y devolución al cerrar un diálogo. | Pruebas PA01 y PA02. |
| 2.4.7 Foco visible | AA | Contorno de 3 px, con separación de 2 px. | Foco DOM automatizado, colores medidos e inspección de las capturas. Recorrido visual completo pendiente. |
| 2.4.11 Foco no oculto | AA | Encabezado y navegación en flujo normal, y diálogo con desplazamiento interno. | Revisión de estructura y viewport. Recorrido de todos los controles pendiente. |
| 2.5.1 Gestos del puntero | A | Las acciones se presentan como botones, enlaces y campos nativos. | Flujos equivalentes recorridos por teclado. |
| 2.5.2 Cancelación del puntero | A | Controles nativos, revisión antes de registrar y permanencia cancelable. | Escape en confirmación y salida del objetivo en PA10. |
| 2.5.3 Etiqueta en el nombre | A | Etiquetas vinculadas a radios y casillas. | Axe y localizadores por rol y texto. |
| 2.5.4 Activación por movimiento | A | Cámara y gesto son opcionales. Botón de pausa y alternativas. | Alternativas verificadas por teclado. Gesto físico pendiente. |
| 2.5.8 Tamaño del objetivo | AA | Botones y enlaces principales de al menos 48 CSS px; etiquetas amplían controles pequeños. | Medición de objetivos representativos, sin inventario visual exhaustivo. |
| 3.1.1 Idioma de página | A | `lang="es-PE"`. | DOM y axe. |
| 3.3.1 Identificación de errores | A | Texto específico y resumen asociado al grupo. | PF02, PF04 y PF05. |
| 3.3.2 Etiquetas o instrucciones | A | Etiquetas en campos, títulos de grupo y ayuda contextual. El campo de motivo conserva el teclado nativo y ofrece teclado en pantalla y frases sugeridas. | Axe y PA21. |
| 3.3.4 Prevención de errores | AA | El estudiante puede editar, revisar, cancelar y confirmar en pasos separados. | PF06, PF07, PF08 y PF10. |
| 3.3.8 Autenticación accesible | AA | Entrada demo con un botón, sin memoria ni escritura obligatoria. | PF01. |
| 4.1.2 Nombre, función, valor | A | Nombre y estado mediante HTML nativo y atributos ARIA donde corresponde. | Axe y localizadores de Playwright. Lector de pantalla pendiente. |
| 4.1.3 Mensajes de estado | AA | Regiones de estado, `aria-live` y alertas de validación. | Presencia y cambios visibles en pruebas. Anuncio con lector de pantalla pendiente. |

## Contrastes calculados

| Uso | Primer plano / fondo | Relación |
| --- | --- | --- |
| Texto principal | #102038 / #FFFFFF | 16,33:1 |
| Texto secundario | #40516A / #F5F8FC | 7,57:1 |
| Acción principal | #FFFFFF / #4338CA | 7,90:1 |
| Acción al pasar el puntero | #FFFFFF / #3730A3 | 9,93:1 |
| Enlace sobre selección | #3730A3 / #EEF0FF | 8,77:1 |
| Borde de controles | #687A92 / #FFFFFF | 4,39:1 |
| Borde sobre relleno de selección | #687A92 / #EEF0FF | 3,87:1 |
| Foco en claro | #005FCC / #FFFFFF | 5,98:1 |
| Foco en cabecera y bienvenida | #FFD54A / #0B2342 | 11,15:1 |
| Enlace en tema de alto contraste | #FFEB99 / #000000 | 17,60:1 |
| Éxito | #126136 / #E7F7ED | 6,79:1 |
| Error | #A51C30 / #FFF1F2 | 6,81:1 |
| Acento azul | #0645C0 / #EDF4FF | 7,25:1 |
| Acento turquesa | #0F766E / #E7F7F3 | 4,95:1 |
| Acento violeta | #6D28D9 / #F3EDFF | 6,21:1 |
| Acento ámbar | #92400E / #FFF3D6 | 6,43:1 |
| Acento rosa | #BE185D / #FFEDF4 | 5,37:1 |
| Etiqueta DEMO | #713F12 / #FDE68A | 6,96:1 |
| Texto secundario en extremo índigo de cabecera | #D2E2F7 / #3730A3 | 7,55:1 |
| Texto secundario en extremo verde de bienvenida | #DCE9FA / #115E59 | 6,17:1 |
| Foco sobre extremo índigo de cabecera | #FFD54A / #3730A3 | 7,03:1 |
| Foco sobre selección | #005FCC / #EEF0FF | 5,28:1 |

El cálculo utiliza la luminancia relativa sRGB y la fórmula de contraste del W3C. Para reproducir las comprobaciones de página y de reflow, ejecuta la prueba PA15/PA18 del archivo `e2e/prototipo.spec.ts`. Para una auditoría completa se requiere evaluar todos los criterios A y AA aplicables y validar con tecnologías de apoyo reales.
