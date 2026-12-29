import assert from 'node:assert/strict'
import test from 'node:test'
import { avifDownloadName, buildSessionManifest, SESSION_SCHEMA } from '../lib/session-store.ts'
import type { MediaAsset } from '../lib/types.ts'

test('avifDownloadName builds deterministic safe names with optional hash prefix', () => {
  assert.equal(
    avifDownloadName('front', 'pickup', 'AABBCCDDEEFF00112233'),
    'front-pickup-aabbccdd.avif',
  )
  assert.equal(avifDownloadName('wheels', 'return', null), 'wheels-return.avif')
  assert.equal(avifDownloadName('left', 'pickup', 'not-a-hash!'), 'left-pickup.avif')
})

test('buildSessionManifest sorts entries and preserves real SHA-256 digests', () => {
  const assets: MediaAsset[] = [
    {
      id: 'wheels:return',
      side: 'return',
      zoneId: 'wheels',
      fileName: 'w.jpg',
      originalFormat: 'JPG',
      width: 800,
      height: 600,
      sizeBytes: 50000,
      targetFormat: 'avif',
      conversion: 'converted',
      normalizedSizeBytes: 12000,
      sha256: '1111111122222222333333334444444455555555666666667777777788888888',
    },
    {
      id: 'front:pickup',
      side: 'pickup',
      zoneId: 'front',
      fileName: 'f.png',
      originalFormat: 'PNG',
      width: 1200,
      height: 900,
      sizeBytes: 90000,
      targetFormat: 'avif',
      conversion: 'converted',
      normalizedSizeBytes: 18000,
      sha256: 'aaaaaaaa11111111222222223333333344444444555555556666666677777777',
    },
  ]

  const manifest = buildSessionManifest({
    assets,
    video: { name: 'walk.mp4', sizeBytes: 123456, type: 'video/mp4' },
    exportedAt: '2026-12-29T12:00:00.000Z',
  })

  assert.equal(manifest.schema, SESSION_SCHEMA)
  assert.equal(manifest.photoCount, 2)
  assert.equal(manifest.entries[0].zoneId, 'front')
  assert.equal(manifest.entries[0].avifFileName, 'front-pickup-aaaaaaaa.avif')
  assert.equal(manifest.entries[1].zoneId, 'wheels')
  assert.equal(manifest.entries[1].sha256, assets[0].sha256)
  assert.equal(manifest.video?.name, 'walk.mp4')
})
