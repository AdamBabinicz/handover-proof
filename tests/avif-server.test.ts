import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import test from 'node:test'
import sharp, { type Metadata } from 'sharp'
import {
  ImageNormalizationError,
  MAX_IMAGE_DIMENSION,
  normalizeToAvif,
  safeAvifFilename,
} from '../lib/avif-server.ts'

function assertIsGenuineAvif(buffer: Buffer, meta: Metadata) {
  assert.ok(meta.format === 'heif' && meta.compression === 'av1', `${meta.format}/${meta.compression}`)
  assert.equal(buffer.subarray(4, 8).toString('ascii'), 'ftyp')
  assert.ok(buffer.subarray(8, 32).includes(Buffer.from('avif')) || buffer.subarray(8, 32).includes(Buffer.from('avis')))
}
async function makeImageBuffer(format: 'png' | 'jpeg' | 'webp', width: number, height: number) {
  const base = sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 180, g: 190, b: 205 },
    },
  })
  return base[format]().toBuffer()
}

test('normalizes PNG, JPEG and WebP inputs to genuine AVIF with matching SHA-256', async () => {
  for (const format of ['png', 'jpeg', 'webp'] as const) {
    const source = await makeImageBuffer(format, 320, 200)
    const result = await normalizeToAvif(source)

    assert.equal(result.alreadyAvif, false)
    assert.equal(result.width, 320)
    assert.equal(result.height, 200)
    assert.equal(result.originalSizeBytes, source.length)
    assert.equal(result.sizeBytes, result.buffer.length)
    assert.equal(result.originalFormat, format === 'jpeg' ? 'JPG' : format.toUpperCase())

    const decodedMeta = await sharp(result.buffer).metadata()
    assertIsGenuineAvif(result.buffer, decodedMeta)

    const expectedSha = createHash('sha256').update(result.buffer).digest('hex')
    assert.equal(result.sha256, expectedSha)
    assert.match(result.sha256, /^[0-9a-f]{64}$/)
  }
})

test('resizes oversized images inside MAX_IMAGE_DIMENSION while keeping aspect ratio', async () => {
  const wide = await makeImageBuffer('jpeg', 2400, 1200)
  const result = await normalizeToAvif(wide)

  assert.equal(result.width, MAX_IMAGE_DIMENSION)
  assert.equal(result.height, MAX_IMAGE_DIMENSION / 2)
  assertIsGenuineAvif(result.buffer, await sharp(result.buffer).metadata())
})

test('preserves already-compact AVIF sample bytes and computes exact SHA-256', async () => {
  const sample = await readFile('public/samples/bumper-before.avif')
  const result = await normalizeToAvif(sample)

  assert.equal(result.alreadyAvif, true)
  assert.equal(result.originalFormat, 'AVIF')
  assert.deepEqual(result.buffer, sample)
  assert.equal(result.sha256, createHash('sha256').update(sample).digest('hex'))
})

test('rejects empty files, spoofed text files and SVG uploads', async () => {
  await assert.rejects(
    () => normalizeToAvif(Buffer.alloc(0)),
    (err: unknown) => err instanceof ImageNormalizationError && err.status === 400 && err.code === 'empty-file',
  )

  await assert.rejects(
    () => normalizeToAvif(Buffer.from('<html>not a jpeg</html>')),
    (err: unknown) => err instanceof ImageNormalizationError && err.status === 415,
  )

  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>')
  await assert.rejects(
    () => normalizeToAvif(svg),
    (err: unknown) => err instanceof ImageNormalizationError && err.status === 415 && err.code === 'unsupported-format',
  )
})

test('sanitizes filenames into safe .avif names', () => {
  assert.equal(safeAvifFilename('My Car (Front).JPG'), 'My-Car-Front.avif')
  assert.equal(safeAvifFilename('../../../weird.png'), 'weird.avif')
  assert.equal(safeAvifFilename('....'), 'photo.avif')
})
