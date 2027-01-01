import { STAGE } from './stage.ts'
import type { BoundingBox, Severity, Side, SurfaceZoneId } from './types.ts'

export const NEBIUS_BASE_URL = 'https://api.tokenfactory.nebius.com/v1/'
/** Confirm the exact model slug in the Token Factory catalog before enabling live calls. */
export const NEBIUS_MODEL_ID = 'nvidia/nemotron-3.5-super-vl'
export const NEBIUS_MODEL_LABEL = 'NVIDIA Nemotron 3.5 Super VL'
export const NEBIUS_PROVIDER_LABEL = 'Nebius Token Factory'
export const NEBIUS_API_KEY_ENV = 'NEBIUS_API_KEY'
export const NEBIUS_BASE_URL_ENV = 'NEBIUS_BASE_URL'
export const NEBIUS_MODEL_ID_ENV = 'NEBIUS_MODEL_ID'

/** Published Token Factory rates used only to compute cost from measured token usage. */
export const NEBIUS_INPUT_USD_PER_1M = 0.3
export const NEBIUS_OUTPUT_USD_PER_1M = 0.9
export const NEBIUS_REQUEST_TIMEOUT_MS = 30_000

const ALLOWED_SEVERITIES = new Set<Severity>([
  'new-damage',
  'pre-existing-wear',
  'filtered-noise',
])
const ALLOWED_ZONES = new Set<SurfaceZoneId>([
  'front',
  'rear',
  'left',
  'right',
  'wheels',
  'windshield',
])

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

export interface NebiusTokenUsage {
  inputTokens: number
  outputTokens: number
}

export type NebiusPairVerdict = 'comparable' | 'inconclusive'

export interface NebiusParsedPayload {
  verdict: NebiusPairVerdict
  retakeReason: string | null
  findings: NebiusFindingDraft[]
}

export interface NebiusComparisonResult {
  model: string
  verdict: NebiusPairVerdict
  retakeReason: string | null
  findings: NebiusFindingDraft[]
  usage: NebiusTokenUsage | null
  estimatedCostUsd: number | null
  latencyMs: number
}

export interface NebiusVisionClient {
  readonly baseUrl: string
  readonly modelId: string
  compareHandover(input: NebiusHandoverInput): Promise<NebiusComparisonResult>
}

export class NebiusClientError extends Error {
  readonly code: 'not-configured' | 'invalid-input' | 'upstream-error' | 'timeout' | 'invalid-response'
  readonly status: number

  constructor(
    code: NebiusClientError['code'],
    message: string,
    status: number,
  ) {
    super(message)
    this.name = 'NebiusClientError'
    this.code = code
    this.status = status
  }
}

export function isNebiusConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(env[NEBIUS_API_KEY_ENV]?.trim())
}

