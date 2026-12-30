import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { SeverityPill } from '@/components/shared/status-pill'
import type { Locale } from '@/lib/i18n/registry'
import { routePathWithQuery } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { SampleCase } from '@/lib/types'

export function SampleCaseGrid({
  locale,
  dictionary,
  sampleCases,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  sampleCases: SampleCase[]
}) {
  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-3">
      {sampleCases.map((sampleCase) => {
        const copy = dictionary.cases[sampleCase.id]
        const outcomeParts = copy.outcome.split(' \u00b7 ')
        const thumbSrc = sampleCase.after.src.replace('/samples/', '/samples/thumbs/')
        const href = routePathWithQuery(locale, 'compare', {
          case: sampleCase.id,
        })
        return (
          <li
            key={sampleCase.id}
            className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-foreground/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
          >
            <Image
              src={thumbSrc}
              alt={copy.alt}
              width={720}
              height={540}
              sizes="(min-width: 1152px) 360px, (min-width: 768px) calc((100vw - 5.5rem) / 3), calc(100vw - 2rem)"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <div className="flex flex-col items-start gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  {dictionary.common.sampleCase}
                </span>
                <SeverityPill
                  severity={sampleCase.featuredSeverity}
                  label={dictionary.status[sampleCase.featuredSeverity].label}
                  className="whitespace-nowrap"
                />
              </div>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">
                <Link
                  href={href}
                  className="focus-visible:outline-none after:absolute after:inset-0"
                >
                  {copy.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {copy.summary}
              </p>
              <div className="mt-auto flex flex-col gap-2 pt-4">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs tracking-wide text-muted-foreground">
                  {outcomeParts.map((part, idx) => (
                    <span key={part} className="whitespace-nowrap">
                      {part}
                      {idx < outcomeParts.length - 1 ? (
                        <span aria-hidden="true" className="ml-2">{'\u00b7'}</span>
                      ) : null}
                    </span>
                  ))}
                </p>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-foreground">
                  {dictionary.common.openInCompare}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
