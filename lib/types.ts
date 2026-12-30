export type Side = 'pickup' | 'return'

export type SurfaceZoneId =
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'wheels'
  | 'windshield'

export type Severity = 'new-damage' | 'pre-existing-wear' | 'filtered-noise'

export type FindingCode =
  | 'bumper-scratch'
  | 'bumper-grille-dirt'
  | 'door-shadow'
  | 'door-stone-chip'
  | 'wheel-curb-rash'
  | 'wheel-tyre-dust'

export type SampleCaseId =
  | 'front-bumper-scratch'
  | 'door-panel-shadow-noise'
  | 'alloy-wheel-curb-mark'

export interface SurfaceZone {
  id: SurfaceZoneId
  order: number
}

/** Overlay box in stage units (see STAGE in lib/stage.ts), not pixels. */
export interface BoundingBox {
  x: number
  y: number
  width: number
  height: number
}

export interface SampleMedia {
  src: string
  width: number
  height: number
  format: 'avif'
}

export interface Finding {
  id: string
  code: FindingCode
  zoneId: SurfaceZoneId
  severity: Severity
  box: BoundingBox
  side: Side
}

export interface SampleCase {
  id: SampleCaseId
  zoneId: SurfaceZoneId
  featuredSeverity: Severity
  before: SampleMedia
  after: SampleMedia
  findings: Finding[]
}

export interface InspectionProfile {
  id: string
  zones: SurfaceZone[]
  sampleCases: SampleCase[]
  capture: {
    acceptedExtensions: string[]
    acceptedMimeTypes: string[]
    videoExtensions: string[]
    targetFormat: 'avif'
  }
  model: {
    provider: string
    label: string
    id: string
    baseUrl: string
  }
}

export type ConversionState = 'local-preview' | 'already-avif' | 'pending-endpoint' | 'converted' | 'failed'

export interface MediaAsset {
  id: string
  side: Side
  zoneId: SurfaceZoneId
  fileName: string
  originalFormat: string
  width: number | null
  height: number | null
  sizeBytes: number
  targetFormat: 'avif'
  conversion: ConversionState
  normalizedSizeBytes?: number | null
  sha256?: string | null
  quality?: {
    meanLuma: number
    sharpness: number
    issues: ('too-dark' | 'overexposed' | 'blurry')[]
  } | null
}

export interface ReportHash {
  id: string
  assetName: string
  algorithm: 'sha256'
  value: string | null
}

export interface HandoverRecordMeta {
  side: Side
  reference: string
  capturedAt: string | null
  zoneIds: SurfaceZoneId[]
  mediaCount: number
  targetFormat: 'avif'
  hashes: ReportHash[]
}

export interface HandoverReport {
  id: string
  mode: 'preview'
  caseId: SampleCaseId
  zoneId: SurfaceZoneId
  generatedAt: string | null
  pickup: HandoverRecordMeta
  return: HandoverRecordMeta
  findings: Finding[]
  summary: Record<Severity, number>
}
