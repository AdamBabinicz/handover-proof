import { SAMPLE_BASELINE } from './generated/sample-baseline.ts'
import type {
  Finding,
  HandoverRecordMeta,
  HandoverReport,
  SampleCase,
  Severity,
} from './types'

export const REPORT_SCHEMA = 'handoverproof.report/v0-preview'

export function summarizeFindings(
  findings: Finding[],
): Record<Severity, number> {
  const summary: Record<Severity, number> = {
    'new-damage': 0,
    'pre-existing-wear': 0,
    'filtered-noise': 0,
  }
  for (const finding of findings) summary[finding.severity] += 1
  return summary
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1)
}

function recordFor(
  sampleCase: SampleCase,
  side: 'pickup' | 'return',
): HandoverRecordMeta {
  const src = side === 'pickup' ? sampleCase.before.src : sampleCase.after.src
  const prefix = side === 'pickup' ? 'PICKUP' : 'RETURN'
  const baseline = SAMPLE_BASELINE[sampleCase.id]
  const digest = baseline
    ? side === 'pickup'
      ? baseline.beforeSha256
      : baseline.afterSha256
    : null
  return {
    side,
    reference: `${prefix}-${sampleCase.id.toUpperCase()}`,
    capturedAt: null,
    zoneIds: [sampleCase.zoneId],
    mediaCount: 1,
    targetFormat: 'avif',
    hashes: [
      {
        id: `${sampleCase.id}:${side}`,
        assetName: baseName(src),
        algorithm: 'sha256',
        value: digest,
      },
    ],
  }
}

/**
 * Build the report structure for a bundled sample case. Hashes are real SHA-256
 * digests from SAMPLE_BASELINE; timestamps stay null so no evidence metadata is invented.
 */
export function buildSampleReport(sampleCase: SampleCase): HandoverReport {
  return {
    id: `HP-PREVIEW-${sampleCase.id.toUpperCase()}`,
    mode: 'preview',
    caseId: sampleCase.id,
    zoneId: sampleCase.zoneId,
    generatedAt: null,
    pickup: recordFor(sampleCase, 'pickup'),
    return: recordFor(sampleCase, 'return'),
    findings: sampleCase.findings,
    summary: summarizeFindings(sampleCase.findings),
  }
}

export function serializeReport(
  report: HandoverReport,
  locale: string,
): string {
  return `${JSON.stringify(
    {
      schema: REPORT_SCHEMA,
      locale,
      mode: report.mode,
      report,
    },
    null,
    2,
  )}\n`
}
