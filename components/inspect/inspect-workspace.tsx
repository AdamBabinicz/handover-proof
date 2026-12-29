'use client'

import { ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { UploadZone, type PhotoSlot } from '@/components/inspect/upload-zone'
import {
  VideoSlot,
  type VideoSlotValue,
} from '@/components/inspect/video-slot'
import { ActionLink } from '@/components/shared/action'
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
  revokePreviewUrl,
} from '@/lib/image-pipeline'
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

export function InspectWorkspace({
  locale,
  dictionary,
  profile,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  profile: InspectionProfile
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
  const uploadSeqRef = useRef<Partial<Record<SlotKey, number>>>({})

  useEffect(() => {
    const urls = previewUrlsRef.current
    return () => {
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

    const conversion = await requestAvifConversion({ asset: baseAsset, source: file })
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
    }

    setSlots((previous) => ({
      ...previous,
      [key]: { asset: updatedAsset, previewUrl: nextPreviewUrl, conversion },
    }))
  }

  function clearPhoto(zoneId: SurfaceZoneId, side: Side) {
    const key = slotKey(zoneId, side)
    uploadSeqRef.current[key] = (uploadSeqRef.current[key] ?? 0) + 1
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
  }

  function handleVideo(file: File) {
    if (!isAcceptedVideo(file)) {
      setVideoError(dictionary.inspect.videoUnsupported)
      return
    }
    setVideoError(null)
    setVideo({ name: file.name, sizeBytes: file.size, type: file.type })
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
          className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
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
                onFile={(file) => handlePhoto(activeZone.id, side, file)}
                onClear={() => clearPhoto(activeZone.id, side)}
              />
            )
          })}
        </div>
      </fieldset>

      <VideoSlot
        dictionary={dictionary}
        value={video}
        error={videoError}
        onFile={handleVideo}
        onClear={() => {
          setVideo(null)
          setVideoError(null)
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
          {filledCount === 0 ? (
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {dictionary.inspect.sessionEmpty}
            </p>
          ) : null}
        </div>
        <ActionLink
          href={routePath(locale, 'compare')}
          className="shrink-0"
        >
          {dictionary.inspect.sessionContinue}
          <ArrowRight aria-hidden="true" className="size-4" />
        </ActionLink>
      </section>
    </div>
  )
}
