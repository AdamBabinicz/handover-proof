import type { BoundingBox, Severity, Side, SurfaceZoneId } from './types'

export const NEBIUS_BASE_URL = 'https://api.tokenfactory.nebius.com/v1/'
/** Confirm the exact model slug in the Token Factory catalog before enabling live calls. */
export const NEBIUS_MODEL_ID = 'nvidia/nemotron-3.5-super-vl'
export const NEBIUS_MODEL_LABEL = 'NVIDIA Nemotron 3.5 Super VL'
export const NEBIUS_PROVIDER_LABEL = 'Nebius Token Factory'
export const NEBIUS_API_KEY_ENV = 'NEBIUS_API_KEY'

export interface NebiusMediaRef {
  side: Side
  zoneId: SurfaceZoneId
  avifUrl: string
  sha256: string
}

export interface NebiusHandoverInput {
  caseRef: string
  zoneIds: SurfaceZoneId[]
  media: NebiusMediaRef[]
}

export interface NebiusFindingDraft {
  severity: Severity
  zoneId: SurfaceZoneId
  box: BoundingBox
  rationale: string
}

export interface NebiusComparisonResult {
  model: string
  findings: NebiusFindingDraft[]
  usage: {
    inputTokens: number
    outputTokens: number
  } | null
}

/**
 * Server-side seam for direct calls to Nebius Token Factory. The UI never
 * imports an implementation of this; it only reads isNebiusConfigured() to
 * label preview vs live status honestly.
 */
export interface NebiusVisionClient {
  readonly baseUrl: string
  readonly modelId: string
  compareHandover(input: NebiusHandoverInput): Promise<NebiusComparisonResult>
}

export function isNebiusConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(env[NEBIUS_API_KEY_ENV])
}

/**
 * Stub until API keys and the AVIF conversion endpoint exist. It throws on
 * purpose so no caller can mistake preview mode for a working live analysis.
 */
export function createNebiusClient(): NebiusVisionClient {
  return {
    baseUrl: NEBIUS_BASE_URL,
    modelId: NEBIUS_MODEL_ID,
    async compareHandover() {
      throw new Error(
        `Nebius client is not implemented in preview mode. Wire compareHandover to ${NEBIUS_BASE_URL} with ${NEBIUS_MODEL_ID} once ${NEBIUS_API_KEY_ENV} is configured.`,
      )
    },
  }
}
