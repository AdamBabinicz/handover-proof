'use client'

import type { PointerEvent } from 'react'
import { useId, useRef, useState } from 'react'
import { severityStyles } from '@/components/shared/severity'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { clampStagePercent, computeContainedRect, mapStageBoxToRect, STAGE, STAGE_CENTER_Y } from '@/lib/stage'
import type { Severity } from '@/lib/types'
import { cn } from '@/lib/utils'

interface OverlayBox {
  severity: Severity
  box: { x: number; y: number; width: number; height: number }
  rationale: string
}

interface ZoneCompareSliderProps {
  beforeUrl: string
  afterUrl: string
  afterWidth?: number | null
  afterHeight?: number | null
  zoneLabel: string
  dictionary: LocaleDictionary
  findings?: OverlayBox[]
}

type ViewMode = 'slider' | 'side-by-side'

export function ZoneCompareSlider({
  beforeUrl,
  afterUrl,
  afterWidth,
  afterHeight,
  zoneLabel,
  dictionary,
  findings,
}: ZoneCompareSliderProps) {
  const [mode, setMode] = useState<ViewMode>('slider')
  const [position, setPosition] = useState(50)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const draggingRef = useRef(false)
  const rawId = useId()
  const clipId = `inspect-wipe-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const splitX = (clampStagePercent(position) / 100) * STAGE.width
  const imageRect = computeContainedRect(afterWidth, afterHeight)

  function updateFromPointer(event: PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    if (rect.width <= 0) return
    const pct = ((event.clientX - rect.left) / rect.width) * 100
    setPosition(clampStagePercent(pct))
  }

  return (
    <section
      aria-labelledby="zone-compare-title"
      className="mt-6 rounded-lg border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="zone-compare-title" className="text-sm font-semibold">
            {dictionary.inspect.compareTitle} — {zoneLabel}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {dictionary.inspect.compareLead}
          </p>
        </div>
        <div
          role="group"
          aria-label={dictionary.inspect.compareTitle}
          className="inline-flex shrink-0 overflow-hidden rounded-md border border-border"
        >
          {(['slider', 'side-by-side'] as const).map((item) => {
            const active = mode === item
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(item)}
                className={cn(
                  'min-h-11 px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                  active
                    ? 'bg-foreground text-background'
                    : 'bg-background text-foreground hover:bg-muted',
                )}
              >
                {item === 'slider'
                  ? dictionary.inspect.compareModeSlider
                  : dictionary.inspect.compareModeSideBySide}
              </button>
            )
          })}
        </div>
      </div>

      {mode === 'slider' ? (
        <div className="mt-4 space-y-3">
          <div className="overflow-hidden rounded-md border border-border bg-muted">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
              role="img"
              aria-label={`${dictionary.inspect.compareTitle}: ${zoneLabel}`}
              className="block h-auto w-full touch-none select-none cursor-ew-resize"
              onPointerDown={(event) => {
                draggingRef.current = true
                event.currentTarget.setPointerCapture(event.pointerId)
                updateFromPointer(event)
              }}
              onPointerMove={(event) => {
                if (!draggingRef.current) return
                updateFromPointer(event)
              }}
              onPointerUp={(event) => {
                draggingRef.current = false
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                  event.currentTarget.releasePointerCapture(event.pointerId)
                }
              }}
              onPointerCancel={() => {
                draggingRef.current = false
              }}
            >
              <defs>
                <clipPath id={clipId}>
                  <rect x={0} y={0} width={splitX} height={STAGE.height} />
                </clipPath>
              </defs>
              <rect x={0} y={0} width={STAGE.width} height={STAGE.height} className="fill-muted" />
              <image
                href={afterUrl}
                x={0}
                y={0}
                width={STAGE.width}
                height={STAGE.height}
                preserveAspectRatio="xMidYMid meet"
              />
              <image
                href={beforeUrl}
                x={0}
                y={0}
                width={STAGE.width}
                height={STAGE.height}
                preserveAspectRatio="xMidYMid meet"
                clipPath={`url(#${clipId})`}
              />
              {findings?.map((finding, index) => {
                const mapped = mapStageBoxToRect(finding.box, imageRect)
                return (
                  <rect
                    key={`${finding.severity}-${finding.box.x}-${finding.box.y}-${index}`}
                    x={mapped.x}
                    y={mapped.y}
                    width={mapped.width}
                    height={mapped.height}
                    className={cn('fill-transparent', severityStyles[finding.severity].stroke)}
                    strokeWidth={6}
                  >
                    <title>{finding.rationale}</title>
                  </rect>
                )
              })}
              <line
                x1={splitX}
                y1={0}
                x2={splitX}
                y2={STAGE.height}
                className="stroke-background"
                strokeWidth={4}
              />
              <circle
                cx={splitX}
                cy={STAGE_CENTER_Y}
                r={26}
                className="fill-foreground stroke-background"
                strokeWidth={4}
              />
              <path
                d={`M ${splitX - 9} ${STAGE_CENTER_Y} L ${splitX - 2} ${STAGE_CENTER_Y - 7} M ${splitX - 9} ${STAGE_CENTER_Y} L ${splitX - 2} ${STAGE_CENTER_Y + 7} M ${splitX + 9} ${STAGE_CENTER_Y} L ${splitX + 2} ${STAGE_CENTER_Y - 7} M ${splitX + 9} ${STAGE_CENTER_Y} L ${splitX + 2} ${STAGE_CENTER_Y + 7}`}
                className="stroke-background"
                strokeWidth={3}
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex items-center gap-3">
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {dictionary.inspect.compareBefore}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(position)}
              aria-label={dictionary.inspect.compareSliderLabel}
              onChange={(event) => setPosition(Number(event.target.value))}
              className="min-h-11 w-full cursor-pointer accent-foreground"
            />
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {dictionary.inspect.compareAfter}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <figure className="overflow-hidden rounded-md border border-border bg-muted">
            <figcaption className="border-b border-border bg-background px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {dictionary.inspect.compareBefore}
            </figcaption>
            <img
              src={beforeUrl}
              alt={`${zoneLabel} — ${dictionary.inspect.compareBefore}`}
              className="block aspect-[4/3] w-full object-contain"
            />
          </figure>
          <figure className="overflow-hidden rounded-md border border-border bg-muted">
            <figcaption className="border-b border-border bg-background px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {dictionary.inspect.compareAfter}
            </figcaption>
            <img
              src={afterUrl}
              alt={`${zoneLabel} — ${dictionary.inspect.compareAfter}`}
              className="block aspect-[4/3] w-full object-contain"
            />
          </figure>
        </div>
      )}
    </section>
  )
}
