# Guía de demostración

1. Abre `ABRIR DEMO.cmd` y deja la ventana abierta. En la pantalla de configuración, cambia el tamaño de texto a 125 % y activa el alto contraste. Prueba la navegación con Tab y la activación con Enter o Espacio.
2. Para la alternativa sin sensores, elige **Continuar con teclado o dispositivo de apoyo** y luego **Entrar en modo demostración**. Abre **Matrícula**, selecciona los cursos 1 y 3 y comprueba el total de 7 créditos. En la revisión, prueba primero cancelar con Escape y después confirma. Consulta el horario del lunes y miércoles o imprime la constancia DEMO.
3. En **Trámites**, elige **Constancia de matrícula** y prueba **Escribir motivo**. Puedes escribir con el teclado físico, elegir una frase sugerida o usar las teclas del teclado en pantalla; **Borrar** y **Limpiar** mantienen el foco en el campo. Revisa y confirma. Abre **Mis solicitudes** y consulta el detalle del folio **DEMO-0001**.
4. Para ensayar el pulsador, cambia el modo principal a **Pulsador**, elige Espacio o Enter y activa el barrido. Cuando se destaque una opción, pulsa una vez. Usa **Reanudar barrido** para retomar y **Pausar ayudas** para detener.
5. Si el equipo admite voz, selecciona **Control por voz**, lee el aviso y activa el micrófono. Prueba «abrir matrícula». Si el navegador deniega el acceso, muestra el estado en ajustes y continúa con el teclado.
6. Para permanencia externa, activa el modo y mantén el puntero sobre **Probar selección** hasta que se complete el indicador. Para cabeza o gesto facial usa **Activar cámara y calibrar**, registra una postura cómoda, prueba un objetivo y elige **Usar control facial**. El control necesita recalibrarse al reactivar la cámara.
7. Para repetir la demo desde cero, ve a **Accesibilidad**, elige **Reiniciar demostración** y confirma el borrado de los registros ficticios.

Para exponer, comprueba previamente los permisos y el funcionamiento con los dispositivos reales que se usarán. El recorrido de teclado y la permanencia externa sirven como respaldo local. Consulta el informe para distinguir comprobaciones automatizadas de pruebas con dispositivos reales.

## Probar el control facial y el desplazamiento

1. Abre `http://127.0.0.1:4177/configuracion` después de iniciar `node demo.mjs` (o `ABRIR DEMO.cmd`).
2. Elige **Control de cabeza** o **Gestos faciales**. El estado de cámara empieza apagado.
3. Pulsa **Activar cámara y calibrar** y permite la cámara. Se abrirá una vista previa al lado de los pasos con el estado de reconocimiento. Mientras se descarga el modelo facial, el control todavía no se habilita.
4. Cuando se detecte un rostro, registra tu postura cómoda y prueba un objetivo. Al finalizar la calibración aparecen flechas laterales para subir o bajar la página. La vista solo se procesa en el navegador durante la calibración; no se guarda ni se envía a un servidor propio.
5. **Cancelar calibración** o **Pausar ayudas** apagan la cámara. El control facial permanece activo al cambiar entre las pestañas del portal; el puntero sigue disponible en la nueva pantalla.
6. Prueba alto contraste y texto al 200 %. Si deniegas el permiso o falla el modelo, revisa el mensaje y continúa con el teclado o un pulsador.

Las pruebas automatizadas usan un dispositivo sintético y no demuestran seguimiento con una cámara física.
