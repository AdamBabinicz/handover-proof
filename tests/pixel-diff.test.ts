import assert from 'node:assert/strict'
import test from 'node:test'
import { computePixelDiff } from '../lib/pixel-diff.ts'
import { STAGE } from '../lib/stage.ts'

function solidRgba(width: number, height: number, r: number, g: number, b: number): Uint8Array {
  const data = new Uint8Array(width * height * 4)
  for (let i = 0; i < width * height; i += 1) {
    const p = i * 4
    data[p] = r
    data[p + 1] = g
    data[p + 2] = b
    data[p + 3] = 255
  }
  return data
}

function paintRect(data: Uint8Array, width: number, x0: number, y0: number, rw: number, rh: number, r: number, g: number, b: number) {
  for (let y = y0; y < y0 + rh; y += 1) {
    for (let x = x0; x < x0 + rw; x += 1) {
      const p = (y * width + x) * 4
      data[p] = r
      data[p + 1] = g
      data[p + 2] = b
    }
  }
}

test('identical images produce zero change and no regions', () => {
  const before = { width: 200, height: 150, data: solidRgba(200, 150, 140, 150, 160) }
  const after = { width: 200, height: 150, data: new Uint8Array(before.data) }

  const result = computePixelDiff(before, after)
  assert.equal(result.changedPixels, 0)
  assert.equal(result.changedRatio, 0)
  assert.equal(result.meanAbsDelta, 0)
  assert.deepEqual(result.regions, [])
  assert.ok(result.elapsedMs >= 0)
})

test('detects a localized scratch and projects bounding box into STAGE coordinates', () => {
  const width = 200
  const height = 150
  const before = { width, height, data: solidRgba(width, height, 120, 130, 140) }
  const afterData = new Uint8Array(before.data)
  // Paint a high-contrast mark in the bottom-right quadrant.
  paintRect(afterData, width, 120, 90, 40, 30, 20, 20, 25)
  const after = { width, height, data: afterData }

  const result = computePixelDiff(before, after)
  assert.equal(result.changedPixels, 40 * 30)
  assert.equal(result.regions.length, 1)

  const region = result.regions[0]
  assert.ok(region.x >= 550 && region.x <= 620, `unexpected x: ${region.x}`)
  assert.ok(region.y >= 420 && region.y <= 470, `unexpected y: ${region.y}`)
  assert.ok(region.x + region.width <= STAGE.width)
  assert.ok(region.y + region.height <= STAGE.height)
  assert.equal(region.changedPixels, 40 * 30)
})

test('global lighting shift triggers naive pixel diff false positives', () => {
  const before = { width: 100, height: 100, data: solidRgba(100, 100, 100, 100, 100) }
  const after = { width: 100, height: 100, data: solidRgba(100, 100, 130, 130, 130) }

  const result = computePixelDiff(before, after)
  assert.equal(result.changedRatio, 1)
  assert.equal(result.regions.length, 1)
  assert.equal(result.regions[0].x, 0)
  assert.equal(result.regions[0].y, 0)
  assert.equal(result.regions[0].width, STAGE.width)
  assert.equal(result.regions[0].height, STAGE.height)
})

test('throws clear errors on mismatched dimensions or corrupted RGBA buffers', () => {
  const a = { width: 10, height: 10, data: solidRgba(10, 10, 0, 0, 0) }
  const b = { width: 12, height: 10, data: solidRgba(12, 10, 0, 0, 0) }
  assert.throws(() => computePixelDiff(a, b), /dimensions must match/)

  const bad = { width: 10, height: 10, data: new Uint8Array(12) }
  assert.throws(() => computePixelDiff(a, bad), /RGBA buffer length/)
})
