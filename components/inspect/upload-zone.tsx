'use client'

import { Camera, Download, ImagePlus, TriangleAlert, Upload, X } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { AssetMetadata } from '@/components/inspect/asset-metadata'
import { CameraCapture } from '@/components/inspect/camera-capture'
import { ActionButton } from '@/components/shared/action'
import { formatBytes } from '@/lib/format'
import { avifDownloadName } from '@/lib/session-store'
import {
  ACCEPTED_IMAGE_ACCEPT_ATTR,
  type AvifConversionResult,
} from '@/lib/image-pipeline'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { MediaAsset, Side, SurfaceZoneId } from '@/lib/types'
import { cn } from '@/lib/utils'

export interface PhotoSlot {
  asset: MediaAsset
  previewUrl: string | null
  conversion: AvifConversionResult | null
}

export function UploadZone({
  zoneId,
  zoneLabel,
  side,
  dictionary,
  slot,
  error,
  overlayUrl,
  onFile,
  onClear,
}: {
  zoneId: SurfaceZoneId
  zoneLabel: string
  side: Side
  dictionary: LocaleDictionary
  slot: PhotoSlot | undefined
  error: string | undefined
  overlayUrl?: string | null
  onFile: (file: File) => void
  onClear: () => void
}) {
  const [dragActive, setDragActive] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const inputId = `upload-${zoneId}-${side}`
  const sideCopy = dictionary.sides[side]

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragActive(true)
  }

  function handleDragLeave() {
    setDragActive(false)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {sideCopy.short}
          </span>
          {sideCopy.label}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {sideCopy.hint}
        </p>
      </div>

      <label
        htmlFor={inputId}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex min-h-44 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-5 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
          dragActive
            ? 'border-foreground bg-muted'
            : 'border-border bg-background hover:bg-muted/60',
        )}
      >
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_ACCEPT_ATTR}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) onFile(file)
            event.currentTarget.value = ''
          }}
        />
        {slot?.previewUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview, never persisted */}
            <img
              src={slot.previewUrl}
              alt={`${zoneLabel} — ${sideCopy.label}`}
              className="max-h-56 w-auto max-w-full rounded-sm border border-border object-contain"
            />
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              <ImagePlus aria-hidden="true" className="size-4" />
              {dictionary.inspect.dropReplace}
            </span>
          </>
        ) : slot ? (
          <>
            <span className="inline-flex size-11 items-center justify-center rounded-md border border-border bg-card">
              <ImagePlus aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-medium">
              {dictionary.inspect.dropReplace}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {slot.asset.originalFormat} · {formatBytes(slot.asset.sizeBytes)}
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex size-11 items-center justify-center rounded-md border border-border bg-card">
              <Upload aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-medium">
              {dragActive
                ? dictionary.inspect.dropActive
                : dictionary.inspect.dropPrompt}
            </span>
            <span className="text-balance font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {dictionary.inspect.acceptedHint}
            </span>
          </>
        )}
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <ActionButton
          type="button"
          variant="secondary"
          onClick={() => setCameraOpen(true)}
          className="px-3"
        >
          <Camera aria-hidden="true" className="size-4" />
          {dictionary.inspect.cameraOpen}
        </ActionButton>
        {overlayUrl && side === 'return' ? (
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {dictionary.inspect.cameraOverlayLabel}
          </span>
        ) : null}
      </div>

      {cameraOpen ? (
        <CameraCapture
          zoneLabel={zoneLabel}
          sideLabel={sideCopy.label}
          overlayUrl={overlayUrl}
          dictionary={dictionary}
          onCapture={onFile}
          onClose={() => setCameraOpen(false)}
        />
      ) : null}

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md border border-damage/40 bg-damage/10 px-3 py-2 text-sm text-damage"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}

      {slot ? (
        <>
          <AssetMetadata
            asset={slot.asset}
            conversion={slot.conversion}
            dictionary={dictionary}
          />
          <div className="flex flex-wrap items-center gap-2">
            {slot.conversion?.href &&
            (slot.asset.conversion === 'converted' || slot.asset.conversion === 'already-avif') ? (
              <a
                href={slot.conversion.href}
                download={avifDownloadName(zoneId, side, slot.asset.sha256)}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Download aria-hidden="true" className="size-4" />
                {dictionary.inspect.downloadAvif}
              </a>
            ) : null}
            <ActionButton
              variant="ghost"
              onClick={onClear}
              className="px-3 text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
              {dictionary.inspect.removeAsset}
            </ActionButton>
          </div>
        </>
      ) : null}
    </div>
  )
}
