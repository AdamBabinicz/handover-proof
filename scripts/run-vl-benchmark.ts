import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { sha256Hex } from '../lib/avif-server.ts'
import { createNebiusClient, isNebiusConfigured, NEBIUS_API_KEY_ENV } from '../lib/nebius-client.ts'
import type { SurfaceZoneId } from '../lib/types.ts'

const SAMPLE_PAIRS: ReadonlyArray<{
  id: string
  zoneId: SurfaceZoneId
  before: string
  after: string
}> = [
  {
    id: 'front-bumper-scratch',
    zoneId: 'front',
    before: 'public/samples/bumper-before.avif',
    after: 'public/samples/bumper-after.avif',
  },
  {
    id: 'door-panel-shadow-noise',
    zoneId: 'right',
    before: 'public/samples/door-before.avif',
    after: 'public/samples/door-after.avif',
  },
  {
    id: 'alloy-wheel-curb-mark',
    zoneId: 'wheels',
    before: 'public/samples/wheel-before.avif',
    after: 'public/samples/wheel-after.avif',
  },
]

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

async function main() {
  if (!isNebiusConfigured()) {
    console.error(`${NEBIUS_API_KEY_ENV} is not set. Aborting without writing placeholder metrics.`)
    process.exit(1)
  }

  const client = createNebiusClient()
  const runs = []

  for (const pair of SAMPLE_PAIRS) {
    const beforeBuf = await readFile(path.resolve(pair.before))
    const afterBuf = await readFile(path.resolve(pair.after))
    const beforeSha256 = sha256Hex(beforeBuf)
    const afterSha256 = sha256Hex(afterBuf)

    const result = await client.compareHandover({
      caseRef: pair.id,
      zoneIds: [pair.zoneId],
      media: [
        {
          side: 'pickup',
          zoneId: pair.zoneId,
          avifUrl: `data:image/avif;base64,${beforeBuf.toString('base64')}`,
          sha256: beforeSha256,
        },
        {
          side: 'return',
          zoneId: pair.zoneId,
          avifUrl: `data:image/avif;base64,${afterBuf.toString('base64')}`,
          sha256: afterSha256,
        },
      ],
    })

    runs.push({
      pairId: pair.id,
      zoneId: pair.zoneId,
      beforeSha256,
      afterSha256,
      model: result.model,
      verdict: result.verdict,
      retakeReason: result.retakeReason,
      latencyMs: result.latencyMs,
      usage: result.usage,
      estimatedCostUsd: result.estimatedCostUsd,
      findingsCount: result.findings.length,
      countsBySeverity: {
        'new-damage': result.findings.filter((f) => f.severity === 'new-damage').length,
        'pre-existing-wear': result.findings.filter((f) => f.severity === 'pre-existing-wear').length,
        'filtered-noise': result.findings.filter((f) => f.severity === 'filtered-noise').length,
      },
      findings: result.findings,
    })
  }

  const latencies = runs.map((r) => r.latencyMs)
  const costs = runs.map((r) => r.estimatedCostUsd).filter((c): c is number => typeof c === 'number')
  const report = {
    generatedAt: new Date().toISOString(),
    modelId: client.modelId,
    baseUrl: client.baseUrl,
    pairCount: runs.length,
    inconclusiveCount: runs.filter((r) => r.verdict === 'inconclusive').length,
    medianLatencyMs: Math.round(median(latencies)),
    totalCostUsd: costs.length === runs.length ? Number(costs.reduce((a, b) => a + b, 0).toFixed(6)) : null,
    runs,
  }

  await writeFile(path.resolve('lib/generated/vl-benchmark.json'), JSON.stringify(report, null, 2) + '\n', 'utf-8')
  console.log('VL_BENCHMARK_OK', report.modelId, `median=${report.medianLatencyMs}ms`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
