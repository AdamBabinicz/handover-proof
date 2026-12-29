import type { ConversionState, MediaAsset, Side, SurfaceZoneId } from './types'

export const TARGET_FORMAT = 'avif' as const
export const IMAGE_PIPELINE_ENDPOINT = '/api/convert-avif'

export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.avif'] as const
export const ACCEPTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/avif',
] as const
export const ACCEPTED_IMAGE_ACCEPT_ATTR = [...ACCEPTED_IMAGE_MIME_TYPES, ...ACCEPTED_IMAGE_EXTENSIONS].join(',')
export const ACCEPTED_VIDEO_ACCEPT_ATTR = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm'

const FORMAT_LABELS: Record<string, string> = {
  jpg: 'JPG',
  jpeg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  heic: 'HEIC',
  heif: 'HEIC',
  avif: 'AVIF',
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.')
  return dot === -1 ? '' : fileName.slice(dot + 1).toLowerCase()
}

export function normalizeFormat(input: { name: string; type: string }): string {
  const fromName = FORMAT_LABELS[extensionOf(input.name)]
  if (fromName) return fromName
  const subtype = input.type.split('/')[1]?.toLowerCase() ?? ''
  return FORMAT_LABELS[subtype] ?? (subtype ? subtype.toUpperCase() : 'UNKNOWN')
}

export function isAcceptedImage(file: { name: string; type: string }): boolean {
  if ((ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) return true
  const ext = `.${extensionOf(file.name)}`
  return (ACCEPTED_IMAGE_EXTENSIONS as readonly string[]).includes(ext)
}

export function isAcceptedVideo(file: { name: string; type: string }): boolean {
  if (file.type.startsWith('video/')) return true
  const ext = `.${extensionOf(file.name)}`
  return ['.mp4', '.mov', '.webm'].includes(ext)
}

export function conversionStateFor(format: string): ConversionState {
  return format === 'AVIF' ? 'already-avif' : 'local-preview'
}

export interface MediaAssetInput {
  file: { name: string; size: number; type: string }
  side: Side
  zoneId: SurfaceZoneId
  width: number | null
  height: number | null
  id: string
}

export function buildMediaAsset(input: MediaAssetInput): MediaAsset {
  const format = normalizeFormat(input.file)
  return {
    id: input.id,
    side: input.side,
    zoneId: input.zoneId,
    fileName: input.file.name,
    originalFormat: format,
    width: input.width,
    height: input.height,
    sizeBytes: input.file.size,
    targetFormat: TARGET_FORMAT,
    conversion: conversionStateFor(format),
    normalizedSizeBytes: null,
    sha256: null,
  }
}

export interface LocalPreview {
  /** Object URL for the browser preview, or null when the browser cannot decode the format (e.g. HEIC). */
  previewUrl: string | null
  width: number | null
  height: number | null
}

/** Read dimensions and a local object URL for an uploaded image, without any network call. */
export function readImagePreview(file: File): Promise<LocalPreview> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const probe = new Image()
    probe.onload = () => {
      resolve({
        previewUrl: objectUrl,
        width: probe.naturalWidth || null,
        height: probe.naturalHeight || null,
      })
    }
    probe.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve({ previewUrl: null, width: null, height: null })
    }
    probe.src = objectUrl
  })
}

export function revokePreviewUrl(previewUrl: string | null | undefined): void {
  if (previewUrl) URL.revokeObjectURL(previewUrl)
}

export interface AvifConversionRequest {
  asset: MediaAsset
  source: Blob
}

export interface AvifConversionResult {
  status: 'pending-endpoint' | 'converted' | 'already-avif' | 'failed'
  endpoint: string
  href: string | null
  sha256: string | null
  width: number | null
  height: number | null
  normalizedSizeBytes: number | null
  errorMessage?: string
}

/**
 * Send uploaded image bytes to /api/convert-avif for real sharp normalization
 * and server-side SHA-256 hashing. Falls back honestly with status="failed".
 */
export async function requestAvifConversion(
  request: AvifConversionRequest,
): Promise<AvifConversionResult> {
  const form = new FormData()
  form.append('file', request.source, request.asset.fileName)

  try {
    const response = await fetch(IMAGE_PIPELINE_ENDPOINT, {
      method: 'POST',
      body: form,
    })

    if (!response.ok) {
      let message = `HTTP ${response.status}`
      try {
        const body = (await response.json()) as { message?: string }
        if (body.message) message = body.message
      } catch {
        // Keep status message fallback
      }
      return {
        status: 'failed',
        endpoint: IMAGE_PIPELINE_ENDPOINT,
        href: null,
        sha256: null,
        width: null,
        height: null,
        normalizedSizeBytes: null,
        errorMessage: message,
      }
    }

    const avifBlob = await response.blob()
    const href = URL.createObjectURL(avifBlob)
    const sha256 = response.headers.get('X-SHA256')
    const width = Number(response.headers.get('X-Image-Width')) || null
    const height = Number(response.headers.get('X-Image-Height')) || null
    const normalizedSizeBytes =
      Number(response.headers.get('X-Normalized-Size')) || avifBlob.size
    const alreadyAvif = response.headers.get('X-Already-Avif') === 'true'

    return {
      status: alreadyAvif ? 'already-avif' : 'converted',
      endpoint: IMAGE_PIPELINE_ENDPOINT,
      href,
      sha256,
      width,
      height,
      normalizedSizeBytes,
    }
  } catch (error) {
    return {
      status: 'failed',
      endpoint: IMAGE_PIPELINE_ENDPOINT,
      href: null,
      sha256: null,
      width: null,
      height: null,
      normalizedSizeBytes: null,
      errorMessage: error instanceof Error ? error.message : 'Network error',
    }
  }
}
