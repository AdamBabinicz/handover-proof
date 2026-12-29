import { Check, Info } from 'lucide-react'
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
  const converted = asset.conversion === 'already-avif'
  const text = converted
    ? dictionary.inspect.conversionAlready
    : conversion?.status === 'pending-endpoint'
      ? dictionary.inspect.conversionPending
      : dictionary.inspect.conversionLocal

  return (
    <span
      className={cn(
        'inline-flex items-start gap-1.5 rounded-sm border border-border px-2 py-1 font-mono text-[11px] uppercase tracking-wider',
        converted
          ? 'bg-muted text-foreground'
          : 'bg-background text-muted-foreground',
      )}
    >
      {converted ? (
        <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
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
  const rows: { label: string; value: string; mono?: boolean }[] = [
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
            <dd className={cn('break-words', row.mono && 'font-mono text-xs')}>
              {row.value}
            </dd>
          </div>
        ))}
        <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {dictionary.inspect.metaConversion}
        </dt>
        <dd>
          <ConversionBadge
            asset={asset}
            conversion={conversion}
            dictionary={dictionary}
          />
        </dd>
      </dl>
    </div>
  )
}
