const HEX_64 = /^[0-9a-f]{64}$/i

export interface NamedHashEntry {
  hash: string
  label: string | null
}

export async function sha256HexBrowser(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buffer)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function normalizeHashInput(value: string): string | null {
  const cleaned = value.trim().toLowerCase()
  return HEX_64.test(cleaned) ? cleaned : null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

/**
 * Extracts unique 64-char SHA-256 digests with optional human-readable labels
 * from a session manifest (handoverproof.session/v1), a report JSON export,
 * or any arbitrary JSON structure.
 */
export function extractHashEntriesFromJson(rawJson: string): NamedHashEntry[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch {
    return []
  }

  const byHash = new Map<string, NamedHashEntry>()
  const add = (rawHash: unknown, label: string | null) => {
    if (typeof rawHash !== 'string') return
    const hash = normalizeHashInput(rawHash)
    if (!hash) return
    const existing = byHash.get(hash)
    if (!existing) {
      byHash.set(hash, { hash, label })
      return
    }
    if (!existing.label && label) {
      existing.label = label
    }
  }

  if (isRecord(parsed)) {
    if (Array.isArray(parsed.entries)) {
      for (const entry of parsed.entries) {
        if (!isRecord(entry)) continue
        const zone = nonEmptyString(entry.zoneId)
        const side = nonEmptyString(entry.side)
        const fallbackLabel = zone && side ? `${zone}-${side}` : null
        const label =
          nonEmptyString(entry.avifFileName) ??
          nonEmptyString(entry.originalFileName) ??
          fallbackLabel
        add(entry.sha256, label)
      }
    }

    for (const sideKey of ['pickup', 'return'] as const) {
      const rec = parsed[sideKey]
      if (!isRecord(rec) || !Array.isArray(rec.hashes)) continue
      for (const h of rec.hashes) {
        if (!isRecord(h)) continue
        add(h.value, nonEmptyString(h.assetName))
      }
    }
  }

  const visit = (node: unknown) => {
    if (typeof node === 'string') {
      add(node, null)
      return
    }
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (isRecord(node)) {
      for (const val of Object.values(node)) visit(val)
    }
  }
  visit(parsed)

  return [...byHash.values()]
}

export function extractHashesFromJson(rawJson: string): string[] {
  return extractHashEntriesFromJson(rawJson).map((entry) => entry.hash)
}

export function findMatchingHashEntry(
  actual: string,
  expectedList: readonly NamedHashEntry[],
): NamedHashEntry | null {
  const norm = normalizeHashInput(actual)
  if (!norm) return null
  return expectedList.find((item) => normalizeHashInput(item.hash) === norm) ?? null
}

export function matchesExpectedHash(actual: string, expectedList: readonly string[]): boolean {
  const norm = normalizeHashInput(actual)
  if (!norm) return false
  return expectedList.some((item) => normalizeHashInput(item) === norm)
}
