import { NextResponse } from 'next/server'
import {
  createNebiusClient,
  isNebiusConfigured,
  NEBIUS_API_KEY_ENV,
  NebiusClientError,
} from '@/lib/nebius-client'
import type { SurfaceZoneId } from '@/lib/types'

export const runtime = 'nodejs'

const MAX_DATA_URL_CHARS = 8 * 1024 * 1024
const IMAGE_DATA_URL_PATTERN = /^data:image\/(?:avif|jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/
const ALLOWED_ZONES = new Set<SurfaceZoneId>([
  'front',
  'rear',
  'left',
  'right',
  'wheels',
  'windshield',
])

interface AnalyzeRequestBody {
  caseRef?: string
  zoneId?: string
  beforeDataUrl?: string
  afterDataUrl?: string
  beforeSha256?: string
  afterSha256?: string
}

export async function POST(request: Request) {
  if (!isNebiusConfigured()) {
    return NextResponse.json(
      {
        error: 'nebius-not-configured',
        configured: false,
        message: `${NEBIUS_API_KEY_ENV} is not set on the server. Add it to .env.local or deployment secrets to enable live Nemotron 3.5 Super VL analysis.`,
      },
      { status: 503 },
    )
  }

  let body: AnalyzeRequestBody
  try {
    body = (await request.json()) as AnalyzeRequestBody
  } catch {
    return NextResponse.json(
      { error: 'invalid-json', message: 'Expected a valid JSON request body.' },
      { status: 400 },
    )
  }

  const zoneId =
    typeof body.zoneId === 'string' && ALLOWED_ZONES.has(body.zoneId as SurfaceZoneId)
      ? (body.zoneId as SurfaceZoneId)
      : null
  const beforeDataUrl = typeof body.beforeDataUrl === 'string' ? body.beforeDataUrl.trim() : ''
  const afterDataUrl = typeof body.afterDataUrl === 'string' ? body.afterDataUrl.trim() : ''

  if (!zoneId) {
    return NextResponse.json(
      { error: 'invalid-zone', message: 'A valid vehicle zoneId is required.' },
      { status: 400 },
    )
  }
  if (
    beforeDataUrl.length > MAX_DATA_URL_CHARS ||
    afterDataUrl.length > MAX_DATA_URL_CHARS ||
    !IMAGE_DATA_URL_PATTERN.test(beforeDataUrl) ||
    !IMAGE_DATA_URL_PATTERN.test(afterDataUrl)
  ) {
    return NextResponse.json(
      {
        error: 'invalid-media',
        message: 'Both beforeDataUrl and afterDataUrl must be base64 data URLs (avif/jpeg/png/webp).',
      },
      { status: 400 },
    )
  }

  const caseRef = (typeof body.caseRef === 'string' ? body.caseRef.trim() : '').slice(0, 64) || 'live-case'
  const beforeSha256 = typeof body.beforeSha256 === 'string' ? body.beforeSha256.trim().slice(0, 64) : 'unspecified'
  const afterSha256 = typeof body.afterSha256 === 'string' ? body.afterSha256.trim().slice(0, 64) : 'unspecified'

  try {
    const client = createNebiusClient()
    const result = await client.compareHandover({
      caseRef,
      zoneIds: [zoneId],
      media: [
        { side: 'pickup', zoneId, avifUrl: beforeDataUrl, sha256: beforeSha256 },
        { side: 'return', zoneId, avifUrl: afterDataUrl, sha256: afterSha256 },
      ],
    })
    return NextResponse.json({ ok: true, result }, { status: 200 })
  } catch (error) {
    if (error instanceof NebiusClientError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: error.status },
      )
    }
    return NextResponse.json(
      { error: 'analyze-failed', message: 'Unexpected analysis error.' },
      { status: 500 },
    )
  }
}
