import type { LocaleDictionary } from './types'

const en = {
  meta: {
    title: 'HandoverProof — neutral car handover evidence',
    description:
      'Record the car at pickup and again at return. Separate real new damage from shadows, reflections and pre-existing wear, then export a dispute-ready evidence report.',
  },
  brand: {
    name: 'HandoverProof',
    tagline: 'Neutral handover evidence for car rentals',
  },
  nav: {
    label: 'Primary',
    home: 'Overview',
    inspect: 'Inspect',
    compare: 'Compare',
    report: 'Report',
    benchmark: 'Benchmark',
  },
  theme: {
    switchLabel: 'Color theme',
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  language: {
    switchLabel: 'Language',
  },
  common: {
    skipToContent: 'Skip to content',
    previewBadge: 'Preview mode — sample findings',
    previewNotice:
      'Preview mode — sample findings. Uploaded images are normalized to AVIF and hashed by /api/convert-avif; live vision inference requires NEBIUS_API_KEY.',
    previewMode: 'Preview',
    startInspection: 'Start an inspection',
    openInCompare: 'Open in Compare',
    sampleCase: 'Sample case',
    pendingValue: 'pending capture',
    pendingHash: 'sha256 — pending capture',
    liveModelLabel: 'Nebius VL',
    liveModelOff: 'Not connected — preview mode',
    liveModelOn: 'API key detected — live zone analysis enabled via /api/analyze',
  },
  notFound: {
    eyebrow: 'Error 404',
    title: 'This address is not part of the protocol',
    body:
      'The path does not match any step in this language. Return to the overview and pick a view from the navigation.',
    cta: 'Back to overview',
  },
  status: {
    'new-damage': {
      label: 'New damage',
      short: 'New',
      description: 'Present at return, absent at pickup',
    },
    'pre-existing-wear': {
      label: 'Pre-existing wear',
      short: 'Wear',
      description: 'Already present when the car was picked up',
    },
    'filtered-noise': {
      label: 'Filtered noise',
      short: 'Noise',
      description: 'Lighting, shadow, reflection or dirt — not damage',
    },
  },
  sides: {
    pickup: {
      label: 'Pickup',
      short: 'Before',
      hint: 'Photograph the car before you drive it away',
    },
    return: {
      label: 'Return',
      short: 'After',
      hint: 'Photograph the same angles before handing the keys back',
    },
  },
  zones: {
    front: 'Front bumper & grille',
    rear: 'Rear bumper & tailgate',
    left: 'Left side panels',
    right: 'Right side panels',
    wheels: 'Wheels & tyres',
    windshield: 'Windshield & roof',
  },
  findings: {
    'bumper-scratch': {
      title: 'Fresh scrape on front bumper',
      note:
        'Shallow light scuff on the lower-left corner of the bumper, with no dent visible. Absent in the pickup photo.',
    },
    'bumper-grille-dirt': {
      title: 'Grille & plate-holder dirt',
      note:
        'Settled road dirt inside the grille slats. High contrast in a pixel diff, but no paint damage.',
    },
    'door-shadow': {
      title: 'Dappled tree shadow',
      note:
        'Soft moving shadow across the upper door. Lighting only — the panel contour is unchanged.',
    },
    'door-stone-chip': {
      title: 'Old stone chip',
      note:
        'Small chip low on the door, identical in the pickup photo. Pre-existing wear.',
    },
    'wheel-curb-rash': {
      title: 'Curb rash on alloy rim',
      note:
        'Subtle curb rash along the lower-right rim lip, absent in the pickup photo. New damage.',
    },
    'wheel-tyre-dust': {
      title: 'Tyre sidewall dust',
      note:
        'Dry dust on the sidewall — a brightness shift a pixel diff reads as change.',
    },
  },
  cases: {
    'front-bumper-scratch': {
      title: 'Front Bumper Scratch',
      summary:
        'A fresh scrape appears on the lower-left bumper at return; the pixel diff also flags harmless dirt in the grille.',
      outcome: '1 new damage · 1 noise filtered',
      alt: 'Silver sedan front bumper with a fresh white scrape on the lower-left corner',
    },
    'door-panel-shadow-noise': {
      title: 'Door Panel Shadow Noise',
      summary:
        'Tree shadow moves across a white door panel. The only real mark is an old chip that was present at pickup.',
      outcome: '1 wear · 1 noise filtered',
      alt: 'White car door panel crossed by a soft tree shadow',
    },
    'alloy-wheel-curb-mark': {
      title: 'Alloy Wheel Curb Mark',
      summary:
        'Light curb rash appears on the lower rim lip at return, while dry dust on the tire sidewall is filtered as noise.',
      outcome: '1 new damage · 1 noise filtered',
      alt: 'Silver alloy wheel with scraped curb rash on the lower-right rim lip',
    },
  },
  home: {
    eyebrow: 'Two-sided handover record',
    headline: 'A car handover both sides can trust.',
    lead:
      'Photograph the car at pickup, again at return, and get a neutral comparison that separates real new damage from shadows, reflections and wear that was already there. Built for renters protecting a deposit — and for small agencies that would rather settle fairly than argue.',
    ctaPrimary: 'Start an inspection',
    ctaSecondary: 'See a sample comparison',
    heroFigureCaption: 'Sample case · Front Bumper Scratch',
    heroFigureNote: 'Preview mode — sample findings',
    protocolTitle: 'How the handover record works',
    protocolLead:
      'Both sides capture the same zones in the same order. Nothing is classified until the return photos are in.',
    steps: [
      {
        code: '01',
        title: 'Pickup record',
        body:
          'Six zones, one photo each, before the keys change hands. Format, dimensions and a SHA-256 digest are logged with every shot.',
      },
      {
        code: '02',
        title: 'Return record',
        body:
          'The same six zones in the same order when the car comes back — plus an optional walkaround video.',
      },
      {
        code: '03',
        title: 'Evidence report',
        body:
          'Findings are grouped into new damage, pre-existing wear and filtered noise, hashed, and exported as a neutral document either side can check.',
      },
    ],
    samplesTitle: 'Sample cases',
    samplesLead:
      'Three illustrative handovers that show how the comparison classifies what changed. Every case opens straight into the Compare view.',
    samplesNote: 'AI-edited demo pairs for illustration — not recorded customer vehicles.',
    honestyTitle: 'What this build is not',
    honestyPoints: [
      'No live inference — findings come from a bundled sample set.',
      'No stored uploads — /api/convert-avif normalizes bytes in memory and returns AVIF + SHA-256.',
      'No VL benchmark claims — pixel-diff baseline is measured; live Nemotron VL runs await credentials.',
    ],
    honestyFootnote:
      'AVIF conversion, SHA-256 hashing and the deterministic pixel-diff baseline run for real. Live Nemotron 3.5 Super VL calls activate once NEBIUS_API_KEY is configured.',
  },
  inspect: {
    eyebrow: 'Step 1 · Capture',
    title: 'Build the two-sided photo record',
    lead:
      'Pick a zone, then add the pickup photo and the return photo for it. Drop a file or tap to browse — JPG, PNG, WebP, HEIC and AVIF are all accepted.',
    zoneSelectorLabel: 'Vehicle zone',
    zoneStatusComplete: 'Both photos added',
    zoneStatusPartial: 'One photo added',
    zoneStatusEmpty: 'No photos yet',
    dropPrompt: 'Drop a photo here, or tap to browse',
    dropReplace: 'Replace photo',
    dropActive: 'Release to add the file',
    acceptedHint: 'JPG · PNG · WebP · HEIC · AVIF — one photo per side, per zone',
    removeAsset: 'Remove',
    unsupportedFile:
      'That file type is not supported. Choose a JPG, PNG, WebP, HEIC or AVIF image.',
    metadataTitle: 'Capture metadata',
    metaFile: 'File',
    metaFormat: 'Original format',
    metaDimensions: 'Dimensions',
    metaSize: 'Size',
    metaTarget: 'Target format',
    metaConversion: 'AVIF conversion',
    metaEmpty: 'No photo yet',
    dimensionsUnknown: 'Unavailable in browser',
    conversionLocal: 'Local preview — conversion pending',
    conversionAlready: 'Already AVIF',
    conversionPending: 'Normalizing to AVIF...',
    conversionConverted: 'Converted to AVIF',
    conversionFailed: 'AVIF conversion failed',
    metaAvifSize: 'AVIF size',
    metaSha256: 'SHA-256',
    metaQuality: 'Quality check',
    qualityOk: 'Lighting and focus OK',
    qualityWarningPrefix: 'Consider retaking:',
    qualityTooDark: 'too dark',
    qualityOverexposed: 'overexposed',
    qualityBlurry: 'soft focus / blurry',
    qualityMetrics: 'Luma {luma}/255 · Sharpness {sharpness}',
    videoTitle: 'Walkaround video (optional)',
    videoLead:
      'A short slow pan around the car helps when a photo is ambiguous. The clip stays local in preview mode.',
    videoPrompt: 'Drop a short video, or tap to browse',
    videoAccepted: 'MP4 · MOV · WebM',
    videoUnsupported:
      'That file is not a supported video. Choose an MP4, MOV or WebM clip.',
    videoRemove: 'Remove video',
    sessionTitle: 'Session summary',
    sessionCount: 'Photo slots filled: {captured} of {total}',
    sessionEmpty: 'No photos added yet. Start with the front bumper at pickup.',
    sessionContinue: 'Continue to Compare',
    localOnlyNotice:
      'Uploaded photos are normalized to AVIF and hashed in memory via /api/convert-avif without persistent storage. Live model calls stay off until NEBIUS_API_KEY is set.',
    analyzeTitle: 'Live zone check',
    analyzeButton: 'Analyze active zone',
    analyzeRunning: 'Analyzing pair...',
    analyzeReady: 'Server key detected — sends normalized AVIF images for this zone to /api/analyze.',
    analyzePreviewNote: 'NEBIUS_API_KEY is not set on this server. Running the check calls /api/analyze and surfaces its honest HTTP 503 status.',
    analyzeNotConfigured: 'Live analysis unavailable (HTTP 503).',
    analyzeFailed: 'Analysis request failed.',
    analyzeEmpty: 'The model returned no findings for this photo pair.',
    analyzeInconclusiveTitle: 'Inconclusive — retake required',
    analyzeInconclusiveDefault: 'The pair does not share enough clear visual detail to verify safely.',
    analyzeLatencyLabel: 'Latency',
    analyzeCostLabel: 'Est. cost',
    analyzeTokensLabel: 'Tokens',
    analyzeModelLabel: 'Model',
    downloadAvif: 'Download AVIF',
    exportManifest: 'Download manifest (JSON)',
    clearSession: 'Clear session',
    savedLocallyNote: 'Normalized AVIF photos and SHA-256 hashes are saved locally in this browser (IndexedDB) until you clear them.',
    compareTitle: 'Before / after comparison',
    compareLead: 'Drag the handle or use the slider to compare pickup and return photos for this zone.',
    compareModeSlider: 'Slider',
    compareModeSideBySide: 'Side by side',
    compareSliderLabel: 'Before and after wipe position',
    compareBefore: 'Pickup (before)',
    compareAfter: 'Return (after)',
  },
  compare: {
    eyebrow: 'Step 2 · Compare',
    title: 'Before and after, on the record',
    lead:
      'Drag the divider to line up pickup and return. Select any box to read the finding behind it.',
    caseSelectorLabel: 'Sample case',
    modeLabel: 'View mode',
    modeSlider: 'Wipe slider',
    modeSideBySide: 'Side by side',
    sliderLabel: 'Pickup vs return wipe position',
    sliderHelp:
      'Drag the divider on the image, or use this slider. Arrow keys fine-tune the position.',
    stageLabel: 'Before and after comparison for sample case: {title}',
    findingBoxLabel: 'Finding {code}: {title}',
    beforeBadge: 'Pickup · before',
    afterBadge: 'Return · after',
    findingsTitle: 'Findings',
    findingsCount: '{count} findings in this sample',
    groupEmpty: 'Nothing in this group for this sample.',
    findingZone: 'Zone',
    findingBox: 'Overlay box',
    legendLabel: 'Overlay legend',
    disclaimerTitle: 'What you are looking at',
    disclaimerBody:
      'Preview mode — sample findings from a bundled case, drawn over illustrative photos. A live build would call Nemotron 3.5 Super VL through Nebius Token Factory; it is not connected here.',
    liveStatusTitle: 'Live model status',
    liveStatusOff: 'Not connected — preview mode',
    liveStatusOn: 'API key detected — live zone analysis enabled via /api/analyze',
    nextStep: 'Turn this into a report',
    backToInspection: 'Back to inspection',
  },
  report: {
    eyebrow: 'Step 3 · Report',
    title: 'A dispute-ready evidence report',
    lead:
      'Neutral wording, both records side by side, findings grouped and hashed. Export the structured data or print a PDF.',
    caseSelectorLabel: 'Sample case',
    backToCompare: 'Back to Compare',
    printButton: 'Print / save as PDF',
    exportButton: 'Download JSON',
    exportNotice:
      'JSON export uses schema handoverproof.report/v0-preview. The file is generated in your browser.',
    documentTitle: 'Handover Evidence Report',
    documentSubtitle: 'Pickup vs return condition · neutral record',
    previewStamp: 'PREVIEW — SAMPLE DATA',
    reportIdLabel: 'Report ID',
    generatedLabel: 'Generated',
    generatedPending: 'Pending capture',
    recordTitle: '{side} record',
    recordReference: 'Reference',
    recordCaptured: 'Captured',
    recordZones: 'Zones covered',
    recordMedia: 'Media items',
    recordFormat: 'Normalized format',
    recordHashes: 'SHA-256 digests',
    hashPending: 'pending capture',
    hashVerified: 'verified from file bytes',
    hashesHint:
      'SHA-256 digests are computed directly from the bundled .avif sample bytes. Findings remain preview data until live Nebius VL runs.',
    summaryTitle: 'Findings summary',
    findingsTitle: 'Findings',
    columnClass: 'Classification',
    columnFinding: 'Finding',
    columnZone: 'Zone',
    columnBox: 'Overlay box',
    attestationTitle: 'Attestation',
    attestationBody:
      'Both parties captured the same zones using the same protocol. Findings marked as pre-existing wear or filtered noise are excluded from damage claims. This report records observations; it does not determine liability.',
    signaturePickup: 'Pickup signature',
    signatureReturn: 'Return signature',
    signatureLine: 'Sign & date',
    documentFooter:
      'Generated by HandoverProof in preview mode. Sample data — not a real inspection record.',
    verifyTitle: 'Verify file integrity (SHA-256)',
    verifyLead:
      'Drop any saved .avif photo to compute its SHA-256 digest locally in your browser and check whether it matches this report, a manifest JSON, or a pasted digest.',
    verifyHashLabel: 'Expected SHA-256 (optional)',
    verifyHashPlaceholder: 'Defaults to this report digests — or paste 64 hex chars',
    verifyLoadManifest: 'Load manifest JSON',
    verifySourceManual: 'Using pasted hash',
    verifySourceReport: 'Using active report digests',
    verifyHashInvalid: 'Enter a valid 64-character hex SHA-256',
    verifyInvalidManifest: 'No valid SHA-256 digests were found in that JSON file.',
    verifyNoExpected: 'Provide a valid SHA-256 digest or manifest before checking a file.',
    verifyFileLabel: 'File to verify',
    verifyFilePrompt: 'Choose a local .avif or image file to check',
    verifyLocalOnly: 'Computed via Web Crypto — nothing leaves your browser.',
    verifyMatch: 'Integrity verified — file bytes match the recorded SHA-256.',
    verifyMismatch: 'Hash mismatch — file does not match any expected SHA-256 digest.',
  },
  benchmark: {
    eyebrow: 'Evaluation harness',
    title: 'Does the model beat a pixel diff?',
    lead:
      'The benchmark compares a naive pixel diff with Nemotron 3.5 Super VL on paired pickup and return photos. The pixel-diff baseline is measured locally; the Nemotron VL column stays empty until live runs are recorded — no illustrative numbers are filled in.',
    columns: {
      metric: 'Metric',
      naive: 'Naive pixel diff',
      model: 'Nemotron 3.5 Super VL',
    },
    rows: {
      falsePositives: {
        label: 'False positives per 100 photos',
        hint: 'Shadows, reflections and dirt reported as damage',
      },
      latency: {
        label: 'Latency per image pair',
        hint: 'Median end-to-end turnaround',
      },
      cost: {
        label: 'Estimated Token Factory cost',
        hint: 'Per 100 image pairs, from measured token usage',
      },
    },
    awaiting: 'awaiting run',
    emptyTitle: 'Model column awaits live API key',
    emptyBody:
      'The naive pixel-diff baseline is measured locally on the 3 bundled sample pairs via scripts/run-benchmark.ts. Nemotron 3.5 Super VL cells stay blank until real Token Factory runs are logged.',
    harnessTitle: 'How a run will be recorded',
    harnessSteps: [
      'Paired pickup and return captures with hand-labelled ground truth for damage, wear and noise.',
      'Two passes over the same inputs: a naive pixel diff and Nemotron 3.5 Super VL through Token Factory.',
      'Logged per run: false positives per 100 photos, median latency per pair and estimated cost from measured token usage.',
      'Results are written verbatim — including runs where the model loses.',
    ],
    statusTitle: 'Harness status',
    statusModelLabel: 'Vision model',
    statusModelValue: 'NVIDIA Nemotron 3.5 Super VL',
    statusEndpointLabel: 'Token Factory endpoint',
    statusRunsLabel: 'Recorded runs',
    statusRunsValue: '1 baseline (0 VL)',
    naiveDiffSummary: '{pct}% avg changed · {regions} regions',
    naiveLatencyValue: '{ms} ms / pair',
    naiveCostValue: '$0.00 (local)',
    baselineTableTitle: 'Measured naive pixel-diff baseline (bundled samples)',
    baselineTableLead: 'Computed deterministically with sharp + lib/pixel-diff.ts (RGB Euclidean threshold {threshold}). Reproducible via pnpm benchmark:baseline.',
    baselineColPair: 'Sample pair',
    baselineColChanged: 'Changed pixels',
    baselineColRegions: 'Flagged regions',
    baselineColLatency: 'Time',
    baselineColHashes: 'SHA-256 (before / after)',
  },
} satisfies LocaleDictionary

export default en
