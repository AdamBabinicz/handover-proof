'use client'

import { TriangleAlert, Video, X } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { ActionButton } from '@/components/shared/action'
import { formatBytes } from '@/lib/format'
import { ACCEPTED_VIDEO_ACCEPT_ATTR } from '@/lib/image-pipeline'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { cn } from '@/lib/utils'

export interface VideoSlotValue {
  name: string
  sizeBytes: number
  type: string
}

export function VideoSlot({
  dictionary,
  value,
  error,
  onFile,
  onClear,
}: {
  dictionary: LocaleDictionary
  value: VideoSlotValue | null
  error: string | null
  onFile: (file: File) => void
  onClear: () => void
}) {
  const [dragActive, setDragActive] = useState(false)

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragActive(true)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  return (
    <section
      aria-labelledby="walkaround-title"
      className="mt-6 rounded-lg border border-border bg-card p-4 sm:p-5"
    >
      <h2
        id="walkaround-title"
        className="flex items-center gap-2 text-base font-semibold tracking-tight"
      >
        <Video aria-hidden="true" className="size-4" />
        {dictionary.inspect.videoTitle}
      </h2>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {dictionary.inspect.videoLead}
      </p>

      {value ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{value.name}</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {value.type || 'video'} · {formatBytes(value.sizeBytes)}
            </p>
          </div>
          <ActionButton
            variant="ghost"
            onClick={onClear}
            className="px-3 text-muted-foreground hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4" />
            {dictionary.inspect.videoRemove}
          </ActionButton>
        </div>
      ) : (
        <label
          htmlFor="upload-walkaround-video"
          onDragOver={handleDragOver}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={cn(
            'mt-4 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-4 py-4 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
            dragActive
              ? 'border-foreground bg-muted'
              : 'border-border bg-background hover:bg-muted/60',
          )}
        >
          <input
            id="upload-walkaround-video"
            type="file"
            accept={ACCEPTED_VIDEO_ACCEPT_ATTR}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) onFile(file)
              event.currentTarget.value = ''
            }}
          />
          <span className="text-sm font-medium">
            {dictionary.inspect.videoPrompt}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {dictionary.inspect.videoAccepted}
          </span>
        </label>
      )}

      {error ? (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md border border-damage/40 bg-damage/10 px-3 py-2 text-sm text-damage"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </section>
  )
}
