import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { sha256Hex } from '../lib/avif-server.ts'
import { BASELINE_SUMMARY, SAMPLE_BASELINE } from '../lib/generated/sample-baseline.ts'
import { buildSampleReport } from '../lib/report.ts'
import type { SampleCase } from '../lib/types.ts'

const FILE_MAP: Record<string, { before: string; after: string }> = {
  'front-bumper-scratch': {
    before: 'public/samples/bumper-before.avif',
    after: 'public/samples/bumper-after.avif',
  },
  'door-panel-shadow-noise': {
    before: 'public/samples/door-before.avif',
    after: 'public/samples/door-after.avif',
  },
  'alloy-wheel-curb-mark': {
    before: 'public/samples/wheel-before.avif',
    after: 'public/samples/wheel-after.avif',
  },
}

test('sample-baseline SHA-256 digests match bundled .avif files byte-for-byte', async () => {
  const ids = Object.keys(FILE_MAP)
  assert.equal(BASELINE_SUMMARY.pairCount, ids.length)

  for (const id of ids) {
    const entry = SAMPLE_BASELINE[id]
    assert.ok(entry, `missing baseline entry for ${id}`)
    const beforeBuf = await readFile(FILE_MAP[id].before)
    const afterBuf = await readFile(FILE_MAP[id].after)

    assert.equal(entry.beforeSha256, sha256Hex(beforeBuf))
    assert.equal(entry.afterSha256, sha256Hex(afterBuf))
    assert.equal(entry.beforeBytes, beforeBuf.length)
    assert.equal(entry.afterBytes, afterBuf.length)
    assert.ok(entry.changedPct >= 0 && entry.changedPct <= 100)
    assert.ok(entry.elapsedMs >= 0)
  }
})

test('buildSampleReport attaches real verified SHA-256 digests instead of null placeholders', () => {
  const sample: SampleCase = {
    id: 'front-bumper-scratch',
    zoneId: 'front',
    featuredSeverity: 'new-damage',
    before: { src: '/samples/bumper-before.avif', width: 1152, height: 864, format: 'avif' },
    after: { src: '/samples/bumper-after.avif', width: 1152, height: 864, format: 'avif' },
    findings: [],
  }
  const report = buildSampleReport(sample)
  const expected = SAMPLE_BASELINE['front-bumper-scratch']

  assert.equal(report.pickup.hashes[0].value, expected.beforeSha256)
  assert.equal(report.return.hashes[0].value, expected.afterSha256)
  assert.match(report.pickup.hashes[0].value ?? '', /^[0-9a-f]{64}$/)
  assert.match(report.return.hashes[0].value ?? '', /^[0-9a-f]{64}$/)
})
