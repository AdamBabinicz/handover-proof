const HEX_64 = /^[0-9a-f]{64}$/i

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

/**
 * Extracts 64-char SHA-256 digests from either a session manifest
 * (handoverproof.session/v1) or a report JSON export.
 */
export function extractHashesFromJson(rawJson: string): string[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch {
    return []
  }

  const found = new Set<string>()
  const visit = (node: unknown) => {
    if (typeof node === 'string') {
      const h = normalizeHashInput(node)
      if (h) found.add(h)
      return
    }
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (node && typeof node === 'object') {
      for (const val of Object.values(node)) visit(val)
    }
  }
  visit(parsed)
  return [...found]
}

export function matchesExpectedHash(actual: string, expectedList: readonly string[]): boolean {
  const norm = normalizeHashInput(actual)
  if (!norm) return false
  return expectedList.some((item) => normalizeHashInput(item) === norm)
}
