import assert from 'node:assert/strict'
import test from 'node:test'
import { computeContainedRect, mapStageBoxToRect, STAGE } from '../lib/stage.ts'

test('computeContainedRect fills full STAGE for 4:3 images', () => {
  const rect = computeContainedRect(1152, 864)
  assert.deepEqual(rect, { x: 0, y: 0, width: STAGE.width, height: STAGE.height })
  const box = { x: 100, y: 150, width: 200, height: 120 }
  assert.deepEqual(mapStageBoxToRect(box, rect), box)
})

test('computeContainedRect letterboxes 16:9 photos vertically', () => {
  const rect = computeContainedRect(1600, 900)
  assert.deepEqual(rect, { x: 0, y: 93.75, width: 1000, height: 562.5 })
  const mapped = mapStageBoxToRect({ x: 0, y: 0, width: 1000, height: 750 }, rect)
  assert.deepEqual(mapped, rect)
})

test('computeContainedRect pillarboxes portrait 3:4 photos horizontally', () => {
  const rect = computeContainedRect(900, 1200)
  assert.deepEqual(rect, { x: 218.75, y: 0, width: 562.5, height: 750 })
  const mapped = mapStageBoxToRect({ x: 500, y: 0, width: 500, height: 750 }, rect)
  assert.deepEqual(mapped, { x: 500, y: 0, width: 281.25, height: 750 })
})

test('computeContainedRect falls back to full STAGE for missing dimensions', () => {
  assert.deepEqual(computeContainedRect(null, 800), { x: 0, y: 0, width: STAGE.width, height: STAGE.height })
  assert.deepEqual(computeContainedRect(0, -10), { x: 0, y: 0, width: STAGE.width, height: STAGE.height })
})
