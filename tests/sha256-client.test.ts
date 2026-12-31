import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import {
  extractHashEntriesFromJson,
  extractHashesFromJson,
  findMatchingHashEntry,
  matchesExpectedHash,
  normalizeHashInput,
  sha256HexBrowser,
} from '../lib/sha256-client.ts'

test('sha256HexBrowser matches node crypto digest byte-for-byte', async () => {
  const bytes = Buffer.from('handoverproof-tamper-check-bytes')
  const expected = createHash('sha256').update(bytes).digest('hex')
  const actual = await sha256HexBrowser(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
  assert.equal(actual, expected)
})

test('extractHashesFromJson pulls unique 64-hex digests from session or report manifests', () => {
  const h1 = 'a'.repeat(64)
  const h2 = 'B'.repeat(64)
  const json = JSON.stringify({
    schema: 'handoverproof.session/v1',
    entries: [
      { sha256: h1, other: 'short' },
      { sha256: h2 },
      { sha256: h1.toUpperCase() },
    ],
  })
  assert.deepEqual(extractHashesFromJson(json), [h1, h2.toLowerCase()])
  assert.deepEqual(extractHashesFromJson('not-json{'), [])
})

test('extractHashEntriesFromJson preserves labels from session manifests and report exports', () => {
  const h1 = '1'.repeat(64)
  const h2 = '2'.repeat(64)
  const sessionJson = JSON.stringify({
    schema: 'handoverproof.session/v1',
    entries: [
      { zoneId: 'front', side: 'pickup', avifFileName: 'front-pickup-11111111.avif', sha256: h1 },
      { zoneId: 'rear', side: 'return', originalFileName: 'rear.jpg', sha256: h2 },
      { zoneId: 'front', side: 'pickup', sha256: h1.toUpperCase() },
    ],
  })
  assert.deepEqual(extractHashEntriesFromJson(sessionJson), [
    { hash: h1, label: 'front-pickup-11111111.avif' },
    { hash: h2, label: 'rear.jpg' },
  ])

  const h3 = '3'.repeat(64)
  const reportJson = JSON.stringify({
    pickup: { hashes: [{ assetName: 'bumper-before.avif', value: h3 }] },
    return: { hashes: [{ assetName: 'bumper-after.avif', value: null }] },
  })
  assert.deepEqual(extractHashEntriesFromJson(reportJson), [
    { hash: h3, label: 'bumper-before.avif' },
  ])
})

test('matchesExpectedHash and findMatchingHashEntry perform strict case-insensitive matching', () => {
  const h1 = '0123456789abcdef'.repeat(4)
  assert.equal(normalizeHashInput('  ' + h1.toUpperCase() + '  '), h1)
  assert.equal(normalizeHashInput('1234'), null)
  assert.equal(matchesExpectedHash(h1.toUpperCase(), [h1]), true)
  assert.equal(matchesExpectedHash('f'.repeat(64), [h1]), false)
  assert.deepEqual(
    findMatchingHashEntry(h1.toUpperCase(), [{ hash: h1, label: 'front-pickup.avif' }]),
    { hash: h1, label: 'front-pickup.avif' },
  )
  assert.equal(
    findMatchingHashEntry('f'.repeat(64), [{ hash: h1, label: 'front-pickup.avif' }]),
    null,
  )
})
