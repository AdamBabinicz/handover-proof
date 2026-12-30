import assert from 'node:assert/strict'
import test from 'node:test'
import {
  QUALITY_BLUR_LAPLACIAN_VAR,
  QUALITY_BRIGHT_MEAN,
  QUALITY_DARK_MEAN,
  assessRgbaQuality,
} from '../lib/image-quality.ts'

function fillSolid(width: number, height: number, r: number, g: number, b: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let i = 0; i < width * height; i += 1) {
    const o = i * 4
    data[o] = r
    data[o + 1] = g
    data[o + 2] = b
    data[o + 3] = 255
  }
  return data
}

function makeChecker(width: number, height: number, low: number, high: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const v = (x + y) % 2 === 0 ? low : high
      const o = (y * width + x) * 4
      data[o] = v
      data[o + 1] = v
      data[o + 2] = v
      data[o + 3] = 255
    }
  }
  return data
}

test('flags flat smooth mid-tone frame as blurry only', () => {
  const result = assessRgbaQuality(fillSolid(24, 24, 128, 128, 128), 24, 24)
  assert.equal(result.meanLuma, 128)
  assert.equal(result.sharpness, 0)
  assert.deepEqual(result.issues, ['blurry'])
})

test('accepts crisp mid-tone checkerboard with zero issues', () => {
  const result = assessRgbaQuality(makeChecker(24, 24, 96, 160), 24, 24)
  assert.ok(result.sharpness >= QUALITY_BLUR_LAPLACIAN_VAR)
  assert.ok(result.meanLuma >= QUALITY_DARK_MEAN && result.meanLuma <= QUALITY_BRIGHT_MEAN)
  assert.deepEqual(result.issues, [])
})

test('flags dark image as too-dark and blurry', () => {
  const result = assessRgbaQuality(fillSolid(16, 16, 18, 18, 18), 16, 16)
  assert.ok(result.meanLuma < QUALITY_DARK_MEAN)
  assert.deepEqual(result.issues, ['too-dark', 'blurry'])
})

test('flags overexposed image as overexposed and blurry', () => {
  const result = assessRgbaQuality(fillSolid(16, 16, 245, 245, 245), 16, 16)
  assert.ok(result.meanLuma > QUALITY_BRIGHT_MEAN)
  assert.deepEqual(result.issues, ['overexposed', 'blurry'])
})

test('rejects invalid dimensions and mismatched RGBA buffer lengths', () => {
  assert.throws(() => assessRgbaQuality(new Uint8ClampedArray(16), 2, 2))
  assert.throws(() => assessRgbaQuality(new Uint8ClampedArray(10), 4, 4))
})
