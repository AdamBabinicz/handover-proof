import { NextResponse } from 'next/server'
import {
  isNebiusConfigured,
  NEBIUS_BASE_URL,
  NEBIUS_BASE_URL_ENV,
  NEBIUS_MODEL_ID,
  NEBIUS_MODEL_ID_ENV,
  NEBIUS_MODEL_LABEL,
  NEBIUS_PROVIDER_LABEL,
} from '@/lib/nebius-client'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const baseUrl = (process.env[NEBIUS_BASE_URL_ENV] ?? NEBIUS_BASE_URL).trim()
  const modelId = (process.env[NEBIUS_MODEL_ID_ENV] ?? NEBIUS_MODEL_ID).trim()

  return NextResponse.json({
    nebiusConfigured: isNebiusConfigured(),
    modelId,
    modelLabel: NEBIUS_MODEL_LABEL,
    providerLabel: NEBIUS_PROVIDER_LABEL,
    baseUrl,
  })
}
