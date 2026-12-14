# UNCP Accesible

Yachay Ñan (Camino del conocimiento) es una experiencia accesible académica para practicar matrícula y trámites con datos ficticios. La sesión demo funciona sin credenciales y es independiente de Voz Propia y de los sistemas oficiales de la UNCP.

## Abrir la versión preparada

Descomprime el ZIP completo. En Windows, ejecuta `ABRIR DEMO.cmd`. Se abrirá la configuración en el navegador predeterminado y la ventana del servidor quedará abierta mientras usas la demo. Para salir, cierra esa ventana o pulsa Ctrl + C. Se requiere Node.js. En cualquier sistema con Node.js, el comando equivalente desde la carpeta descomprimida es `node demo.mjs --open`.

La versión en `dist/` permite usar teclado, pulsador emulado, permanencia externa y todos los servicios académicos sin una instalación de npm. En **Trámites**, al elegir **Escribir motivo**, se conserva el textarea para teclado físico y aparece un teclado en pantalla con frases sugeridas, borrar y limpiar. La cámara requiere descargar el modelo y WebAssembly en su primera activación. La voz depende del servicio del navegador y de los permisos.

Con el servidor demo iniciado, abre [la configuración local](http://127.0.0.1:4177/configuracion). Selecciona **Control de cabeza** o **Gestos faciales**, y pulsa **Activar cámara y calibrar**: durante la calibración se muestra al lado una vista previa local y un estado textual para confirmar si reconoce el rostro. La imagen no se guarda ni se envía a un servidor. Activa **Desplazamiento vertical con la cabeza** para bajar o subir la página inclinando la cabeza; al terminar la calibración aparecen flechas laterales para subir o bajar manualmente. El control facial continúa al cambiar de pestaña y se detiene con **Pausar ayudas**. La paleta incorpora acentos de color y conserva el modo de alto contraste. Este enlace solo funciona en el equipo donde se ejecuta el servidor; no es un despliegue público.

Si el puerto 4177 está ocupado, en PowerShell ejecuta `$env:UNCP_DEMO_PORT = '4179'` y luego `node demo.mjs`; abre `http://127.0.0.1:4179/configuracion`. Este es el puerto usado para comprobar la actualización de control facial y desplazamiento.

## Desarrollo y pruebas

Probado con Node.js 22.14.0 y npm 10.9.2 en Windows. Usa Node.js 22 LTS desde 22.14.0 o 24 LTS.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

En PowerShell, para utilizar Chrome o Edge ya instalado, define `$env:UNCP_BROWSER_CHANNEL = 'chrome'` o `'msedge'` antes de ejecutar Playwright. El informe HTML se genera en `playwright-report/`.

El catálogo de ejemplo está en `datos/demo.json`. `src/academic.tsx` contiene los flujos académicos, `src/data.ts` sus reglas y persistencia y `src/assist.ts` el registro de objetivos y coordinación de ayudas. `src/face.ts` se carga al activar la cámara. Las preferencias guardadas y los registros académicos se almacenan en este navegador y la sesión en esta pestaña. Las ayudas activas deben volver a activarse después de recargar.

## Publicar en Vercel

Importa un repositorio que contenga el proyecto desde su raíz y elige el preset **Vite**. Usa Node 22.x o 24.x, el comando de instalación `npm ci`, el de compilación `npm run build` y el directorio de salida `dist`. `vercel.json` resuelve rutas directas, como `/matricula`, mediante la entrada de la aplicación y excluye la ruta de los recursos compilados. En el despliegue HTTPS verifica `/configuracion`, una ruta privada directa y los permisos a través del navegador. Este paquete se entrega para despliegue con la cuenta del equipo. [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## Dependencias y privacidad

- Los iconos proceden de [Lucide (ISC)](https://github.com/lucide-icons/lucide/blob/main/LICENSE). La marca institucional se representa con texto e iconografía genérica.
- Se usa [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE) (Apache 2.0) y el modelo fijo Face Landmarker float16, versión 1, de Google. Consulta la procedencia, la ficha del modelo y su documentación antes de redistribuir el archivo del modelo. La aplicación descarga el modelo y el runtime desde Google Storage y jsDelivr respectivamente. [Ficha y documentación de Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker?tab=Web)
- Los fotogramas se procesan en el navegador. La app no guarda imágenes, audio, coordenadas faciales ni la calibración. El reconocimiento de voz puede usar procesamiento del proveedor del navegador. Para usar el sistema de forma local, elige teclado, pulsador o permanencia externa.
- Los demás servicios no requieren cuentas, claves ni un servidor con datos personales. En caso de almacenamiento bloqueado, los cambios se mantienen en memoria durante la sesión activa.

Consulta [la guía de demostración](docs/GUIA.md), [el reporte de pruebas](docs/PRUEBAS.md) y [la matriz WCAG 2.2](docs/WCAG.md).
