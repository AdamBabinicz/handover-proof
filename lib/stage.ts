/** Shared SVG coordinate space for every comparison stage (4:3). */
export const STAGE = {
  width: 1000,
  height: 750,
  aspectLabel: '4 / 3',
} as const

export const STAGE_CENTER_Y = STAGE.height / 2

export function clampStagePercent(value: number): number {
  if (Number.isNaN(value)) return 50
  return Math.min(100, Math.max(0, value))
}

export interface StageRect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Computes the rendered image rectangle inside a STAGE SVG using
 * preserveAspectRatio="xMidYMid meet" so overlay boxes align for non-4:3 photos.
 */
export function computeContainedRect(
  imgWidth: number | null | undefined,
  imgHeight: number | null | undefined,
  stageWidth: number = STAGE.width,
  stageHeight: number = STAGE.height,
): StageRect {
  if (
    typeof imgWidth !== 'number' || !Number.isFinite(imgWidth) || imgWidth <= 0 ||
    typeof imgHeight !== 'number' || !Number.isFinite(imgHeight) || imgHeight <= 0
  ) {
    return { x: 0, y: 0, width: stageWidth, height: stageHeight }
  }
  const scale = Math.min(stageWidth / imgWidth, stageHeight / imgHeight)
  const width = imgWidth * scale
  const height = imgHeight * scale
  return {
    x: (stageWidth - width) / 2,
    y: (stageHeight - height) / 2,
    width,
    height,
  }
}

export function mapStageBoxToRect(
  box: StageRect,
  rect: StageRect,
  stageWidth: number = STAGE.width,
  stageHeight: number = STAGE.height,
): StageRect {
  return {
    x: rect.x + (box.x / stageWidth) * rect.width,
    y: rect.y + (box.y / stageHeight) * rect.height,
    width: (box.width / stageWidth) * rect.width,
    height: (box.height / stageHeight) * rect.height,
  }
}
