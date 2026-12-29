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
