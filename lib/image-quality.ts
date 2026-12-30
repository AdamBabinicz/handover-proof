export type ImageQualityIssue = 'too-dark' | 'overexposed' | 'blurry'

export interface ImageQualityReport {
  meanLuma: number
  sharpness: number
  issues: ImageQualityIssue[]
}

export const QUALITY_DARK_MEAN = 45
export const QUALITY_BRIGHT_MEAN = 220
export const QUALITY_BLUR_LAPLACIAN_VAR = 55
export const QUALITY_MAX_SAMPLE_SIDE = 320

function roundOne(value: number): number {
  return Math.round(value * 10) / 10
}

export function assessRgbaQuality(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
): ImageQualityReport {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 3) {
    throw new Error('Image dimensions must be integers >= 3 for quality analysis.')
  }
  if (rgba.length !== width * height * 4) {
    throw new Error('RGBA buffer length does not match width * height * 4.')
  }

  const pixelCount = width * height
  const gray = new Float32Array(pixelCount)
  let lumaSum = 0

  for (let i = 0; i < pixelCount; i += 1) {
    const offset = i * 4
    const luma = 0.299 * rgba[offset] + 0.587 * rgba[offset + 1] + 0.114 * rgba[offset + 2]
    gray[i] = luma
    lumaSum += luma
  }

  const meanLumaRaw = lumaSum / pixelCount

  let lapSum = 0
  let lapSumSq = 0
  let interiorCount = 0

  for (let y = 1; y < height - 1; y += 1) {
    const row = y * width
    for (let x = 1; x < width - 1; x += 1) {
      const idx = row + x
      const lap =
        -4 * gray[idx] +
        gray[idx - 1] +
        gray[idx + 1] +
        gray[idx - width] +
        gray[idx + width]
      lapSum += lap
      lapSumSq += lap * lap
      interiorCount += 1
    }
  }

  const lapMean = lapSum / interiorCount
  const sharpnessRaw = Math.max(0, lapSumSq / interiorCount - lapMean * lapMean)

  const issues: ImageQualityIssue[] = []
  if (meanLumaRaw < QUALITY_DARK_MEAN) issues.push('too-dark')
  if (meanLumaRaw > QUALITY_BRIGHT_MEAN) issues.push('overexposed')
  if (sharpnessRaw < QUALITY_BLUR_LAPLACIAN_VAR) issues.push('blurry')

  return {
    meanLuma: roundOne(meanLumaRaw),
    sharpness: roundOne(sharpnessRaw),
    issues,
  }
}

export async function assessImageQualityBlob(
  blob: Blob,
): Promise<ImageQualityReport | null> {
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
    return null
  }
  let bitmap: ImageBitmap | null = null
  try {
    bitmap = await createImageBitmap(blob)
    const longest = Math.max(bitmap.width, bitmap.height)
    if (longest < 3) return null
    const scale = longest > QUALITY_MAX_SAMPLE_SIDE ? QUALITY_MAX_SAMPLE_SIDE / longest : 1
    const targetW = Math.max(3, Math.round(bitmap.width * scale))
    const targetH = Math.max(3, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(bitmap, 0, 0, targetW, targetH)
    const imageData = ctx.getImageData(0, 0, targetW, targetH)
    return assessRgbaQuality(imageData.data, targetW, targetH)
  } catch {
    return null
  } finally {
    bitmap?.close()
  }
}
