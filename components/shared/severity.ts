import type { Severity } from '@/lib/types'

export interface SeverityStyle {
  /** Pill: tinted surface + token text */
  pill: string
  /** Solid dot / swatch */
  dot: string
  /** SVG stroke for overlay boxes and divider accents */
  stroke: string
  /** SVG text colour on tinted SVG surfaces */
  text: string
  /** Solid SVG fill for code chips */
  fill: string
  /** HTML code chip */
  badge: string
}

export const severityStyles: Record<Severity, SeverityStyle> = {
  'new-damage': {
    pill: 'border-damage/40 bg-damage/10 text-damage',
    dot: 'bg-damage',
    stroke: 'stroke-damage',
    text: 'fill-damage',
    fill: 'fill-damage',
    badge: 'bg-damage text-background',
  },
  'pre-existing-wear': {
    pill: 'border-wear/40 bg-wear/10 text-wear',
    dot: 'bg-wear',
    stroke: 'stroke-wear',
    text: 'fill-wear',
    fill: 'fill-wear',
    badge: 'bg-wear text-background',
  },
  'filtered-noise': {
    pill: 'border-ok/40 bg-ok/10 text-ok',
    dot: 'bg-ok',
    stroke: 'stroke-ok',
    text: 'fill-ok',
    fill: 'fill-ok',
    badge: 'bg-ok text-background',
  },
}
