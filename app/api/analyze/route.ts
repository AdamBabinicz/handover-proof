import { NextResponse } from 'next/server'
import sharp from 'sharp'
import { sha256Hex } from '@/lib/avif-server'
import {
  createNebiusClient,
  isNebiusConfigured,
  NEBIUS_API_KEY_ENV,
  NebiusClientError,
} from '@/lib/nebius-client'
import type { SurfaceZoneId } from '@/lib/types'

export const runtime = 'nodejs'

const MAX_DATA_URL_CHARS = 2 * 1024 * 1024
const HEX_64_PATTERN = /^[0-9a-f]{64}$/i
const IMAGE_DATA_URL_PATTERN = /^data:image\/(avif|jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/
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

async function isValidImageBuffer(
  buffer: Buffer,
  declaredSubtype: string,
): Promise<boolean> {
  if (buffer.length === 0) return false
  try {
    const meta = await sharp(buffer, {
      failOn: 'error',
      limitInputPixels: 64_000_000,
    }).metadata()
    const format = meta.format?.toLowerCase() ?? ''
    if (!meta.width || !meta.height) return false
    if (declaredSubtype === 'avif') {
      return format === 'avif' || (format === 'heif' && meta.compression === 'av1')
    }
    return format === declaredSubtype
  } catch {
    return false
  }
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
    afterDataUrl.length > MAX_DATA_URL_CHARS
  ) {
    return NextResponse.json(
      {
        error: 'payload-too-large',
        message: 'Each image data URL must be 2 MB or smaller (about 1.5 MB raw image).',
      },
      { status: 413 },
    )
  }
  const beforeMatch = IMAGE_DATA_URL_PATTERN.exec(beforeDataUrl)
  const afterMatch = IMAGE_DATA_URL_PATTERN.exec(afterDataUrl)
  if (!beforeMatch || !afterMatch) {
    return NextResponse.json(
      {
        error: 'invalid-media',
        message: 'Both beforeDataUrl and afterDataUrl must be base64 data URLs (avif/jpeg/png/webp).',
      },
      { status: 400 },
    )
  }

  const caseRef = (typeof body.caseRef === 'string' ? body.caseRef.trim() : '').slice(0, 64) || 'live-case'
  const beforeBuf = Buffer.from(beforeMatch[2], 'base64')
  const afterBuf = Buffer.from(afterMatch[2], 'base64')
  const [beforeValid, afterValid] = await Promise.all([
    isValidImageBuffer(beforeBuf, beforeMatch[1]),
    isValidImageBuffer(afterBuf, afterMatch[1]),
  ])
  if (!beforeValid || !afterValid) {
    return NextResponse.json(
      {
        error: 'invalid-media',
        message: 'Decoded image bytes are invalid or do not match the declared image format.',
      },
      { status: 400 },
    )
  }

  const beforeSha256 = sha256Hex(beforeBuf)
  const afterSha256 = sha256Hex(afterBuf)
  const clientBeforeSha = typeof body.beforeSha256 === 'string' ? body.beforeSha256.trim().toLowerCase() : ''
  const clientAfterSha = typeof body.afterSha256 === 'string' ? body.afterSha256.trim().toLowerCase() : ''
  if (
    (clientBeforeSha && (!HEX_64_PATTERN.test(clientBeforeSha) || clientBeforeSha !== beforeSha256)) ||
    (clientAfterSha && (!HEX_64_PATTERN.test(clientAfterSha) || clientAfterSha !== afterSha256))
  ) {
    return NextResponse.json(
      {
        error: 'hash-mismatch',
        message: 'Provided SHA-256 does not match decoded image bytes.',
      },
      { status: 400 },
    )
  }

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
