import { STAGE } from './stage.ts'
import type { BoundingBox } from './types.ts'

export interface PixelImageRGBA {
  width: number
  height: number
  /** Tightly packed RGBA byte array (length === width * height * 4). */
  data: Uint8Array | Uint8ClampedArray
}

export interface PixelDiffConfig {
  /** Minimum Euclidean RGB distance (0..441.67) for a pixel to count as changed. */
  colorThreshold: number
  /** Grid resolution used to cluster changed pixels into bounding boxes. */
  gridCols: number
  gridRows: number
  /** Fraction of pixels inside a grid cell that must be changed to mark the cell active. */
  minCellChangedRatio: number
  /** Ignore tiny clusters smaller than this fraction of total grid cells. */
  minRegionCellCount: number
  /** Output coordinate space for bounding boxes. */
  stageWidth: number
  stageHeight: number
}

export const DEFAULT_PIXEL_DIFF_CONFIG: PixelDiffConfig = {
  colorThreshold: 28,
  gridCols: 40,
  gridRows: 30,
  minCellChangedRatio: 0.08,
  minRegionCellCount: 1,
  stageWidth: STAGE.width,
  stageHeight: STAGE.height,
}

export interface PixelDiffRegion extends BoundingBox {
  cellCount: number
  changedPixels: number
}

export interface PixelDiffResult {
  totalPixels: number
  changedPixels: number
  /** Fraction in [0, 1]. */
  changedRatio: number
  /** Average per-channel absolute RGB difference (0..255). */
  meanAbsDelta: number
  /** Connected regions of change projected into stage coordinates. */
  regions: PixelDiffRegion[]
  elapsedMs: number
  config: PixelDiffConfig
}

function assertValidImage(image: PixelImageRGBA, label: string): void {
  if (!Number.isInteger(image.width) || image.width <= 0 || !Number.isInteger(image.height) || image.height <= 0) {
    throw new Error(`${label} image dimensions must be positive integers.`)
  }
  const expectedLength = image.width * image.height * 4
  if (image.data.length !== expectedLength) {
    throw new Error(`${label} RGBA buffer length (${image.data.length}) does not match expected ${expectedLength}.`)
  }
}

function clusterGridCells(
  cellChangedCounts: Uint32Array,
  cellTotalCounts: Uint32Array,
  config: PixelDiffConfig,
): PixelDiffRegion[] {
  const { gridCols, gridRows, minCellChangedRatio, minRegionCellCount, stageWidth, stageHeight } = config
  const cellCount = gridCols * gridRows
  const active = new Uint8Array(cellCount)

  for (let i = 0; i < cellCount; i += 1) {
    const total = cellTotalCounts[i]
    if (total > 0 && cellChangedCounts[i] / total >= minCellChangedRatio) {
      active[i] = 1
    }
  }

  const visited = new Uint8Array(cellCount)
  const regions: PixelDiffRegion[] = []
  const directions = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ]

  for (let row = 0; row < gridRows; row += 1) {
    for (let col = 0; col < gridCols; col += 1) {
      const start = row * gridCols + col
      if (!active[start] || visited[start]) continue

      // Iterative BFS avoids call-stack overflows on dense change masks.
      const queue: number[] = [start]
      visited[start] = 1
      let minCol = col
      let maxCol = col
      let minRow = row
      let maxRow = row
      let regionCells = 0
      let regionChangedPixels = 0

      for (let head = 0; head < queue.length; head += 1) {
        const idx = queue[head]
        const curRow = Math.floor(idx / gridCols)
        const curCol = idx % gridCols
        regionCells += 1
        regionChangedPixels += cellChangedCounts[idx]
        if (curCol < minCol) minCol = curCol
        if (curCol > maxCol) maxCol = curCol
        if (curRow < minRow) minRow = curRow
        if (curRow > maxRow) maxRow = curRow

        for (const [dc, dr] of directions) {
          const nc = curCol + dc
          const nr = curRow + dr
          if (nc < 0 || nc >= gridCols || nr < 0 || nr >= gridRows) continue
          const next = nr * gridCols + nc
          if (active[next] && !visited[next]) {
            visited[next] = 1
            queue.push(next)
          }
        }
      }

      if (regionCells >= minRegionCellCount) {
        const x = Math.round((minCol / gridCols) * stageWidth)
        const y = Math.round((minRow / gridRows) * stageHeight)
        const width = Math.round(((maxCol + 1) / gridCols) * stageWidth) - x
        const height = Math.round(((maxRow + 1) / gridRows) * stageHeight) - y
        regions.push({ x, y, width, height, cellCount: regionCells, changedPixels: regionChangedPixels })
      }
    }
  }

  return regions.sort((a, b) => b.changedPixels - a.changedPixels)
}

/**
 * Deterministic RGB Euclidean pixel diff serving as the naive baseline
 * against vision-language semantic comparison in the benchmark harness.
 */
export function computePixelDiff(
  before: PixelImageRGBA,
  after: PixelImageRGBA,
  overrides: Partial<PixelDiffConfig> = {},
): PixelDiffResult {
  assertValidImage(before, 'Before')
  assertValidImage(after, 'After')
  if (before.width !== after.width || before.height !== after.height) {
    throw new Error(
      `Image dimensions must match (${before.width}x${before.height} vs ${after.width}x${after.height}).`,
    )
  }

  const config: PixelDiffConfig = { ...DEFAULT_PIXEL_DIFF_CONFIG, ...overrides }
  const started = performance.now()
  const { width, height } = before
  const totalPixels = width * height
  const thresholdSq = config.colorThreshold * config.colorThreshold

  const cellTotalCounts = new Uint32Array(config.gridCols * config.gridRows)
  const cellChangedCounts = new Uint32Array(config.gridCols * config.gridRows)

  let changedPixels = 0
  let sumAbsDelta = 0
  const b = before.data
  const a = after.data

  for (let y = 0; y < height; y += 1) {
    const gridRow = Math.min(config.gridRows - 1, Math.floor((y * config.gridRows) / height))
    const rowOffset = gridRow * config.gridCols
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 4
      const dr = a[p] - b[p]
      const dg = a[p + 1] - b[p + 1]
      const db = a[p + 2] - b[p + 2]
      sumAbsDelta += Math.abs(dr) + Math.abs(dg) + Math.abs(db)

      const gridCol = Math.min(config.gridCols - 1, Math.floor((x * config.gridCols) / width))
      const cellIdx = rowOffset + gridCol
      cellTotalCounts[cellIdx] += 1

      if (dr * dr + dg * dg + db * db >= thresholdSq) {
        changedPixels += 1
        cellChangedCounts[cellIdx] += 1
      }
    }
  }

  const regions = clusterGridCells(cellChangedCounts, cellTotalCounts, config)
  const elapsedMs = Math.max(0, performance.now() - started)

  return {
    totalPixels,
    changedPixels,
    changedRatio: changedPixels / totalPixels,
    meanAbsDelta: sumAbsDelta / (totalPixels * 3),
    regions,
    elapsedMs,
    config,
  }
}
