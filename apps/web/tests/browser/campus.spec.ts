import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function checkViewport(page: Page) {
  const viewport = page.getByRole('region', { name: 'Campus viewport' })
  await expect(viewport.locator('[data-render-status="ready"]')).toBeVisible()
  const canvas = viewport.locator('canvas')
  await expect(canvas).toBeVisible()
  const metrics = await canvas.evaluate((element: HTMLCanvasElement) => {
    const context = element.getContext('webgl2')
    const rect = element.getBoundingClientRect()
    return { webgl: context !== null && !context.isContextLost(), width: rect.width, height: rect.height }
  })
  expect(metrics.webgl).toBe(true)
  expect(metrics.width).toBeGreaterThan(240)
  expect(metrics.height).toBeGreaterThan(240)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  return metrics
}

test('renders the desktop preview and responds to resize and camera selection', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Knowledge Campus' })).toBeVisible()
  const wide = await checkViewport(page)
  await page.screenshot({ path: testInfo.outputPath('campus-desktop.png') })

  const canvas = page.locator('canvas')
  const overview = await canvas.screenshot()
  const camera = page.getByLabel('Camera target')
  await camera.focus()
  await page.keyboard.press('End')
  await expect(camera).toHaveValue('compete')
  await expect(page.locator('.map-point[data-selected="true"]')).toHaveCount(1)
  await expect.poll(async () => (await canvas.screenshot()).equals(overview)).toBe(false)
  await camera.selectOption('overview')

  await page.setViewportSize({ width: 820, height: 700 })
  await expect.poll(() => canvas.evaluate((element) => element.getBoundingClientRect().width)).toBeLessThan(820)
  expect((await checkViewport(page)).width).toBeLessThan(wide.width)
  expect(errors).toEqual([])
})

test('renders at mobile portrait size and applies the low graphics preset', async ({ browser }, testInfo) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await checkViewport(page)
    await expect(page.locator('[data-reduced-motion="true"]')).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath('campus-mobile.png'), scale: 'css' })
    await page.getByLabel('Graphics').selectOption('low')
    await checkViewport(page)
    expect(await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => (
      canvas.getContext('webgl2')?.getContextAttributes()?.antialias
    ))).toBe(false)
  } finally {
    await context.close()
  }
})

test('shows an accessible recovery control when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    let allowWebGL = false
    window.addEventListener('enable-test-webgl', () => { allowWebGL = true }, { once: true })
    HTMLCanvasElement.prototype.getContext = new Proxy(getContext, {
      apply(target, canvas, args) {
        if (!allowWebGL && String(args[0]).startsWith('webgl')) return null
        return Reflect.apply(target, canvas, args)
      },
    })
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('WebGL 2')
  const retry = page.getByRole('button', { name: 'Retry 3D view' })
  await page.evaluate(() => window.dispatchEvent(new Event('enable-test-webgl')))
  await retry.focus()
  await page.keyboard.press('Enter')
  await checkViewport(page)
  await expect(page.getByRole('alert')).toHaveCount(0)
})
