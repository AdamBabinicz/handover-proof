import type {
  FindingCode,
  SampleCaseId,
  Severity,
  Side,
  SurfaceZoneId,
} from '../types'

export type SlugRoute = 'inspect' | 'compare' | 'report' | 'benchmark'

export type BenchmarkMetric = 'falsePositives' | 'latency' | 'cost'

export interface FindingCopy {
  title: string
  note: string
}

export interface CaseCopy {
  title: string
  summary: string
  outcome: string
  alt: string
}

export interface SeverityCopy {
  label: string
  short: string
  description: string
}

export interface SideCopy {
  label: string
  short: string
  hint: string
}

/**
 * Every visible string in the UI lives here. Adding a locale means adding one
 * dictionary that satisfies this type plus one entry in lib/i18n/registry.ts.
 */
export interface LocaleDictionary {
  meta: {
    title: string
    description: string
  }
  brand: {
    name: string
    tagline: string
  }
  nav: {
    label: string
    home: string
    inspect: string
    compare: string
    report: string
    benchmark: string
  }
  theme: {
    switchLabel: string
    toDark: string
    toLight: string
  }
  language: {
    switchLabel: string
  }
  common: {
    skipToContent: string
    previewBadge: string
    previewNotice: string
    previewMode: string
    startInspection: string
    openInCompare: string
    sampleCase: string
    pendingValue: string
    pendingHash: string
    liveModelLabel: string
    liveModelOff: string
    liveModelOn: string
  }
  notFound: {
    eyebrow: string
    title: string
    body: string
    cta: string
  }
  status: Record<Severity, SeverityCopy>
  sides: Record<Side, SideCopy>
  zones: Record<SurfaceZoneId, string>
  findings: Record<FindingCode, FindingCopy>
  cases: Record<SampleCaseId, CaseCopy>
  home: {
    eyebrow: string
    headline: string
    lead: string
    ctaPrimary: string
    ctaSecondary: string
    heroFigureCaption: string
    heroFigureNote: string
    protocolTitle: string
    protocolLead: string
    steps: {
      code: string
      title: string
      body: string
    }[]
    samplesTitle: string
    samplesLead: string
    samplesNote: string
    honestyTitle: string
    honestyPoints: string[]
    honestyFootnote: string
  }
  inspect: {
    eyebrow: string
    title: string
    lead: string
    zoneSelectorLabel: string
    zoneStatusComplete: string
    zoneStatusPartial: string
    zoneStatusEmpty: string
    dropPrompt: string
    dropReplace: string
    dropActive: string
    acceptedHint: string
    removeAsset: string
    unsupportedFile: string
    metadataTitle: string
    metaFile: string
    metaFormat: string
    metaDimensions: string
    metaSize: string
    metaTarget: string
    metaConversion: string
    metaEmpty: string
    dimensionsUnknown: string
    conversionLocal: string
    conversionAlready: string
    conversionPending: string
    conversionConverted: string
    conversionFailed: string
    metaAvifSize: string
    metaSha256: string
    metaQuality: string
    qualityOk: string
    qualityWarningPrefix: string
    qualityTooDark: string
    qualityOverexposed: string
    qualityBlurry: string
    qualityMetrics: string
    videoTitle: string
    videoLead: string
    videoPrompt: string
    videoAccepted: string
    videoUnsupported: string
    videoRemove: string
    sessionTitle: string
    sessionCount: string
    sessionEmpty: string
    sessionContinue: string
    localOnlyNotice: string
    analyzeTitle: string
    analyzeButton: string
    analyzeRunning: string
    analyzeReady: string
    analyzePreviewNote: string
    analyzeNotConfigured: string
    analyzeFailed: string
    analyzeEmpty: string
    analyzeInconclusiveTitle: string
    analyzeInconclusiveDefault: string
    cameraOpen: string
    cameraTitle: string
    cameraClose: string
    cameraShutter: string
    cameraStarting: string
    cameraUnavailable: string
    cameraDenied: string
    cameraOverlayLabel: string
    cameraOverlayHint: string
    cameraOverlayOff: string
    analyzeLatencyLabel: string
    analyzeCostLabel: string
    analyzeTokensLabel: string
    analyzeModelLabel: string
    downloadAvif: string
    exportManifest: string
    clearSession: string
    savedLocallyNote: string
    compareTitle: string
    compareLead: string
    compareModeSlider: string
    compareModeSideBySide: string
    compareSliderLabel: string
    compareBefore: string
    compareAfter: string
  }
  compare: {
    eyebrow: string
    title: string
    lead: string
    caseSelectorLabel: string
    modeLabel: string
    modeSlider: string
    modeSideBySide: string
    sliderLabel: string
    sliderHelp: string
    stageLabel: string
    findingBoxLabel: string
    beforeBadge: string
    afterBadge: string
    findingsTitle: string
    findingsCount: string
    groupEmpty: string
    findingZone: string
    findingBox: string
    legendLabel: string
    disclaimerTitle: string
    disclaimerBody: string
    liveStatusTitle: string
    liveStatusOff: string
    liveStatusOn: string
    nextStep: string
    backToInspection: string
  }
  report: {
    eyebrow: string
    title: string
    lead: string
    caseSelectorLabel: string
    backToCompare: string
    printButton: string
    exportButton: string
    exportNotice: string
    documentTitle: string
    documentSubtitle: string
    previewStamp: string
    reportIdLabel: string
    generatedLabel: string
    generatedPending: string
    recordTitle: string
    recordReference: string
    recordCaptured: string
    recordZones: string
    recordMedia: string
    recordFormat: string
    recordHashes: string
    hashPending: string
    hashVerified: string
    hashesHint: string
    summaryTitle: string
    findingsTitle: string
    columnClass: string
    columnFinding: string
    columnZone: string
    columnBox: string
    attestationTitle: string
    attestationBody: string
    signaturePickup: string
    signatureReturn: string
    signatureLine: string
    documentFooter: string
    verifyTitle: string
    verifyLead: string
    verifyHashLabel: string
    verifyHashPlaceholder: string
    verifyLoadManifest: string
    verifySourceManual: string
    verifySourceReport: string
    verifySourceSession: string
    verifyUseSession: string
    verifyUseReport: string
    verifyMatchedRecord: string
    verifyBatchSummaryOk: string
    verifyBatchSummaryMismatch: string
    verifyHashInvalid: string
    verifyInvalidManifest: string
    verifyNoExpected: string
    verifyFileLabel: string
    verifyFilePrompt: string
    verifyLocalOnly: string
    verifyMatch: string
    verifyMismatch: string
  }
  benchmark: {
    eyebrow: string
    title: string
    lead: string
    columns: {
      metric: string
      naive: string
      model: string
    }
    rows: Record<BenchmarkMetric, { label: string; hint: string }>
    awaiting: string
    emptyTitle: string
    emptyBody: string
    harnessTitle: string
    harnessSteps: string[]
    statusTitle: string
    statusModelLabel: string
    statusModelValue: string
    statusEndpointLabel: string
    statusRunsLabel: string
    statusRunsValue: string
    naiveDiffSummary: string
    naiveLatencyValue: string
    naiveCostValue: string
    baselineTableTitle: string
    baselineTableLead: string
    baselineColPair: string
    baselineColChanged: string
    baselineColRegions: string
    baselineColLatency: string
    baselineColHashes: string
  }
}
