import type { BoundingBox } from './types'

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDimensions(
  width: number | null,
  height: number | null,
  fallback: string,
): string {
  if (width === null || height === null) return fallback
  return `${width} × ${height}`
}

export function formatBox(box: BoundingBox): string {
  return `${Math.round(box.x)}, ${Math.round(box.y)} · ${Math.round(box.width)}×${Math.round(box.height)}`
}
