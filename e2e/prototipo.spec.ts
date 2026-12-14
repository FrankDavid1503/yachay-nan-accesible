import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const seededSession = async (page: Page) => page.addInitScript(() => sessionStorage.setItem('uncp-demo:v1:session', 'true'))

async function violations(page: Page) {
  // Axe's Playwright dependency may resolve to a different minor. Its Page API works with this runner.
  type AxePage = NonNullable<ConstructorParameters<typeof AxeBuilder>[0]>['page']
  return (await new AxeBuilder({ page: page as unknown as AxePage })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations
}

async function activateWithTab(page: Page, name: string, key = 'Enter') {
  const option = page.getByRole('button', { name, exact: true })
  for (let step = 0; step < 100; step++) {
    if (await option.evaluate(node => node === document.activeElement)) { await page.keyboard.press(key); return }
    await page.keyboard.press('Tab')
  }
  throw new Error(`No se llegó a ${name} con Tab`)
}

test('PF01 · guardar preferencias iniciales entra al inicio', async ({ page }) => {
  await page.goto('/configuracion')
  await page.getByRole('checkbox', { name: 'Alto contraste', exact: true }).check()
  await click(page, 'Guardar preferencias y continuar')
  await expect(page.getByRole('dialog')).toContainText('Ya guardamos tus preferencias')
  expect(await violations(page)).toEqual([])
  await click(page, 'Ir al inicio')
  await expect(page).toHaveURL(/\/inicio\?guardado=1$/)
  await expect(page.getByRole('heading', { name: 'Bienvenido, estudiante' })).toBeVisible()
  await expect(page.getByText('Preferencias guardadas en este navegador.', { exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
  expect(await page.evaluate(() => sessionStorage.getItem('uncp-demo:v1:session'))).toBe('true')
})

test('PF01, PA01 · acceso, matrícula y trámite solo con teclado', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Configura tu forma de interacción' })).toBeFocused()
  await activateWithTab(page, 'Continuar con teclado o dispositivo de apoyo')
  await activateWithTab(page, 'Entrar en modo demostración')
  await expect(page.getByRole('heading', { name: 'Bienvenido, estudiante' })).toBeFocused()
  const enrollmentLink = page.getByRole('navigation').getByRole('link', { name: 'Matrícula' })
  for (let attempt = 0; attempt < 25 && !await enrollmentLink.evaluate(node => node === document.activeElement); attempt++) await page.keyboard.press('Tab')
  await expect(enrollmentLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Matrícula', exact: true })).toBeFocused()
  for (const [index, name] of ['Accesibilidad y Discapacidad', 'Interacción Humano-Computador'].entries()) {
    const field = page.getByRole('checkbox', { name, exact: true })
    for (let attempt = 0; attempt < (index ? 6 : 25) && !await field.evaluate(node => node === document.activeElement); attempt++) await page.keyboard.press('Tab')
    await expect(field).toBeFocused()
    await page.keyboard.press('Space')
  }
  await activateWithTab(page, 'Revisar matrícula')
  await activateWithTab(page, 'Abrir confirmación')
  await activateWithTab(page, 'Confirmar matrícula')
  await expect(page.getByRole('heading', { name: 'Matrícula demo confirmada' })).toBeVisible()
  const requestLink = page.getByRole('navigation').getByRole('link', { name: 'Trámites' })
  for (let attempt = 0; attempt < 40 && !await requestLink.evaluate(node => node === document.activeElement); attempt++) await page.keyboard.press('Tab')
  await expect(requestLink).toBeFocused()
  await page.keyboard.press('Enter')
  const type = page.getByRole('radio', { name: 'Constancia de matrícula' })
  for (let attempt = 0; attempt < 20 && !await type.evaluate(node => node === document.activeElement); attempt++) await page.keyboard.press('Tab')
  await expect(type).toBeFocused()
  await page.keyboard.press('Space')
  await activateWithTab(page, 'Revisar solicitud')
  await activateWithTab(page, 'Abrir confirmación')
  await activateWithTab(page, 'Confirmar solicitud')
  await expect(page.getByText('DEMO-0001 · Constancia de matrícula · Registrado (simulación)', { exact: true })).toBeVisible()
})

test('PF02–04, PF06–09, PA02 · valida, edita, cancela, confirma una vez y restaura el horario', async ({ page }) => {
  await seededSession(page)
  await page.goto('/matricula')
  await click(page, 'Revisar matrícula')
  await expect(page.getByRole('alert')).toContainText('Selecciona al menos una asignatura')
  const course = (name: string) => page.getByRole('checkbox', { name, exact: true })
  await course('Accesibilidad y Discapacidad').check()
  await course('Redes y Comunicaciones').check()
  await click(page, 'Revisar matrícula')
  await expect(page.getByRole('alert')).toContainText('Choque de horario el lunes')
  await course('Redes y Comunicaciones').uncheck()
  await course('Interacción Humano-Computador').check()
  await expect(page.getByText('7 de 22', { exact: true })).toBeVisible()
  await click(page, 'Revisar matrícula')
  await click(page, 'Volver a la selección')
  await expect(course('Accesibilidad y Discapacidad')).toBeChecked()
  await expect(course('Interacción Humano-Computador')).toBeChecked()
  await course('Interacción Humano-Computador').uncheck()
  await expect(page.getByText('4 de 22', { exact: true })).toBeVisible()
  await course('Interacción Humano-Computador').check()
  await click(page, 'Revisar matrícula')
  await click(page, 'Abrir confirmación')
  await expect(page.getByRole('dialog').getByRole('heading')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('button', { name: 'Confirmar matrícula', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Abrir confirmación' })).toBeFocused()
  expect(await page.evaluate(() => localStorage.getItem('uncp-demo:v1:enrollment'))).toBeNull()
  await click(page, 'Abrir confirmación')
  await page.getByRole('button', { name: 'Confirmar matrícula', exact: true }).evaluate((button: HTMLButtonElement) => { button.click(); button.click() })
  await expect(page.getByRole('heading', { name: 'Matrícula demo confirmada' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Matrícula demo confirmada' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('uncp-demo:v1:enrollment')!).courseIds)).toEqual(['C01', 'C03'])
  await page.getByRole('link', { name: 'Ver mi horario' }).click()
  await expect(page.getByRole('heading', { name: 'Lunes', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Miércoles', exact: true })).toBeVisible()
})

test('PF10–14 y PA14 · trámites, folios, filtros, ajustes y reinicio', async ({ page }) => {
  await seededSession(page)
  await page.goto('/horario')
  await expect(page.getByText('Todavía no tienes horario')).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Trámites' }).click()
  for (const [index, label] of ['Constancia de matrícula', 'Récord académico'].entries()) {
    await page.getByRole('radio', { name: label, exact: true }).check()
    if (index) await page.getByRole('radio', { name: 'Uso personal' }).check()
    await click(page, 'Revisar solicitud')
    await click(page, 'Abrir confirmación')
    await click(page, 'Confirmar solicitud')
    await expect(page.getByText(`DEMO-000${index + 1} · ${label} · Registrado (simulación)`, { exact: true })).toBeVisible()
    if (!index) await click(page, 'Registrar otra solicitud')
  }
  await page.getByRole('link', { name: 'Ver mis solicitudes' }).click()
  await page.getByLabel('Tipo', { exact: true }).selectOption('T03')
  await expect(page.getByText('1 solicitud encontrada', { exact: true })).toBeVisible()
  await click(page, 'Ver detalle de DEMO-0002')
  await expect(page.getByRole('dialog')).toContainText('Uso personal')
  await click(page, 'Cerrar detalle')
  await page.getByRole('navigation').getByRole('link', { name: 'Accesibilidad' }).click()
  await page.getByRole('radio', { name: '200 %' }).check()
  await page.getByRole('checkbox', { name: 'Alto contraste' }).check()
  await click(page, 'Guardar preferencias')
  await expect(page.getByRole('dialog')).toContainText('Ya guardamos tus preferencias')
  await click(page, 'Seguir en ajustes')
  await expect(page.getByText('Preferencias guardadas en este navegador.', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveCSS('font-size', '32px')
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
  await click(page, 'Restablecer solo ajustes')
  await click(page, 'Restablecer preferencias')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('uncp-demo:v1:requests')!).length)).toBe(2)
  await click(page, 'Reiniciar demostración')
  await click(page, 'Borrar datos demo')
  await expect(page).toHaveURL(/configuracion$/)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('uncp-demo:v1:requests')!))).toEqual([])
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'default')
})

test('PA21 · motivo personalizado con teclado en pantalla y frases sugeridas', async ({ page }) => {
  await seededSession(page)
  await page.goto('/tramites')
  await page.getByRole('radio', { name: 'Constancia de matrícula', exact: true }).check()
  await page.getByRole('radio', { name: 'Escribir motivo', exact: true }).check()

  const textbox = page.getByRole('textbox', { name: /Describe el motivo/ })
  await expect(textbox).toBeVisible()
  await expect(page.getByRole('group', { name: 'Teclado en pantalla' })).toBeVisible()
  await click(page, 'Necesito este documento')
  await expect(textbox).toHaveValue('Necesito este documento')

  await click(page, 'Limpiar texto')
  await page.getByRole('button', { name: 'Escribir e', exact: true }).click()
  await page.getByRole('button', { name: 'Escribir s', exact: true }).click()
  await click(page, 'Escribir un espacio')
  await page.getByRole('button', { name: 'Escribir ñ', exact: true }).click()
  await expect(textbox).toHaveValue('es ñ')
  await click(page, 'Borrar último carácter')
  await expect(textbox).toHaveValue('es ')
  expect(await violations(page)).toEqual([])
})

test('PF15–16 · bloqueo de almacenamiento, historial y enlace privado directo', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('uncp-demo:v1:preferences', '{corrupto'); Storage.prototype.setItem = () => { throw new DOMException('Bloqueado', 'QuotaExceededError') } })
  await page.goto('/horario')
  await expect(page).toHaveURL(/destino=%2Fhorario/)
  await expect(page.getByText(/El almacenamiento local está bloqueado/)).toBeVisible()
  await click(page, 'Entrar en modo demostración')
  await expect(page).toHaveURL(/horario$/)
  await page.getByRole('link', { name: 'Ir a matrícula' }).click()
  await page.goBack()
  await expect(page).toHaveURL(/horario$/)
  await page.goto('/sin-ruta-demo')
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
})

test('PA03, PA04, PA12 · barrido emulado, reanudación, cambio de intervalo y pausa', async ({ page }) => {
  await page.goto('/')
  await page.locator('input[value="scan"]').check()
  for (let step = 0; step < 6; step++) await click(page, 'Aumentar intervalo de barrido')
  await expect(page.getByRole('slider', { name: 'Intervalo de barrido' })).toHaveValue('3000')
  await click(page, 'Probar barrido')
  await expect(page.locator('[data-scanning]')).toHaveCount(1, { timeout: 4200 })
  await expect(page.locator('[data-scanning]')).toBeFocused()
  await click(page, 'Siguiente en barrido')
  await expect(page.locator('[data-scanning]')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Reanudar barrido' })).toBeVisible()
  await click(page, 'Pausar ayudas')
  await expect(page.locator('[data-scanning]')).toHaveCount(0)
})

test('PA06–07, PA12 · contrato del reconocimiento, comando exacto y error de permiso con API simulada', async ({ page }) => {
  await seededSession(page)
  await page.addInitScript(() => {
    class StubRecognition {
      onstart?: () => void
      onresult?: (event: object) => void
      onerror?: (event: object) => void
      onend?: () => void
      start() { Object.assign(window, { uncpTestVoice: this }); this.onstart?.() }
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: StubRecognition })
  })
  await page.goto('/accesibilidad')
  await page.locator('input[value="voice"]').check()
  await click(page, 'Activar micrófono')
  await expect(page.getByText('Escuchando', { exact: true })).toBeVisible()
  const say = (phrase: string) => page.evaluate(transcript => {
    const voice = (window as unknown as { uncpTestVoice: { onresult: (event: object) => void } }).uncpTestVoice
    voice.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] })
  }, phrase)
  await say(' ¡ABRIR MATRÍCULA! ')
  await expect(page).toHaveURL(/matricula$/)
  await say('Confirmar matrícula')
  await expect(page.getByText(/Comando no disponible aquí/)).toBeVisible()
  await say('Seleccionar curso uno')
  await expect(page.getByRole('checkbox', { name: 'Accesibilidad y Discapacidad' })).toBeChecked()
  await say('Abrir ajustes')
  await page.evaluate(() => {
    const voice = (window as unknown as { uncpTestVoice: { onerror: (error: object) => void; onend: () => void } }).uncpTestVoice
    voice.onerror({ error: 'not-allowed' })
    voice.onend()
  })
  await expect(page.getByText(/Permiso denegado/)).toBeVisible()
})

test('PA10 · permanencia cancela al salir, activa una vez y puede pausarse', async ({ page }) => {
  await page.goto('/')
  await page.locator('input[value="dwell"]').check()
  await click(page, 'Activar permanencia')
  const target = page.getByRole('button', { name: 'Probar selección' })
  await target.hover()
  await page.mouse.move(1, 1)
  await expect(page.getByText(/Ensayo registrado/)).toHaveCount(0)
  await target.hover()
  await expect(page.getByText('Ensayo registrado. Selecciones: 1.')).toBeVisible()
  await page.waitForTimeout(1300)
  await expect(page.getByText('Ensayo registrado. Selecciones: 1.')).toBeVisible()
  await click(page, 'Pausar ayudas')
  await expect(page.getByText('Teclado disponible', { exact: true })).toBeVisible()
})

test('PA15 y PA18 · reflow y axe en rutas, temas, revisión y diálogo', async ({ page }) => {
  for (const path of ['/configuracion', '/acceso', '/ayuda']) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    expect(await violations(page), path).toEqual([])
  }
  await page.goto('/acceso')
  await click(page, 'Entrar en modo demostración')
  for (const path of ['/inicio', '/matricula', '/tramites', '/solicitudes', '/horario', '/accesibilidad', '/constancia', '/ruta-desconocida']) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    expect(await violations(page), path).toEqual([])
  }
  await page.goto('/matricula')
  await page.getByRole('checkbox', { name: 'Accesibilidad y Discapacidad' }).check()
  await click(page, 'Revisar matrícula')
  expect(await violations(page)).toEqual([])
  await click(page, 'Abrir confirmación')
  expect(await violations(page)).toEqual([])
  await page.keyboard.press('Escape')
  await page.goto('/accesibilidad')
  await page.getByRole('radio', { name: '200 %' }).check()
  await page.getByRole('checkbox', { name: 'Alto contraste' }).check()
  await page.setViewportSize({ width: 320, height: 740 })
  for (const path of ['/accesibilidad', '/inicio', '/matricula', '/tramites', '/ayuda']) {
    if (path === '/accesibilidad') await click(page, 'Guardar preferencias')
    else await page.goto(path)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320)
    expect(await violations(page), path).toEqual([])
  }
})
