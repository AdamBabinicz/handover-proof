import { createHash } from 'node:crypto'
import sharp, { type Metadata } from 'sharp'

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024
export const MAX_IMAGE_DIMENSION = 1600
export const AVIF_QUALITY = 65
export const AVIF_EFFORT = 4

const ALLOWED_SHARP_FORMATS = new Set(['jpeg', 'png', 'webp', 'heif', 'avif'])

export class ImageNormalizationError extends Error {
  readonly code: 'empty-file' | 'file-too-large' | 'unsupported-format' | 'invalid-image'
  readonly status: number

  constructor(
    code: ImageNormalizationError['code'],
    message: string,
    status: number,
  ) {
    super(message)
    this.name = 'ImageNormalizationError'
    this.code = code
    this.status = status
  }
}

export interface NormalizedAvifResult {
  buffer: Buffer
  sha256: string
  originalFormat: string
  originalSizeBytes: number
  sizeBytes: number
  width: number
  height: number
  alreadyAvif: boolean
}

export function sha256Hex(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex')
}

export function safeAvifFilename(originalName: string): string {
  const base = originalName.replace(/\.[^.]+$/, '')
  const cleaned = base.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64)
  return `${cleaned || 'photo'}.avif`
}

export async function normalizeToAvif(input: Buffer): Promise<NormalizedAvifResult> {
  if (input.length === 0) {
    throw new ImageNormalizationError('empty-file', 'Uploaded file is empty.', 400)
  }
  if (input.length > MAX_UPLOAD_BYTES) {
    throw new ImageNormalizationError(
      'file-too-large',
      `Uploaded file exceeds the ${MAX_UPLOAD_BYTES} byte limit.`,
      413,
    )
  }

  let metadata: Metadata
  try {
    metadata = await sharp(input, { failOn: 'error', limitInputPixels: 64_000_000 }).metadata()
  } catch {
    throw new ImageNormalizationError(
      'invalid-image',
      'File could not be decoded as a supported image.',
      415,
    )
  }

  const format = metadata.format?.toLowerCase() ?? ''
  if (!ALLOWED_SHARP_FORMATS.has(format)) {
    throw new ImageNormalizationError(
      'unsupported-format',
      `Format "${format || 'unknown'}" is not allowed.`,
      415,
    )
  }

  const rawWidth = metadata.width ?? 0
  const rawHeight = metadata.height ?? 0
  const needsResize = rawWidth > MAX_IMAGE_DIMENSION || rawHeight > MAX_IMAGE_DIMENSION
  const needsRotate = Boolean(metadata.orientation && metadata.orientation !== 1)

  const isAvif = format === 'avif' || (format === 'heif' && metadata.compression === 'av1')
  if (isAvif && !needsResize && !needsRotate && rawWidth > 0 && rawHeight > 0) {
    return {
      buffer: input,
      sha256: sha256Hex(input),
      originalFormat: 'AVIF',
      originalSizeBytes: input.length,
      sizeBytes: input.length,
      width: rawWidth,
      height: rawHeight,
      alreadyAvif: true,
    }
  }

  try {
    const { data, info } = await sharp(input, { failOn: 'error', limitInputPixels: 64_000_000 })
      .rotate()
      .resize({
        width: MAX_IMAGE_DIMENSION,
        height: MAX_IMAGE_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .avif({ quality: AVIF_QUALITY, effort: AVIF_EFFORT })
      .toBuffer({ resolveWithObject: true })

    return {
      buffer: data,
      sha256: sha256Hex(data),
      originalFormat: isAvif ? 'AVIF' : format === 'jpeg' ? 'JPG' : format === 'heif' ? 'HEIC' : format.toUpperCase(),
      originalSizeBytes: input.length,
      sizeBytes: data.length,
      width: info.width,
      height: info.height,
      alreadyAvif: false,
    }
  } catch {
    throw new ImageNormalizationError(
      'invalid-image',
      'Image could not be normalized to AVIF by the server encoder.',
      415,
    )
  }
}
