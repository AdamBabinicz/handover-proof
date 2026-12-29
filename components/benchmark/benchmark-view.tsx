import { CircleAlert, Gauge } from 'lucide-react'
import { PageHeading } from '@/components/shared/page-heading'
import type { BenchmarkMetric } from '@/lib/i18n/types'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { InspectionProfile } from '@/lib/types'

const METRICS: BenchmarkMetric[] = ['falsePositives', 'latency', 'cost']

function EmptyCell({
  label,
  dictionary,
}: {
  label: string
  dictionary: LocaleDictionary
}) {
  return (
    <div className="md:border-l md:border-border md:px-5 md:py-4">
      <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground md:hidden">
        {label}
      </p>
      <p className="mt-1 md:mt-0">
        <span className="inline-flex items-center rounded-sm border border-dashed border-border px-2 py-1 font-mono text-xs text-muted-foreground">
          {dictionary.benchmark.awaiting}
        </span>
      </p>
    </div>
  )
}

export function BenchmarkView({
  dictionary,
  profile,
}: {
  dictionary: LocaleDictionary
  profile: InspectionProfile
}) {
  const copy = dictionary.benchmark

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        lead={copy.lead}
      />

      <section className="mt-8">
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-border bg-muted md:grid">
            <p className="px-5 py-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {copy.columns.metric}
            </p>
            <p className="border-l border-border px-5 py-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {copy.columns.naive}
            </p>
            <p className="border-l border-border px-5 py-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {copy.columns.model}
            </p>
          </div>
          <ul>
            {METRICS.map((metric) => (
              <li
                key={metric}
                className="grid gap-3 border-t border-border px-5 py-4 first:border-t-0 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-0 md:px-0 md:py-0"
              >
                <div className="md:px-5 md:py-4">
                  <p className="text-sm font-medium">{copy.rows[metric].label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {copy.rows[metric].hint}
                  </p>
                </div>
                <EmptyCell label={copy.columns.naive} dictionary={dictionary} />
                <EmptyCell label={copy.columns.model} dictionary={dictionary} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="flex items-start gap-2.5 text-base font-semibold tracking-tight">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {copy.emptyTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {copy.emptyBody}
          </p>
        </section>

        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-base font-semibold tracking-tight">
            {copy.harnessTitle}
          </h2>
          <ol className="mt-4 flex flex-col gap-3">
            {copy.harnessSteps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-sm border border-border font-mono text-xs text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section
        aria-labelledby="benchmark-status-title"
        className="mt-6 rounded-lg border border-border bg-card p-5"
      >
        <h2
          id="benchmark-status-title"
          className="flex items-center gap-2 text-base font-semibold tracking-tight"
        >
          <Gauge aria-hidden="true" className="size-4" />
          {copy.statusTitle}
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {copy.statusModelLabel}
            </dt>
            <dd className="mt-1 text-sm">{profile.model.label}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {copy.statusEndpointLabel}
            </dt>
            <dd className="mt-1 break-all font-mono text-xs">{profile.model.baseUrl}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {copy.statusRunsLabel}
            </dt>
            <dd className="mt-1 font-mono text-sm">{copy.statusRunsValue}</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
