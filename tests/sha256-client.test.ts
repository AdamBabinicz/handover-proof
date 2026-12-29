import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import {
  extractHashesFromJson,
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

test('matchesExpectedHash performs strict case-insensitive 64-hex matching', () => {
  const h1 = '0123456789abcdef'.repeat(4)
  assert.equal(normalizeHashInput('  ' + h1.toUpperCase() + '  '), h1)
  assert.equal(normalizeHashInput('1234'), null)
  assert.equal(matchesExpectedHash(h1.toUpperCase(), [h1]), true)
  assert.equal(matchesExpectedHash('f'.repeat(64), [h1]), false)
})