export function estimateTokenFactoryCostUsd(usage: NebiusTokenUsage | null): number | null {
  if (!usage) return null
  const inputCost = (Math.max(0, usage.inputTokens) / 1_000_000) * NEBIUS_INPUT_USD_PER_1M
  const outputCost = (Math.max(0, usage.outputTokens) / 1_000_000) * NEBIUS_OUTPUT_USD_PER_1M
  return Number((inputCost + outputCost).toFixed(6))
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampStageBox(raw: Partial<BoundingBox>): BoundingBox | null {
  const { x, y, width, height } = raw
  if (
    typeof x !== 'number' || !Number.isFinite(x) ||
    typeof y !== 'number' || !Number.isFinite(y) ||
    typeof width !== 'number' || !Number.isFinite(width) ||
    typeof height !== 'number' || !Number.isFinite(height)
  ) {
    return null
  }
  const cx = Math.round(clamp(x, 0, STAGE.width - 1))
  const cy = Math.round(clamp(y, 0, STAGE.height - 1))
  const cw = Math.round(clamp(width, 1, STAGE.width - cx))
  const ch = Math.round(clamp(height, 1, STAGE.height - cy))
  return { x: cx, y: cy, width: cw, height: ch }
}

function stripJsonFence(text: string): string {
  const trimmed = text.trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  return fenced ? fenced[1].trim() : trimmed
}

/**
 * Strictly validates and normalizes the JSON findings returned by a VL model.
 * Malformed entries are dropped rather than leaking invalid boxes or severities.
 */
export function parseVisionPayload(
  rawContent: string,
  fallbackZoneId: SurfaceZoneId = 'front',
): NebiusParsedPayload {
  let parsed: unknown
  try {
    parsed = JSON.parse(stripJsonFence(rawContent))
  } catch {
    throw new NebiusClientError(
      'invalid-response',
      'Vision model response was not valid JSON.',
      502,
    )
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new NebiusClientError(
      'invalid-response',
      'Vision model JSON must be an object.',
      502,
    )
  }

  const root = parsed as { verdict?: unknown; retakeReason?: unknown; findings?: unknown }
  if (
    root.verdict !== undefined &&
    root.verdict !== 'comparable' &&
    root.verdict !== 'inconclusive'
  ) {
    throw new NebiusClientError(
      'invalid-response',
      'Vision model JSON "verdict" must be "comparable" or "inconclusive".',
      502,
    )
  }
  if (root.verdict === 'inconclusive') {
    const reason = typeof root.retakeReason === 'string' ? root.retakeReason.trim().slice(0, 400) : ''
    return {
      verdict: 'inconclusive',
      retakeReason: reason || null,
      findings: [],
    }
  }

  const list = Array.isArray(root.findings) ? root.findings : null

  if (!list) {
    throw new NebiusClientError(
      'invalid-response',
      'Vision model JSON must contain a "findings" array.',
      502,
    )
  }

  const results: NebiusFindingDraft[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const severity = typeof rec.severity === 'string' && ALLOWED_SEVERITIES.has(rec.severity as Severity)
      ? (rec.severity as Severity)
      : null
    if (!severity) continue

    const zoneCandidate = typeof rec.zoneId === 'string' ? rec.zoneId : fallbackZoneId
    const zoneId = ALLOWED_ZONES.has(zoneCandidate as SurfaceZoneId)
      ? (zoneCandidate as SurfaceZoneId)
      : fallbackZoneId

    const rawBox = rec.box && typeof rec.box === 'object' ? (rec.box as Partial<BoundingBox>) : null
    const box = rawBox ? clampStageBox(rawBox) : null
    if (!box) continue

    const rationale = typeof rec.rationale === 'string' ? rec.rationale.trim().slice(0, 400) : ''
    if (!rationale) continue

    results.push({ severity, zoneId, box, rationale })
  }

  return {
    verdict: 'comparable',
    retakeReason: null,
    findings: results,
  }
}

export function parseVisionResponse(
  rawContent: string,
  fallbackZoneId: SurfaceZoneId = 'front',
): NebiusFindingDraft[] {
  return parseVisionPayload(rawContent, fallbackZoneId).findings
}

function normalizeBaseUrl(raw: string): string {
  return raw.endsWith('/') ? raw : `${raw}/`
}

function buildSystemPrompt(): string {
  return [
    'You are a neutral car-rental handover inspector comparing pickup (before) and return (after) photos.',
    'Ignore harmless lighting changes, shadows, sky reflections, camera angle shifts, and loose dust.',
    'Distinguish strictly between "new-damage" (absent at pickup, new at return), "pre-existing-wear" (present before or normal old wear), and "filtered-noise" (lighting/shadow/reflection/dirt).',
    'Never guess when photos cannot be reliably compared (different vehicle side or corner, photos clearly showing a different zone than the requested zone, insufficient overlap, severe motion blur, heavy glare, or darkness). In that case return {"verdict":"inconclusive","retakeReason":"short neutral reason","findings":[]}.',
    `Otherwise return ONLY valid JSON: {"verdict":"comparable","retakeReason":null,"findings":[{"severity":"new-damage|pre-existing-wear|filtered-noise","zoneId":"front|rear|left|right|wheels|windshield","box":{"x":0,"y":0,"width":100,"height":100},"rationale":"short neutral sentence"}]} using a ${STAGE.width}x${STAGE.height} coordinate space.`,
  ].join(' ')
}

export interface CreateNebiusClientOptions {
  apiKey?: string
  baseUrl?: string
  modelId?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
  env?: Record<string, string | undefined>
}

export function createNebiusClient(
  options: CreateNebiusClientOptions = {},
): NebiusVisionClient {
  const env = options.env ?? process.env
  const apiKey = (options.apiKey ?? env[NEBIUS_API_KEY_ENV] ?? '').trim()
  const baseUrl = normalizeBaseUrl(options.baseUrl ?? env[NEBIUS_BASE_URL_ENV] ?? NEBIUS_BASE_URL)
  const modelId = (options.modelId ?? env[NEBIUS_MODEL_ID_ENV] ?? NEBIUS_MODEL_ID).trim()
  const timeoutMs = options.timeoutMs ?? NEBIUS_REQUEST_TIMEOUT_MS
  const fetchImpl = options.fetchImpl ?? fetch

  return {
    baseUrl,
    modelId,
    async compareHandover(input: NebiusHandoverInput): Promise<NebiusComparisonResult> {
      if (!apiKey) {
        throw new NebiusClientError(
          'not-configured',
          `${NEBIUS_API_KEY_ENV} is not configured on the server.`,
          503,
        )
      }
      if (input.media.length < 2) {
        throw new NebiusClientError(
          'invalid-input',
          'At least one pickup and one return image are required.',
          400,
        )
      }

      const content: Array<Record<string, unknown>> = [
        {
          type: 'text',
          text: `Case: ${input.caseRef}. Zones: ${input.zoneIds.join(', ')}. Compare pickup (before) vs return (after) images in order.`,
        },
      ]

      for (const item of input.media) {
        content.push({
          type: 'text',
          text: `Image side=${item.side} zone=${item.zoneId} sha256=${item.sha256.slice(0, 16)}`,
        })
        content.push({
          type: 'image_url',
          image_url: { url: item.avifUrl },
        })
      }

      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      const started = performance.now()

      try {
        const response = await fetchImpl(`${baseUrl}chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: modelId,
            temperature: 0,
            messages: [
              { role: 'system', content: buildSystemPrompt() },
              { role: 'user', content },
            ],
          }),
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new NebiusClientError(
            'upstream-error',
            `Nebius Token Factory returned HTTP ${response.status}.`,
            response.status === 429 ? 429 : 502,
          )
        }

        const payload = (await response.json()) as {
          model?: string
          choices?: Array<{ message?: { content?: string } }>
          usage?: { prompt_tokens?: number; completion_tokens?: number }
        }
        const rawText = payload.choices?.[0]?.message?.content ?? ''
        const fallbackZone = input.zoneIds[0] ?? 'front'
        const parsedPayload = parseVisionPayload(rawText, fallbackZone)
        const usage: NebiusTokenUsage | null =
          typeof payload.usage?.prompt_tokens === 'number' &&
          typeof payload.usage?.completion_tokens === 'number'
            ? {
                inputTokens: payload.usage.prompt_tokens,
                outputTokens: payload.usage.completion_tokens,
              }
            : null

        return {
          model: payload.model ?? modelId,
          verdict: parsedPayload.verdict,
          retakeReason: parsedPayload.retakeReason,
          findings: parsedPayload.findings,
          usage,
          estimatedCostUsd: estimateTokenFactoryCostUsd(usage),
          latencyMs: Math.round(performance.now() - started),
        }
      } catch (error) {
        if (error instanceof NebiusClientError) throw error
        if (error instanceof Error && error.name === 'AbortError') {
          throw new NebiusClientError(
            'timeout',
            `Nebius Token Factory request timed out after ${timeoutMs} ms.`,
            504,
          )
        }
        throw new NebiusClientError(
          'upstream-error',
          error instanceof Error ? error.message : 'Unexpected Token Factory error.',
          502,
        )
      } finally {
        clearTimeout(timer)
      }
    },
  }
}
