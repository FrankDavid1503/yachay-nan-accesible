import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Dispositivo de vídeo sintético de Chromium y modelo simulado SOLO en pruebas.
// Esto verifica la integración de la vista, no la precisión del reconocimiento facial.
test.use({ launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } })

async function stubModel(page: Page) {
  await page.route(/\/@mediapipe_tasks-vision\.js(?:\?.*)?$/, route => route.fulfill({
    contentType: 'application/javascript',
    body: `export const FilesetResolver = { forVisionTasks: async () => ({}) };
      export const FaceLandmarker = { createFromOptions: async () => ({
        detectForVideo: () => ({ faceLandmarks: [], faceBlendshapes: [] }), close() {}
      }) };`,
  }))
}

async function cameraSetup(page: Page) {
  await stubModel(page)
  await page.goto('/configuracion')
  await page.getByRole('radio', { name: 'Control de cabeza', exact: true }).check()
}

test('Control facial: muestra la vista previa, se conserva al navegar y se libera al cancelar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await cameraSetup(page)
  await expect(page.locator('p.camera-status')).toContainText('Apagada')
  await page.getByRole('button', { name: 'Activar cámara y calibrar', exact: true }).click()
  await expect(page.locator('p.camera-status')).toContainText('Rostro fuera de cuadro')
  await expect(page.locator('.camera-preview-panel')).toHaveCount(1)
  const video = page.locator('video.camera-preview-video')
  await expect(video).toHaveCount(1)
  await expect(video).toBeVisible()
  await expect(video).toHaveAttribute('aria-label', 'Vista en directo de tu cámara, sin audio')
  await page.getByRole('button', { name: 'Entrar en modo demostración', exact: true }).click()
  await expect(page).toHaveURL(/inicio$/)
  await expect(video).toBeHidden()
  await expect(video).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByText('Control de cabeza activo', { exact: true })).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Accesibilidad', exact: true }).click()
  await expect(video).toBeVisible()
  await page.getByRole('button', { name: 'Cancelar calibración', exact: true }).click()
  await expect(video).toHaveCount(0)
  await expect(page.locator('p.camera-status')).toContainText('Apagada')
})

test('Permiso denegado: mensaje real de la API y alternativa por teclado', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denegado en prueba', 'NotAllowedError') }
  })
  await cameraSetup(page)
  await page.getByRole('button', { name: 'Activar cámara y calibrar', exact: true }).click()
  await expect(page.locator('p.camera-status')).toContainText('Permiso denegado')
  await expect(page.locator('video.camera-preview-video')).toHaveCount(0)
  await page.getByRole('button', { name: 'Continuar con teclado o dispositivo de apoyo', exact: true }).click()
  await expect(page).toHaveURL(/acceso$/)
})

test('Calibración: contraste, alto contraste y reflow a 320 px y texto 200 %', async ({ page }) => {
  await cameraSetup(page)
  type AxePage = NonNullable<ConstructorParameters<typeof AxeBuilder>[0]>['page']
  for (const high of [false, true]) {
    await page.getByRole('checkbox', { name: 'Alto contraste', exact: true }).setChecked(high)
    expect((await new AxeBuilder({ page: page as unknown as AxePage })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([])
  }
  await page.getByRole('radio', { name: '200 %', exact: true }).check()
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await expect(page.getByRole('checkbox', { name: 'Desplazamiento vertical con la cabeza', exact: true })).toBeVisible()
  await page.screenshot({ path: 'evidencia/10-calibracion-320px.png', fullPage: true })
})
