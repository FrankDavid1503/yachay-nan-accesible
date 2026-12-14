# Instrucciones para Codex — UNCP Accesible
Construir un aplicativo web funcional, en español, para estudiantes con discapacidad motora severa en extremidades superiores. Es un prototipo académico independiente de Voz Propia, no un portal oficial. Leer README.md, docs/ESPECIFICACIONES.md, docs/INTERACCION.md, docs/DISENO.md y pruebas/ACEPTACION.md antes de programar. Los PNG son referencias visuales, no imágenes para usar como interfaz ni certificaciones. Ante discrepancias manda la especificación textual, luego la accesibilidad y finalmente el mockup.

- Inspeccionar el repositorio; si está vacío, inicializar React + Vite + TypeScript. No sobrescribir trabajo ajeno. Mantener lockfile y scripts reproducibles.
- Implementar todos los flujos P0 y luego P1. Ningún botón decorativo debe aparentar una función real. No simular resultados de cámara, micrófono, pruebas ni conformidad.
- Usar HTML semántico, navegación por teclado y entrada alternativa en todas las pantallas, incluso configuración y acceso. No exigir cámara, micrófono, ratón ni credenciales reales. No enviar imágenes, audio ni datos personales a un servidor propio.
- Añadir pruebas unitarias, integración y E2E. Ejecutar lint, typecheck, test y build; registrar resultados reales y limitaciones. Si una prueba no puede ejecutarse, marcar pendiente, no exitosa.
- Entregar código, README de instalación, guía de demostración, matriz WCAG con evidencias y reporte de pruebas; configurar despliegue Vercel, sin afirmar que se publicó si no se hizo.
