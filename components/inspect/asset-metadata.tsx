import { AlertCircle, Check, Info } from 'lucide-react'
import { formatBytes, formatDimensions } from '@/lib/format'
import type { AvifConversionResult } from '@/lib/image-pipeline'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { MediaAsset } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ConversionBadge({
  asset,
  conversion,
  dictionary,
}: {
  asset: MediaAsset
  conversion: AvifConversionResult | null
  dictionary: LocaleDictionary
}) {
  const isOk = asset.conversion === 'already-avif' || asset.conversion === 'converted'
  const isFailed = asset.conversion === 'failed' || conversion?.status === 'failed'
  const text =
    asset.conversion === 'already-avif'
      ? dictionary.inspect.conversionAlready
      : asset.conversion === 'converted'
        ? dictionary.inspect.conversionConverted
        : isFailed
          ? dictionary.inspect.conversionFailed
          : asset.conversion === 'pending-endpoint' || conversion?.status === 'pending-endpoint'
            ? dictionary.inspect.conversionPending
            : dictionary.inspect.conversionLocal

  return (
    <span
      className={cn(
        'inline-flex items-start gap-1.5 rounded-sm border px-2 py-1 font-mono text-[11px] uppercase tracking-wider',
        isOk
          ? 'border-border bg-muted text-foreground'
          : isFailed
            ? 'border-destructive/40 bg-destructive/10 text-destructive'
            : 'border-border bg-background text-muted-foreground',
      )}
    >
      {isOk ? (
        <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      ) : isFailed ? (
        <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      ) : (
        <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      )}
      <span>{text}</span>
    </span>
  )
}

export function AssetMetadata({
  asset,
  conversion,
  dictionary,
}: {
  asset: MediaAsset
  conversion: AvifConversionResult | null
  dictionary: LocaleDictionary
}) {
  const rows: { label: string; value: string; mono?: boolean; breakAll?: boolean }[] = [
    { label: dictionary.inspect.metaFile, value: asset.fileName },
    { label: dictionary.inspect.metaFormat, value: asset.originalFormat, mono: true },
    {
      label: dictionary.inspect.metaDimensions,
      value: formatDimensions(
        asset.width,
        asset.height,
        dictionary.inspect.dimensionsUnknown,
      ),
      mono: true,
    },
    { label: dictionary.inspect.metaSize, value: formatBytes(asset.sizeBytes), mono: true },
    { label: dictionary.inspect.metaTarget, value: asset.targetFormat.toUpperCase(), mono: true },
  ]

  if (typeof asset.normalizedSizeBytes === 'number' && asset.normalizedSizeBytes > 0) {
    rows.push({
      label: dictionary.inspect.metaAvifSize,
      value: formatBytes(asset.normalizedSizeBytes),
      mono: true,
    })
  }

  if (asset.sha256) {
    rows.push({
      label: dictionary.inspect.metaSha256,
      value: asset.sha256,
      mono: true,
      breakAll: true,
    })
  }

  return (
    <div className="rounded-md border border-border bg-background">
      <p className="border-b border-border px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        {dictionary.inspect.metadataTitle}
      </p>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 px-3 py-3 text-sm sm:grid-cols-[7.5rem_minmax(0,1fr)]">
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {row.label}
            </dt>
            <dd
              className={cn(
                row.breakAll ? 'break-all' : 'break-words',
                row.mono && 'font-mono text-xs',
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
        <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {dictionary.inspect.metaConversion}
        </dt>
        <dd className="space-y-1.5">
          <ConversionBadge
            asset={asset}
            conversion={conversion}
            dictionary={dictionary}
          />
          {conversion?.errorMessage ? (
            <p className="text-xs text-destructive">{conversion.errorMessage}</p>
          ) : null}
        </dd>
      </dl>
    </div>
  )
}
