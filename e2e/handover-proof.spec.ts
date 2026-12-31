import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import sharp from 'sharp'

function sha256(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex')
}

test('redirects / to /en and keeps EN/PL routes + theme toggle + zero inline styles', async ({ page }) => {
  const routes = [
    ['/en', '/pl'],
    ['/en/inspect', '/pl/inspekcja'],
    ['/en/compare', '/pl/porownanie'],
    ['/en/report', '/pl/raport'],
    ['/en/benchmark', '/pl/benchmark'],
  ] as const

  await page.goto('/')
  await expect(page).toHaveURL(/\/en\/?$/)

  for (const [enPath, plPath] of routes) {
    await page.goto(enPath)
    await expect(page.locator('h1')).toBeVisible()
    const inlineSamples = await page.locator('header [style], main [style], footer [style]').evaluateAll((els) =>
      els
        .filter((el) => {
          if (el.closest('next-route-announcer')) return false
          const style = (el.getAttribute('style') ?? '').replace(/\s+/g, '')
          if (el.tagName === 'IMG' && (style === 'color:transparent' || style === 'color:transparent;')) return false
          return true
        })
        .map((el) => `${el.tagName} class="${el.getAttribute('class') ?? ''}" style="${el.getAttribute('style') ?? ''}"`),
    )
    expect(inlineSamples, `inline styles found on ${enPath}`).toEqual([])

    await page.getByRole('link', { name: 'Polski', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${plPath}(?:\\?|$)`))
    await expect(page.locator('h1')).toBeVisible()
  }

  const toggle = page.getByRole('button', { name: /ciemny motyw|jasny motyw/i })
  const beforeTheme = await page.locator('html').evaluate((el) => `${el.className}|${el.getAttribute('data-theme') ?? ''}`)
  await toggle.click()
  const afterTheme = await page.locator('html').evaluate((el) => `${el.className}|${el.getAttribute('data-theme') ?? ''}`)
  expect(afterTheme).not.toBe(beforeTheme)

  const res404 = await page.goto('/pl/nie-ma-takiej-strony')
  expect(res404?.status()).toBe(404)
})

test('uploads PNG pair on /en/inspect, normalizes to AVIF with SHA-256, and surfaces honest 503 on analyze', async ({ page }) => {
  const pickupPng = await sharp({
    create: { width: 120, height: 90, channels: 4, background: { r: 24, g: 52, b: 84, alpha: 1 } },
  }).png().toBuffer()
  const returnPng = await sharp({
    create: { width: 120, height: 90, channels: 4, background: { r: 180, g: 40, b: 40, alpha: 1 } },
  }).png().toBuffer()

  await page.goto('/en/inspect')
  const imageInputs = page.locator('input[type="file"][accept*="image/png"]')
  await expect(imageInputs).toHaveCount(2)

  const conv1 = page.waitForResponse((r) => r.url().includes('/api/convert-avif') && r.request().method() === 'POST')
  await imageInputs.nth(0).setInputFiles({ name: 'pickup.png', mimeType: 'image/png', buffer: pickupPng })
  const res1 = await conv1
  expect(res1.status()).toBe(200)
  const sha1 = res1.headers()['x-sha256']
  expect(sha1).toMatch(/^[0-9a-f]{64}$/)

  const conv2 = page.waitForResponse((r) => r.url().includes('/api/convert-avif') && r.request().method() === 'POST')
  await imageInputs.nth(1).setInputFiles({ name: 'return.png', mimeType: 'image/png', buffer: returnPng })
  const res2 = await conv2
  expect(res2.status()).toBe(200)
  const sha2 = res2.headers()['x-sha256']
  expect(sha2).toMatch(/^[0-9a-f]{64}$/)

  await expect(page.getByText('Converted to AVIF')).toHaveCount(2)
  await expect(page.getByText(sha1!.slice(0, 12))).toBeVisible()

  const analyzeResPromise = page.waitForResponse((r) => r.url().includes('/api/analyze') && r.request().method() === 'POST')
  await page.getByRole('button', { name: 'Analyze active zone' }).click()
  const analyzeRes = await analyzeResPromise
  expect(analyzeRes.status()).toBe(503)
  await expect(page.getByText('Live analysis unavailable (HTTP 503).')).toBeVisible()
})

test('report exposes verified disk SHA-256 digests and benchmark shows measured naive baseline', async ({ page }) => {
  const beforeSha = sha256(await readFile('public/samples/bumper-before.avif'))
  const afterSha = sha256(await readFile('public/samples/bumper-after.avif'))

  await page.goto('/en/report?case=front-bumper-scratch')
  const reportText = await page.locator('main').innerText()
  expect(reportText).toContain(beforeSha)
  expect(reportText).toContain(afterSha)

  await page.goto('/en/benchmark')
  const benchText = await page.locator('main').innerText()
  expect(benchText).toContain('10.72%')
  expect(benchText).toContain('15.54%')
  expect(benchText).toContain('4.35%')
  expect(benchText.toLowerCase()).toContain('awaiting')
})

test('API routes enforce honest status and reject invalid uploads', async ({ request }) => {
  const statusRes = await request.get('/api/status')
  expect(statusRes.status()).toBe(200)
  const statusJson = await statusRes.json()
  expect(statusJson.nebiusConfigured).toBe(false)
  expect(statusJson).not.toHaveProperty('apiKey')

  const analyzeRes = await request.post('/api/analyze', { data: {} })
  expect(analyzeRes.status()).toBe(503)
  const analyzeJson = await analyzeRes.json()
  expect(analyzeJson.error).toBe('nebius-not-configured')

  const spoofRes = await request.post('/api/convert-avif', {
    multipart: {
      file: { name: 'fake.png', mimeType: 'image/png', buffer: Buffer.from('not-an-image') },
    },
  })
  expect([400, 415]).toContain(spoofRes.status())
})

test('serves all 6 Open Graph tags and valid og-image.png on EN and PL pages', async ({ page, request }) => {
  const ogImg = await request.get('/og-image.png')
  expect(ogImg.status()).toBe(200)
  expect(ogImg.headers()['content-type']).toContain('image/png')

  for (const url of ['/en', '/pl']) {
    await page.goto(url)
    for (const prop of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:site_name']) {
      const val = await page.locator(`meta[property="${prop}"]`).getAttribute('content')
      expect(val && val.trim().length > 0, `missing ${prop} on ${url}`).toBe(true)
    }
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(ogImage).toMatch(/\/og-image\.png$/)
  }
})

test('serves favicon suite and web manifest', async ({ request }) => {
  for (const [path, typePart] of [
    ['/favicon.ico', 'icon'],
    ['/icon.svg', 'svg'],
    ['/icon-light-32x32.png', 'image/png'],
    ['/icon-dark-32x32.png', 'image/png'],
    ['/apple-icon.png', 'image/png'],
    ['/icon-192.png', 'image/png'],
    ['/icon-512.png', 'image/png'],
    ['/manifest.webmanifest', 'json'],
  ] as const) {
    const res = await request.get(path)
    expect(res.status(), `${path} status`).toBe(200)
    expect((res.headers()['content-type'] ?? '').toLowerCase(), `${path} type`).toContain(typePart)
  }
})

test('sets security headers on HTML responses', async ({ request }) => {
  const res = await request.get('/en')
  expect(res.status()).toBe(200)
  const h = res.headers()
  expect(h['x-content-type-options']).toBe('nosniff')
  expect(h['x-frame-options']).toBe('DENY')
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(h['cross-origin-opener-policy']).toBe('same-origin')
})

test('serves robots.txt and localized sitemap.xml', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(await robots.text()).toContain('/sitemap.xml')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  const xml = await sitemap.text()
  expect(xml).toContain('/en/inspect')
  expect(xml).toContain('/pl/inspekcja')
})

test('persists converted AVIF slot across reload, exports manifest JSON, and clears cleanly', async ({ page }) => {
  const png = await sharp({
    create: { width: 100, height: 80, channels: 4, background: { r: 30, g: 120, b: 90, alpha: 1 } },
  }).png().toBuffer()

  await page.goto('/en/inspect')
  const convPromise = page.waitForResponse((r) => r.url().includes('/api/convert-avif') && r.request().method() === 'POST')
  await page.locator('input[type="file"][accept*="image/png"]').nth(0).setInputFiles({
    name: 'persist.png',
    mimeType: 'image/png',
    buffer: png,
  })
  const convRes = await convPromise
  expect(convRes.status()).toBe(200)
  const expectedSha = convRes.headers()['x-sha256']!
  expect(expectedSha).toMatch(/^[0-9a-f]{64}$/)

  await expect(page.getByText('Converted to AVIF')).toBeVisible()
  await page.waitForTimeout(300)

  await page.reload()
  await expect(page.getByText('Converted to AVIF')).toBeVisible()
  await expect(page.getByText(expectedSha.slice(0, 12))).toBeVisible()

  const dlPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download manifest (JSON)' }).click()
  const download = await dlPromise
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk))
  const manifest = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  expect(manifest.schema).toBe('handoverproof.session/v1')
  expect(manifest.photoCount).toBe(1)
  expect(manifest.entries[0].sha256).toBe(expectedSha)

  await page.getByRole('button', { name: 'Clear session' }).click()
  await expect(page.getByText('No photos added yet.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('No photos added yet.')).toBeVisible()
})

test('verifies authentic sample AVIF and flags a 1-byte tampered copy on /en/report', async ({ page }) => {
  const original = await readFile('public/samples/bumper-before.avif')
  const tampered = Buffer.from(original)
  tampered[tampered.length - 1] ^= 0xff

  await page.goto('/en/report?case=front-bumper-scratch')
  const verifierInput = page.locator('#verify-target-file')

  await verifierInput.setInputFiles({ name: 'bumper-before.avif', mimeType: 'image/avif', buffer: original })
  await expect(page.getByText(/Integrity verified/i)).toBeVisible()

  await verifierInput.setInputFiles({ name: 'bumper-tampered.avif', mimeType: 'image/avif', buffer: tampered })
  await expect(page.getByText(/Hash mismatch/i)).toBeVisible()
})

test('shows interactive before/after slider and side-by-side mode on /en/inspect once both photos exist', async ({ page }) => {
  await page.goto('/en/inspect')
  const imageInputs = page.locator('input[type="file"][accept*="image"]')
  await imageInputs.nth(0).setInputFiles('public/samples/bumper-before.avif')
  await imageInputs.nth(1).setInputFiles('public/samples/bumper-after.avif')

  const slider = page.getByLabel('Before and after wipe position')
  await expect(slider).toBeVisible()
  await slider.fill('25')
  await expect(slider).toHaveValue('25')

  await page.getByRole('button', { name: 'Side by side' }).click()
  await expect(page.getByRole('button', { name: 'Side by side' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('header [style], main [style], footer [style]')).toHaveCount(0)
})

test('keeps all navigation links inside 360x800 mobile viewport with no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  for (const path of ['/pl', '/en']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

    const links = page.locator('header nav a')
    const count = await links.count()
    expect(count).toBe(5)
    for (let i = 0; i < count; i++) {
      const box = await links.nth(i).boundingBox()
      expect(box).not.toBeNull()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(360.5)
    }
  }
})

test('serves camera=(self) policy and opens camera capture dialog cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const res = await page.goto('/pl/inspekcja')
  const policy = res?.headers()['permissions-policy'] ?? ''
  expect(policy).toContain('camera=(self)')
  expect(policy).toContain('microphone=()')
  expect(policy).toContain('geolocation=()')

  await page.goto('/en/inspect')
  const openButtons = page.getByRole('button', { name: 'Open camera' })
  await expect(openButtons).toHaveCount(2)
  await expect(page.getByText('Pickup guide')).toHaveCount(0)

  await openButtons.first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'Camera capture' })).toBeVisible()
  await expect(page.locator('header [style], main [style], footer [style]')).toHaveCount(0)
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  const imageInputs = page.locator('input[type="file"][accept*="image"]')
  await imageInputs.nth(0).setInputFiles('public/samples/bumper-before.avif')
  await expect(page.getByText('Pickup guide')).toBeVisible()
})

test('batch-verifies multiple files and switches to saved IndexedDB session digests on /en/report', async ({ page }) => {
  const original = await readFile('public/samples/bumper-before.avif')
  const tampered = Buffer.from(original)
  tampered[tampered.length - 1] ^= 0xff

  await page.goto('/en/inspect')
  const imageInputs = page.locator('input[type="file"][accept*="image"]')
  await imageInputs.nth(0).setInputFiles('public/samples/bumper-before.avif')
  await expect(page.getByText('Pickup guide')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download manifest (JSON)' })).toBeEnabled()

  await page.goto('/en/report?case=door-panel-shadow-noise')
  const useSessionBtn = page.getByRole('button', { name: /Use local session \(1\)/i })
  await expect(useSessionBtn).toBeVisible()
  await useSessionBtn.click()
  await expect(page.getByText(/Using local session digests \(1\)/i)).toBeVisible()

  const verifierInput = page.locator('#verify-target-file')
  await verifierInput.setInputFiles([
    { name: 'uploaded-copy.avif', mimeType: 'image/avif', buffer: original },
    { name: 'tampered-copy.avif', mimeType: 'image/avif', buffer: tampered },
  ])

  const summary = page.locator('[aria-labelledby="integrity-verifier-title"]').getByRole('alert')
  await expect(summary).toContainText(/1 of 2 files verified/i)
  await expect(summary).toContainText('uploaded-copy.avif')
  await expect(summary).toContainText('tampered-copy.avif')
  await expect(summary).toContainText('front-pickup-')

  await page.getByRole('button', { name: 'Back to report' }).click()
  await expect(page.getByText(/Using active report digests/i)).toBeVisible()
})
