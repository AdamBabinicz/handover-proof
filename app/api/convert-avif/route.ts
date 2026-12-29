import { NextResponse } from 'next/server'
import {
  ImageNormalizationError,
  normalizeToAvif,
  safeAvifFilename,
} from '@/lib/avif-server'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: 'invalid-form-data', message: 'Expected multipart/form-data upload.' },
      { status: 400 },
    )
  }

  const entry = formData.get('file')
  if (!(entry instanceof File)) {
    return NextResponse.json(
      { error: 'missing-file', message: 'Form field "file" is required.' },
      { status: 400 },
    )
  }

  try {
    const inputBuffer = Buffer.from(await entry.arrayBuffer())
    const result = await normalizeToAvif(inputBuffer)
    const fileName = safeAvifFilename(entry.name)

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/avif',
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Cache-Control': 'no-store',
        'X-Original-Format': result.originalFormat,
        'X-Original-Size': String(result.originalSizeBytes),
        'X-Normalized-Format': 'avif',
        'X-Normalized-Size': String(result.sizeBytes),
        'X-Image-Width': String(result.width),
        'X-Image-Height': String(result.height),
        'X-SHA256': result.sha256,
        'X-Already-Avif': String(result.alreadyAvif),
      },
    })
  } catch (error) {
    if (error instanceof ImageNormalizationError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: error.status },
      )
    }
    return NextResponse.json(
      { error: 'conversion-failed', message: 'Unexpected AVIF conversion error.' },
      { status: 500 },
    )
  }
}
