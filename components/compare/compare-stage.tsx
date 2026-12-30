'use client'

import type { KeyboardEvent, PointerEvent } from 'react'
import { useRef } from 'react'
import { severityStyles } from '@/components/shared/severity'
import { fmt } from '@/lib/i18n/format'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { clampStagePercent, STAGE, STAGE_CENTER_Y } from '@/lib/stage'
import type { Finding, SampleCase } from '@/lib/types'
import { cn } from '@/lib/utils'

export type CompareMode = 'slider' | 'side-by-side'

interface FindingBoxProps {
  finding: Finding
  code: string
  dictionary: LocaleDictionary
  selected: boolean
  onSelect: (id: string) => void
}

const CHIP_WIDTH = 60
const CHIP_HEIGHT = 38
const CHIP_GAP = 6

function FindingBox({
  finding,
  code,
  dictionary,
  selected,
  onSelect,
}: FindingBoxProps) {
  const styles = severityStyles[finding.severity]
  const { box } = finding
  const chipY = Math.max(box.y - CHIP_HEIGHT - CHIP_GAP, 6)

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(finding.id)
    }
  }

  return (
    <g
      data-finding={finding.id}
      role="button"
      tabIndex={0}
      aria-label={fmt(dictionary.compare.findingBoxLabel, {
        code,
        title: dictionary.findings[finding.code].title,
      })}
      aria-pressed={selected}
      onClick={() => onSelect(finding.id)}
      onKeyDown={handleKeyDown}
      className="cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        className="fill-transparent stroke-transparent"
        strokeWidth={40}
        pointerEvents="all"
      />
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        className={cn(
          'fill-transparent',
          styles.stroke,
          selected && 'fill-background/10',
        )}
        strokeWidth={selected ? 9 : 5}
      />
      <rect
        x={box.x}
        y={chipY}
        width={CHIP_WIDTH}
        height={CHIP_HEIGHT}
        rx="4"
        className={cn(styles.fill, selected && 'stroke-background')}
        strokeWidth={selected ? 3 : 0}
      />
      <text
        x={box.x + CHIP_WIDTH / 2}
        y={chipY + 27}
        textAnchor="middle"
        className="fill-background font-mono text-[24px] font-semibold"
      >
        {code}
      </text>
    </g>
  )
}

interface CompareStageProps {
  sampleCase: SampleCase
  dictionary: LocaleDictionary
  mode: CompareMode
  position: number
  onPositionChange: (value: number) => void
  activeFindingId: string | null
  onSelectFinding: (id: string) => void
  codes: Map<string, string>
}

export function CompareStage({
  sampleCase,
  dictionary,
  mode,
  position,
  onPositionChange,
  activeFindingId,
  onSelectFinding,
  codes,
}: CompareStageProps) {
  const draggingRef = useRef(false)
  const clipId = `clip-${sampleCase.id}-wipe`

  function positionFromEvent(event: PointerEvent<SVGSVGElement>): number {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0) return position
    return clampStagePercent(((event.clientX - rect.left) / rect.width) * 100)
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    const target = event.target as Element
    if (target.closest('[data-finding]')) return
    draggingRef.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    onPositionChange(positionFromEvent(event))
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!draggingRef.current) return
    onPositionChange(positionFromEvent(event))
  }

  function handlePointerEnd(event: PointerEvent<SVGSVGElement>) {
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const boxes = sampleCase.findings.map((finding) => (
    <FindingBox
      key={finding.id}
      finding={finding}
      code={codes.get(finding.id) ?? ''}
      dictionary={dictionary}
      selected={activeFindingId === finding.id}
      onSelect={onSelectFinding}
    />
  ))

  if (mode === 'side-by-side') {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <figure className="overflow-hidden rounded-lg border border-border bg-card">
          <svg
            viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
            role="img"
            aria-label={`${dictionary.cases[sampleCase.id].alt} — ${dictionary.sides.pickup.label}`}
            className="block h-auto w-full bg-muted"
          >
            <image
              href={sampleCase.before.src}
              x="0"
              y="0"
              width={STAGE.width}
              height={STAGE.height}
              preserveAspectRatio="xMidYMid slice"
            />
          </svg>
          <figcaption className="border-t border-border px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {dictionary.sides.pickup.label} · {dictionary.sides.pickup.short}
          </figcaption>
        </figure>
        <figure className="overflow-hidden rounded-lg border border-border bg-card">
          <svg
            viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
            role="group"
            aria-label={`${dictionary.cases[sampleCase.id].alt} — ${dictionary.sides.return.label}`}
            className="block h-auto w-full bg-muted"
          >
            <image
              href={sampleCase.after.src}
              x="0"
              y="0"
              width={STAGE.width}
              height={STAGE.height}
              preserveAspectRatio="xMidYMid slice"
            />
            {boxes}
          </svg>
          <figcaption className="border-t border-border px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {dictionary.sides.return.label} · {dictionary.sides.return.short}
          </figcaption>
        </figure>
      </div>
    )
  }

  const dividerX = (position / 100) * STAGE.width

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative">
        <svg
          viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
          role="group"
          aria-label={fmt(dictionary.compare.stageLabel, {
            title: dictionary.cases[sampleCase.id].title,
          })}
          className="block h-auto w-full touch-pan-y cursor-ew-resize select-none bg-muted"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width={dividerX} height={STAGE.height} />
            </clipPath>
          </defs>
          <image
            href={sampleCase.after.src}
            x="0"
            y="0"
            width={STAGE.width}
            height={STAGE.height}
            preserveAspectRatio="xMidYMid slice"
          />
          <image
            href={sampleCase.before.src}
            x="0"
            y="0"
            width={STAGE.width}
            height={STAGE.height}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
          <rect
            x="0"
            y="0"
            width={STAGE.width}
            height={STAGE.height}
            className="fill-transparent"
            pointerEvents="all"
          />
          <line
            x1={dividerX}
            y1="0"
            x2={dividerX}
            y2={STAGE.height}
            className="stroke-background"
            strokeWidth={10}
          />
          <line
            x1={dividerX}
            y1="0"
            x2={dividerX}
            y2={STAGE.height}
            className="stroke-foreground"
            strokeWidth={2.5}
          />
          {boxes}
          <circle
            cx={dividerX}
            cy={STAGE_CENTER_Y}
            r={32}
            className="fill-background stroke-foreground"
            strokeWidth={2.5}
          />
          <path
            d={`M ${dividerX - 7} ${STAGE_CENTER_Y - 10} L ${dividerX - 17} ${STAGE_CENTER_Y} L ${dividerX - 7} ${STAGE_CENTER_Y + 10}`}
            className="fill-none stroke-foreground"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${dividerX + 7} ${STAGE_CENTER_Y - 10} L ${dividerX + 17} ${STAGE_CENTER_Y} L ${dividerX + 7} ${STAGE_CENTER_Y + 10}`}
            className="fill-none stroke-foreground"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="pointer-events-none absolute left-3 top-3 rounded-sm border border-border bg-background/90 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-foreground">
          {dictionary.compare.beforeBadge}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-sm border border-border bg-background/90 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-foreground">
          {dictionary.compare.afterBadge}
        </span>
      </div>
    </div>
  )
}
