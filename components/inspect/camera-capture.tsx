'use client'

import { Camera, Layers, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ActionButton } from '@/components/shared/action'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { cn } from '@/lib/utils'

const OVERLAY_STEPS = [
  { value: 0, className: 'opacity-0' },
  { value: 25, className: 'opacity-25' },
  { value: 40, className: 'opacity-40' },
  { value: 60, className: 'opacity-60' },
] as const

type CameraError = 'denied' | 'unavailable' | null

export function CameraCapture({
  zoneLabel,
  sideLabel,
  overlayUrl,
  dictionary,
  onCapture,
  onClose,
}: {
  zoneLabel: string
  sideLabel: string
  overlayUrl?: string | null
  dictionary: LocaleDictionary
  onCapture: (file: File) => void
  onClose: () => void
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<CameraError>(null)
  const [overlayIndex, setOverlayIndex] = useState(2)
  const hasOverlay = Boolean(overlayUrl)
  const activeOverlay = OVERLAY_STEPS[overlayIndex] ?? OVERLAY_STEPS[0]

  useEffect(() => {
    let cancelled = false

    async function start() {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setError('unavailable')
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          },
          audio: false,
        })
        if (cancelled) {
          for (const track of stream.getTracks()) track.stop()
          return
        }
        streamRef.current = stream
        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          void video.play().catch(() => undefined)
        }
        setReady(true)
      } catch (err) {
        if (cancelled) return
        const isDenied =
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
        setError(isDenied ? 'denied' : 'unavailable')
      }
    }

    void start()

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', handleKey)

    return () => {
      cancelled = true
      window.removeEventListener('keydown', handleKey)
      const stream = streamRef.current
      if (stream) {
        for (const track of stream.getTracks()) track.stop()
        streamRef.current = null
      }
      const video = videoRef.current
      if (video) video.srcObject = null
    }
  }, [])

  function handleShutter() {
    const video = videoRef.current
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const file = new File([blob], 'capture-' + Date.now() + '.jpg', {
          type: 'image/jpeg',
        })
        onCapture(file)
        onClose()
      },
      'image/jpeg',
      0.92,
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-capture-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-3 sm:p-6"
    >
      <div className="flex max-h-[95dvh] w-full max-w-2xl flex-col gap-3 overflow-y-auto rounded-lg border border-border bg-card p-4 shadow-lg sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="camera-capture-title" className="text-sm font-semibold">
              {dictionary.inspect.cameraTitle}
            </h2>
            <p className="mt-0.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {zoneLabel} / {sideLabel}
            </p>
          </div>
          <ActionButton
            type="button"
            variant="ghost"
            onClick={onClose}
            className="shrink-0 px-3"
          >
            <X aria-hidden="true" className="size-4" />
            {dictionary.inspect.cameraClose}
          </ActionButton>
        </div>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-muted">
          {error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
              {error === 'denied'
                ? dictionary.inspect.cameraDenied
                : dictionary.inspect.cameraUnavailable}
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="h-full w-full object-contain"
              />
              {hasOverlay && overlayUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element -- local pickup preview used as alignment guide */
                <img
                  src={overlayUrl}
                  alt=""
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity',
                    activeOverlay.className,
                  )}
                />
              ) : null}
              {!ready ? (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/80 p-4 text-sm text-muted-foreground">
                  {dictionary.inspect.cameraStarting}
                </div>
              ) : null}
            </>
          )}
        </div>

        {hasOverlay && !error ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <Layers aria-hidden="true" className="size-3.5 shrink-0" />
              {dictionary.inspect.cameraOverlayLabel}
            </p>
            <div
              role="group"
              aria-label={dictionary.inspect.cameraOverlayLabel}
              className="inline-flex overflow-hidden rounded-md border border-border"
            >
              {OVERLAY_STEPS.map((step, index) => {
                const active = index === overlayIndex
                return (
                  <button
                    key={step.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOverlayIndex(index)}
                    className={cn(
                      'min-h-11 px-3 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                      active
                        ? 'bg-foreground text-background'
                        : 'bg-background text-foreground hover:bg-muted',
                    )}
                  >
                    {step.value === 0 ? dictionary.inspect.cameraOverlayOff : step.value + '%'}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {hasOverlay && !error ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {dictionary.inspect.cameraOverlayHint}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <ActionButton type="button" variant="secondary" onClick={onClose}>
            {dictionary.inspect.cameraClose}
          </ActionButton>
          {!error ? (
            <ActionButton
              type="button"
              disabled={!ready}
              onClick={handleShutter}
            >
              <Camera aria-hidden="true" className="size-4" />
              {dictionary.inspect.cameraShutter}
            </ActionButton>
          ) : null}
        </div>
      </div>
    </div>
  )
}
