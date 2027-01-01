'use client'

import { ArrowRight, Download, Trash2, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { UploadZone, type PhotoSlot } from '@/components/inspect/upload-zone'
import { ZoneCompareSlider } from '@/components/inspect/zone-compare-slider'
import {
  VideoSlot,
  type VideoSlotValue,
} from '@/components/inspect/video-slot'
import { ActionButton, ActionLink } from '@/components/shared/action'
import { severityStyles } from '@/components/shared/severity'
import { formatBox } from '@/lib/format'
import { assessImageQualityBlob } from '@/lib/image-quality'
import { fmt } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/registry'
import { routePath } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import {
  buildMediaAsset,
  isAcceptedImage,
  isAcceptedVideo,
  readImagePreview,
  requestAvifConversion,
  requestZoneAnalysis,
  revokePreviewUrl,
  type LiveAnalysisData,
} from '@/lib/image-pipeline'
import {
  buildSessionManifest,
  clearAllStoredSlots,
  deleteStoredAnalysis,
  deleteStoredSlot,
  loadAllStoredSlots,
  loadStoredSessionMeta,
  saveStoredAnalysis,
  saveStoredSlot,
  saveStoredVideoMeta,
} from '@/lib/session-store'
import type {
  InspectionProfile,
  Side,
  SurfaceZoneId,
} from '@/lib/types'
import { cn } from '@/lib/utils'

type SlotKey = `${SurfaceZoneId}:${Side}`
type SlotMap = Partial<Record<SlotKey, PhotoSlot>>

function slotKey(zoneId: SurfaceZoneId, side: Side): SlotKey {
  return `${zoneId}:${side}`
}

const SIDES: Side[] = ['pickup', 'return']

type ZoneAnalysisState =
  | { status: 'loading' }
  | { status: 'ok'; data: LiveAnalysisData }
  | { status: 'not-configured'; message: string }
  | { status: 'error'; message: string }

export function InspectWorkspace({
  locale,
  dictionary,
  profile,
  liveModelAvailable,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  profile: InspectionProfile
  liveModelAvailable: boolean
}) {
  const zones = useMemo(
    () => [...profile.zones].sort((a, b) => a.order - b.order),
    [profile.zones],
  )
  const [activeZoneId, setActiveZoneId] = useState<SurfaceZoneId>(zones[0].id)
  const [slots, setSlots] = useState<SlotMap>({})
  const [errors, setErrors] = useState<Partial<Record<SlotKey, string>>>({})
  const [video, setVideo] = useState<VideoSlotValue | null>(null)
  const [videoError, setVideoError] = useState<string | null>(null)
  const previewUrlsRef = useRef<Partial<Record<SlotKey, string | null>>>({})
  const [analyses, setAnalyses] = useState<Partial<Record<SurfaceZoneId, ZoneAnalysisState>>>({})
  const uploadSeqRef = useRef<Partial<Record<SlotKey, number>>>({})
  const analysisSeqRef = useRef<Partial<Record<SurfaceZoneId, number>>>({})
  const videoDirtyRef = useRef(false)

  useEffect(() => {
    const urls = previewUrlsRef.current
    let cancelled = false

    void loadAllStoredSlots().then((stored) => {
      if (cancelled || stored.length === 0) return
      const restored: SlotMap = {}
      for (const item of stored) {
        const key = item.key as SlotKey
        if (uploadSeqRef.current[key]) continue
        const href = URL.createObjectURL(item.blob)
        urls[key] = href
        restored[key] = {
          asset: item.asset,
          previewUrl: href,
          conversion: {
            status: item.asset.conversion === 'already-avif' ? 'already-avif' : 'converted',
            endpoint: '/api/convert-avif',
            href,
            sha256: item.asset.sha256 ?? null,
            width: item.asset.width,
            height: item.asset.height,
            normalizedSizeBytes: item.asset.normalizedSizeBytes ?? item.blob.size,
          },
        }
      }
      if (Object.keys(restored).length > 0) {
        setSlots((previous) => ({ ...restored, ...previous }))
      }
    })

    void loadStoredSessionMeta().then((meta) => {
      if (cancelled) return
      if (meta.video && !videoDirtyRef.current) {
        setVideo((previous) => previous ?? meta.video)
      }
      const entries = Object.entries(meta.analyses) as [SurfaceZoneId, LiveAnalysisData][]
      if (entries.length > 0) {
        setAnalyses((previous) => {
          const next = { ...previous }
          for (const [zoneId, data] of entries) {
            if (analysisSeqRef.current[zoneId] || next[zoneId]) continue
            next[zoneId] = { status: 'ok', data }
          }
          return next
        })
      }
    })

    return () => {
      cancelled = true
      for (const url of Object.values(urls)) revokePreviewUrl(url)
    }
  }, [])

  const activeZone = zones.find((zone) => zone.id === activeZoneId) ?? zones[0]

  function zoneCount(zoneId: SurfaceZoneId): number {
    return SIDES.filter((side) => slots[slotKey(zoneId, side)]).length
  }

  const filledCount = Object.keys(slots).length
  const totalCount = zones.length * SIDES.length

  async function handlePhoto(zoneId: SurfaceZoneId, side: Side, file: File) {
    const key = slotKey(zoneId, side)
    if (!isAcceptedImage(file)) {
      setErrors((previous) => ({
        ...previous,
        [key]: dictionary.inspect.unsupportedFile,
      }))
      return
    }
    setErrors((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })

    const seq = (uploadSeqRef.current[key] ?? 0) + 1
    uploadSeqRef.current[key] = seq
    analysisSeqRef.current[zoneId] = (analysisSeqRef.current[zoneId] ?? 0) + 1
    setAnalyses((previous) => {
      if (!previous[zoneId]) return previous
      const next = { ...previous }
      delete next[zoneId]
      return next
    })
    void deleteStoredAnalysis(zoneId)

    const preview = await readImagePreview(file)
    if (uploadSeqRef.current[key] !== seq) {
      revokePreviewUrl(preview.previewUrl)
      return
    }

    const baseAsset = buildMediaAsset({
      file,
      side,
      zoneId,
      width: preview.width,
      height: preview.height,
      id: key,
    })
    const pendingAsset = { ...baseAsset, conversion: 'pending-endpoint' as const }

    revokePreviewUrl(previewUrlsRef.current[key])
    previewUrlsRef.current[key] = preview.previewUrl
    setSlots((previous) => ({
      ...previous,
      [key]: {
        asset: pendingAsset,
        previewUrl: preview.previewUrl,
        conversion: {
          status: 'pending-endpoint',
          endpoint: '/api/convert-avif',
          href: null,
          sha256: null,
          width: null,
          height: null,
          normalizedSizeBytes: null,
        },
      },
    }))

    const [conversion, quality] = await Promise.all([
      requestAvifConversion({ asset: baseAsset, source: file }),
      assessImageQualityBlob(file),
    ])
    if (uploadSeqRef.current[key] !== seq) {
      revokePreviewUrl(conversion.href)
      return
    }

    const nextPreviewUrl = conversion.href ?? preview.previewUrl
    if (conversion.href && conversion.href !== preview.previewUrl) {
      revokePreviewUrl(previewUrlsRef.current[key])
      previewUrlsRef.current[key] = conversion.href
    }

    const updatedAsset = {
      ...baseAsset,
      width: conversion.width ?? baseAsset.width,
      height: conversion.height ?? baseAsset.height,
      conversion: conversion.status,
      normalizedSizeBytes: conversion.normalizedSizeBytes,
      sha256: conversion.sha256,
      quality,
    }

    setSlots((previous) => ({
      ...previous,
      [key]: { asset: updatedAsset, previewUrl: nextPreviewUrl, conversion },
    }))

    if (
      conversion.href &&
      (conversion.status === 'converted' || conversion.status === 'already-avif')
    ) {
      void fetch(conversion.href)
        .then((res) => (res.ok ? res.blob() : null))
        .then(async (blob) => {
          if (!blob || uploadSeqRef.current[key] !== seq) return
          let finalAsset = updatedAsset
          if (!finalAsset.quality) {
            const fallbackQuality = await assessImageQualityBlob(blob)
            if (uploadSeqRef.current[key] !== seq) return
            if (fallbackQuality) {
              finalAsset = { ...updatedAsset, quality: fallbackQuality }
              setSlots((previous) => {
                const current = previous[key]
                if (!current) return previous
                return { ...previous, [key]: { ...current, asset: finalAsset } }
              })
            }
          }
          return saveStoredSlot({
            key,
            asset: finalAsset,
            blob,
            savedAt: new Date().toISOString(),
          })
        })
        .catch(() => {
          // Ignore local IndexedDB persistence errors cleanly
        })
    }
  }

  function clearPhoto(zoneId: SurfaceZoneId, side: Side) {
    const key = slotKey(zoneId, side)
    uploadSeqRef.current[key] = (uploadSeqRef.current[key] ?? 0) + 1
    analysisSeqRef.current[zoneId] = (analysisSeqRef.current[zoneId] ?? 0) + 1
    setAnalyses((previous) => {
      if (!previous[zoneId]) return previous
      const next = { ...previous }
      delete next[zoneId]
      return next
    })
    revokePreviewUrl(previewUrlsRef.current[key])
    delete previewUrlsRef.current[key]
    setSlots((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
    setErrors((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
    void deleteStoredSlot(key)
    void deleteStoredAnalysis(zoneId)
  }

  function handleExportManifest() {
    const assets = Object.values(slots)
      .filter((slot): slot is PhotoSlot => Boolean(slot))
      .map((slot) => slot.asset)
    const completedAnalyses: Partial<Record<SurfaceZoneId, LiveAnalysisData>> = {}
    for (const [zId, state] of Object.entries(analyses)) {
      if (state?.status === 'ok') {
        completedAnalyses[zId as SurfaceZoneId] = state.data
      }
    }
    const manifest = buildSessionManifest({
      assets,
      video,
      analyses: completedAnalyses,
    })
    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: 'application/json',
    })
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = href
    link.download = `handoverproof-session-${manifest.exportedAt.slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(href), 1000)
  }

  function handleClearSession() {
    for (const key of Object.keys(previewUrlsRef.current) as SlotKey[]) {
      uploadSeqRef.current[key] = (uploadSeqRef.current[key] ?? 0) + 1
      revokePreviewUrl(previewUrlsRef.current[key])
      delete previewUrlsRef.current[key]
    }
    for (const zone of zones) {
      analysisSeqRef.current[zone.id] = (analysisSeqRef.current[zone.id] ?? 0) + 1
    }
    setSlots({})
    setErrors({})
    setAnalyses({})
    videoDirtyRef.current = true
    setVideo(null)
    setVideoError(null)
    void clearAllStoredSlots()
  }

  function handleVideo(file: File) {
    if (!isAcceptedVideo(file)) {
      setVideoError(dictionary.inspect.videoUnsupported)
      return
    }
    videoDirtyRef.current = true
    const nextVideo = { name: file.name, sizeBytes: file.size, type: file.type }
    setVideoError(null)
    setVideo(nextVideo)
    void saveStoredVideoMeta(nextVideo)
  }

  const activePickup = slots[slotKey(activeZone.id, 'pickup')]
  const activeReturn = slots[slotKey(activeZone.id, 'return')]
  const canAnalyzeZone = Boolean(
    activePickup?.previewUrl &&
      activeReturn?.previewUrl &&
      activePickup.conversion?.status !== 'pending-endpoint' &&
      activeReturn.conversion?.status !== 'pending-endpoint',
  )
  const activeAnalysis = analyses[activeZone.id]

  async function handleAnalyzeZone(zoneId: SurfaceZoneId) {
    const pickup = slots[slotKey(zoneId, 'pickup')]
    const ret = slots[slotKey(zoneId, 'return')]
    if (!pickup?.previewUrl || !ret?.previewUrl) return

    const seq = (analysisSeqRef.current[zoneId] ?? 0) + 1
    analysisSeqRef.current[zoneId] = seq
    setAnalyses((previous) => ({ ...previous, [zoneId]: { status: 'loading' } }))

    const response = await requestZoneAnalysis({
      caseRef: `inspect-${zoneId}`,
      zoneId,
      beforePreviewUrl: pickup.previewUrl,
      afterPreviewUrl: ret.previewUrl,
      beforeSha256: pickup.asset.sha256 ?? null,
      afterSha256: ret.asset.sha256 ?? null,
    })

    if (analysisSeqRef.current[zoneId] !== seq) return

    if (response.ok) {
      setAnalyses((previous) => ({
        ...previous,
        [zoneId]: { status: 'ok', data: response.result },
      }))
      void saveStoredAnalysis(zoneId, response.result)
    } else if (response.status === 503 && response.code === 'nebius-not-configured') {
      setAnalyses((previous) => ({
        ...previous,
        [zoneId]: { status: 'not-configured', message: response.message },
      }))
    } else {
      setAnalyses((previous) => ({
        ...previous,
        [zoneId]: { status: 'error', message: response.message },
      }))
    }
  }

  function zoneStatusText(count: number): string {
    if (count === SIDES.length) return dictionary.inspect.zoneStatusComplete
    if (count === 1) return dictionary.inspect.zoneStatusPartial
    return dictionary.inspect.zoneStatusEmpty
  }

  return (
    <div className="mt-8">
      <div>
        <p
          id="zone-selector-label"
          className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
        >
          {dictionary.inspect.zoneSelectorLabel}
        </p>
        <div
          role="group"
          aria-labelledby="zone-selector-label"
          className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 md:grid md:grid-cols-3 md:overflow-visible"
        >
          {zones.map((zone) => {
            const count = zoneCount(zone.id)
            const active = zone.id === activeZoneId
            return (
              <button
                key={zone.id}
                type="button"
                aria-pressed={active}
                aria-label={`${dictionary.zones[zone.id]} — ${zoneStatusText(count)}`}
                onClick={() => setActiveZoneId(zone.id)}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-card text-foreground hover:bg-muted',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-1.5 rounded-full',
                    count === SIDES.length
                      ? active
                        ? 'bg-background'
                        : 'bg-foreground'
                      : count === 1
                        ? active
                          ? 'bg-background/70'
                          : 'bg-muted-foreground'
                        : active
                          ? 'bg-background/40'
                          : 'bg-border',
                  )}
                />
                <span aria-hidden="true">{dictionary.zones[zone.id]}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'font-mono text-xs',
                    active ? 'text-background/80' : 'text-muted-foreground',
                  )}
                >
                  {count}/{SIDES.length}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <fieldset className="mt-6 rounded-lg border border-border bg-card p-4 sm:p-5">
        <legend className="px-1 text-sm font-semibold">
          {dictionary.zones[activeZone.id]}
        </legend>
        <div className="mt-2 grid gap-6 md:grid-cols-2 md:gap-5">
          {SIDES.map((side) => {
            const key = slotKey(activeZone.id, side)
            return (
              <UploadZone
                key={key}
                zoneId={activeZone.id}
                zoneLabel={dictionary.zones[activeZone.id]}
                side={side}
                dictionary={dictionary}
                slot={slots[key]}
                error={errors[key]}
                overlayUrl={side === 'return' ? activePickup?.previewUrl ?? null : null}
                onFile={(file) => handlePhoto(activeZone.id, side, file)}
                onClear={() => clearPhoto(activeZone.id, side)}
              />
            )
          })}
        </div>
      </fieldset>

      {activePickup?.previewUrl && activeReturn?.previewUrl ? (
        <ZoneCompareSlider
          beforeUrl={activePickup.previewUrl}
          afterUrl={activeReturn.previewUrl}
          afterWidth={activeReturn.asset.width}
          afterHeight={activeReturn.asset.height}
          zoneLabel={dictionary.zones[activeZone.id]}
          dictionary={dictionary}
          findings={activeAnalysis?.status === 'ok' ? activeAnalysis.data.findings : undefined}
        />
      ) : null}

      {canAnalyzeZone ? (
        <section
          aria-labelledby="zone-analysis-title"
          className="mt-6 rounded-lg border border-border bg-card p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="zone-analysis-title" className="text-sm font-semibold">
                {dictionary.inspect.analyzeTitle}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {liveModelAvailable
                  ? dictionary.inspect.analyzeReady
                  : dictionary.inspect.analyzePreviewNote}
              </p>
            </div>
            <ActionButton
              type="button"
              variant="secondary"
              disabled={activeAnalysis?.status === 'loading'}
              onClick={() => handleAnalyzeZone(activeZone.id)}
              className="shrink-0"
            >
              {activeAnalysis?.status === 'loading'
                ? dictionary.inspect.analyzeRunning
                : dictionary.inspect.analyzeButton}
            </ActionButton>
          </div>

          {activeAnalysis?.status === 'not-configured' ? (
            <div
              role="status"
              className="mt-4 rounded-md border border-dashed border-border bg-muted/40 p-3 text-sm"
            >
              <p className="font-medium">{dictionary.inspect.analyzeNotConfigured}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {activeAnalysis.message}
              </p>
            </div>
          ) : null}

          {activeAnalysis?.status === 'error' ? (
            <div
              role="alert"
              className="mt-4 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
            >
              <p className="font-medium text-destructive">{dictionary.inspect.analyzeFailed}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {activeAnalysis.message}
              </p>
            </div>
          ) : null}

          {activeAnalysis?.status === 'ok' ? (
            <div className="mt-4 space-y-3 border-t border-border pt-4">
              <dl className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground">
                <div>
                  <dt className="inline uppercase tracking-wider">{dictionary.inspect.analyzeModelLabel}: </dt>
                  <dd className="inline text-foreground">{activeAnalysis.data.model}</dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">{dictionary.inspect.analyzeLatencyLabel}: </dt>
                  <dd className="inline text-foreground">{activeAnalysis.data.latencyMs} ms</dd>
                </div>
                {activeAnalysis.data.usage ? (
                  <div>
                    <dt className="inline uppercase tracking-wider">{dictionary.inspect.analyzeTokensLabel}: </dt>
                    <dd className="inline text-foreground">
                      {activeAnalysis.data.usage.inputTokens} in / {activeAnalysis.data.usage.outputTokens} out
                    </dd>
                  </div>
                ) : null}
                {activeAnalysis.data.estimatedCostUsd !== null ? (
                  <div>
                    <dt className="inline uppercase tracking-wider">{dictionary.inspect.analyzeCostLabel}: </dt>
                    <dd className="inline text-foreground">
                      ${activeAnalysis.data.estimatedCostUsd.toFixed(6)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {activeAnalysis.data.verdict === 'inconclusive' ? (
                <div
                  role="status"
                  className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300"
                >
                  <p className="flex items-center gap-2 font-medium">
                    <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
                    <span>{dictionary.inspect.analyzeInconclusiveTitle}</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed">
                    {activeAnalysis.data.retakeReason || dictionary.inspect.analyzeInconclusiveDefault}
                  </p>
                </div>
              ) : activeAnalysis.data.findings.length === 0 ? (
                <p className="rounded-md border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
                  {dictionary.inspect.analyzeEmpty}
                </p>
              ) : (
                <ul className="grid gap-2">
                  {activeAnalysis.data.findings.map((finding, index) => {
                    const styles = severityStyles[finding.severity]
                    return (
                      <li
                        key={`${finding.severity}-${finding.box.x}-${finding.box.y}-${index}`}
                        className="rounded-md border border-border bg-background p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span aria-hidden="true" className={cn('size-2 rounded-full', styles.dot)} />
                          <span className="text-sm font-semibold">
                            {dictionary.status[finding.severity].label}
                          </span>
                          <span className="ml-auto font-mono text-xs text-muted-foreground">
                            {dictionary.zones[finding.zoneId]} · {formatBox(finding.box)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {finding.rationale}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ) : null}
        </section>
      ) : null}

      <VideoSlot
        dictionary={dictionary}
        value={video}
        error={videoError}
        onFile={handleVideo}
        onClear={() => {
          videoDirtyRef.current = true
          setVideo(null)
          setVideoError(null)
          void saveStoredVideoMeta(null)
        }}
      />

      <section
        aria-labelledby="session-summary-title"
        className="mt-6 flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div>
          <h2
            id="session-summary-title"
            className="text-base font-semibold tracking-tight"
          >
            {dictionary.inspect.sessionTitle}
          </h2>
          <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {fmt(dictionary.inspect.sessionCount, {
              captured: filledCount,
              total: totalCount,
            })}
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {filledCount === 0
              ? dictionary.inspect.sessionEmpty
              : dictionary.inspect.savedLocallyNote}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {filledCount > 0 ? (
            <>
              <ActionButton
                type="button"
                variant="secondary"
                onClick={handleExportManifest}
                className="shrink-0"
              >
                <Download aria-hidden="true" className="size-4" />
                {dictionary.inspect.exportManifest}
              </ActionButton>
              <ActionButton
                type="button"
                variant="ghost"
                onClick={handleClearSession}
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                {dictionary.inspect.clearSession}
              </ActionButton>
            </>
          ) : null}
          <ActionLink
            href={routePath(locale, 'compare')}
            className="shrink-0"
          >
            {dictionary.inspect.sessionContinue}
            <ArrowRight aria-hidden="true" className="size-4" />
          </ActionLink>
        </div>
      </section>
    </div>
  )
}
