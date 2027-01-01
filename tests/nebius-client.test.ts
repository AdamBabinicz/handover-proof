import assert from 'node:assert/strict'
import test from 'node:test'
import {
  clampStageBox,
  createNebiusClient,
  estimateTokenFactoryCostUsd,
  isNebiusConfigured,
  NEBIUS_MODEL_ID,
  NebiusClientError,
  parseVisionPayload,
  parseVisionResponse,
} from '../lib/nebius-client.ts'
import { STAGE } from '../lib/stage.ts'

test('isNebiusConfigured fails closed for missing or blank API keys', () => {
  assert.equal(isNebiusConfigured({}), false)
  assert.equal(isNebiusConfigured({ NEBIUS_API_KEY: '   ' }), false)
  assert.equal(isNebiusConfigured({ NEBIUS_API_KEY: 'test-token' }), true)
})

test('clampStageBox keeps overlay geometry inside STAGE bounds', () => {
  const clamped = clampStageBox({ x: -20, y: 700, width: 500, height: 200 })
  assert.deepEqual(clamped, { x: 0, y: 700, width: 500, height: STAGE.height - 700 })
  assert.equal(clampStageBox({ x: Number.NaN, y: 10, width: 20, height: 20 }), null)
})

test('parseVisionResponse handles fenced JSON, filters bad rows, and enforces bounds', () => {
  const raw = [
    '```json',
    JSON.stringify({
      findings: [
        {
          severity: 'new-damage',
          zoneId: 'front',
          box: { x: 120, y: 160, width: 250, height: 200 },
          rationale: 'Fresh linear scratch absent at pickup.',
        },
        {
          severity: 'invented-severity',
          zoneId: 'front',
          box: { x: 10, y: 10, width: 10, height: 10 },
          rationale: 'Should be dropped.',
        },
        {
          severity: 'filtered-noise',
          zoneId: 'unknown-zone',
          box: { x: -5, y: 50, width: 1200, height: 50 },
          rationale: 'Hard shadow across lower panel.',
        },
      ],
    }),
    '```',
  ].join('\n')

  const parsed = parseVisionResponse(raw, 'right')
  assert.equal(parsed.length, 2)
  assert.equal(parsed[0].severity, 'new-damage')
  assert.equal(parsed[1].zoneId, 'right')
  assert.deepEqual(parsed[1].box, { x: 0, y: 50, width: STAGE.width, height: 50 })

  assert.throws(
    () => parseVisionResponse('not json at all'),
    (err: unknown) => err instanceof NebiusClientError && err.code === 'invalid-response',
  )
})

test('createNebiusClient calls Token Factory chat/completions and computes cost from usage', async () => {
  let seenUrl = ''
  let seenAuth = ''
  let seenBody: Record<string, unknown> = {}

  const client = createNebiusClient({
    apiKey: 'nb-test-secret',
    baseUrl: 'https://api.tokenfactory.nebius.com/v1',
    fetchImpl: async (input, init) => {
      seenUrl = String(input)
      seenAuth = String((init?.headers as Record<string, string>).Authorization)
      seenBody = JSON.parse(String(init?.body))
      return new Response(
        JSON.stringify({
          model: NEBIUS_MODEL_ID,
          choices: [
            {
              message: {
                content: JSON.stringify({
                  findings: [
                    {
                      severity: 'pre-existing-wear',
                      zoneId: 'wheels',
                      box: { x: 580, y: 480, width: 140, height: 140 },
                      rationale: 'Minor rim scuff visible on both captures.',
                    },
                  ],
                }),
              },
            },
          ],
          usage: { prompt_tokens: 2000, completion_tokens: 150 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    },
  })

  const result = await client.compareHandover({
    caseRef: 'HP-TEST-01',
    zoneIds: ['wheels'],
    media: [
      { side: 'pickup', zoneId: 'wheels', avifUrl: 'data:image/avif;base64,AAAA', sha256: 'a'.repeat(64) },
      { side: 'return', zoneId: 'wheels', avifUrl: 'data:image/avif;base64,BBBB', sha256: 'b'.repeat(64) },
    ],
  })

  assert.equal(seenUrl, 'https://api.tokenfactory.nebius.com/v1/chat/completions')
  assert.equal(seenAuth, 'Bearer nb-test-secret')
  assert.equal(seenBody.model, NEBIUS_MODEL_ID)
  assert.equal(result.verdict, 'comparable')
  assert.equal(result.retakeReason, null)
  assert.equal(result.findings.length, 1)
  assert.equal(result.usage?.inputTokens, 2000)
  assert.equal(result.estimatedCostUsd, estimateTokenFactoryCostUsd(result.usage))
  assert.equal(result.estimatedCostUsd, 0.000735)
})

test('createNebiusClient fails closed without API key and rejects upstream errors honestly', async () => {
  const unconfigured = createNebiusClient({ apiKey: '', env: {} })
  await assert.rejects(
    () =>
      unconfigured.compareHandover({
        caseRef: 'HP-0',
        zoneIds: ['front'],
        media: [
          { side: 'pickup', zoneId: 'front', avifUrl: 'data:image/avif;base64,AA', sha256: '0' },
          { side: 'return', zoneId: 'front', avifUrl: 'data:image/avif;base64,BB', sha256: '1' },
        ],
      }),
    (err: unknown) => err instanceof NebiusClientError && err.code === 'not-configured' && err.status === 503,
  )

  const failing = createNebiusClient({
    apiKey: 'key',
    fetchImpl: async () => new Response('rate limit', { status: 429 }),
  })
  await assert.rejects(
    () =>
      failing.compareHandover({
        caseRef: 'HP-1',
        zoneIds: ['front'],
        media: [
          { side: 'pickup', zoneId: 'front', avifUrl: 'data:image/avif;base64,AA', sha256: '0' },
          { side: 'return', zoneId: 'front', avifUrl: 'data:image/avif;base64,BB', sha256: '1' },
        ],
      }),
    (err: unknown) => err instanceof NebiusClientError && err.code === 'upstream-error' && err.status === 429,
  )
})

test('parseVisionPayload handles inconclusive verdict and drops speculative findings', () => {
  const payload = parseVisionPayload(
    JSON.stringify({
      verdict: 'inconclusive',
      retakeReason: 'Different vehicle corners and severe motion blur.',
      findings: [
        {
          severity: 'new-damage',
          zoneId: 'front',
          box: { x: 10, y: 10, width: 50, height: 50 },
          rationale: 'Should be discarded.',
        },
      ],
    }),
    'front',
  )
  assert.equal(payload.verdict, 'inconclusive')
  assert.equal(payload.retakeReason, 'Different vehicle corners and severe motion blur.')
  assert.deepEqual(payload.findings, [])

  const comparable = parseVisionPayload(JSON.stringify({ findings: [] }), 'front')
  assert.equal(comparable.verdict, 'comparable')
  assert.equal(comparable.retakeReason, null)

  const explicitComparable = parseVisionPayload(
    JSON.stringify({ verdict: 'comparable', findings: [] }),
    'front',
  )
  assert.equal(explicitComparable.verdict, 'comparable')

  assert.throws(
    () => parseVisionPayload(JSON.stringify({ verdict: 'maybe', findings: [] }), 'front'),
    (err: unknown) => err instanceof NebiusClientError && err.code === 'invalid-response',
  )
})
