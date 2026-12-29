import type { Finding, Severity } from './types'

export const SEVERITY_ORDER: Severity[] = [
  'new-damage',
  'pre-existing-wear',
  'filtered-noise',
]

const SEVERITY_PREFIX: Record<Severity, string> = {
  'new-damage': 'D',
  'pre-existing-wear': 'W',
  'filtered-noise': 'N',
}

/** Stable short codes (D1, W1, N1 …) shared by overlay chips and the findings list. */
export function buildFindingCodes(findings: Finding[]): Map<string, string> {
  const counters: Record<Severity, number> = {
    'new-damage': 0,
    'pre-existing-wear': 0,
    'filtered-noise': 0,
  }
  const codes = new Map<string, string>()
  for (const finding of findings) {
    counters[finding.severity] += 1
    codes.set(finding.id, `${SEVERITY_PREFIX[finding.severity]}${counters[finding.severity]}`)
  }
  return codes
}

export function groupFindings(findings: Finding[]): Record<Severity, Finding[]> {
  const groups: Record<Severity, Finding[]> = {
    'new-damage': [],
    'pre-existing-wear': [],
    'filtered-noise': [],
  }
  for (const finding of findings) groups[finding.severity].push(finding)
  return groups
}
