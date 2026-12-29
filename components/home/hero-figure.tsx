import { SeverityPill } from '@/components/shared/status-pill'
import { severityStyles } from '@/components/shared/severity'
import { buildFindingCodes } from '@/lib/findings'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { STAGE } from '@/lib/stage'
import type { SampleCase } from '@/lib/types'
import { cn } from '@/lib/utils'

const CHIP_WIDTH = 64
const CHIP_HEIGHT = 40
const CHIP_GAP = 6

export function HeroFigure({
  sampleCase,
  dictionary,
}: {
  sampleCase: SampleCase
  dictionary: LocaleDictionary
}) {
  const primary =
    sampleCase.findings.find((item) => item.severity === sampleCase.featuredSeverity) ??
    sampleCase.findings[0]
  const codes = buildFindingCodes(sampleCase.findings)
  const styles = severityStyles[primary.severity]
  const chipY = Math.max(primary.box.y - CHIP_HEIGHT - CHIP_GAP, 0)

  return (
    <figure className="w-full">
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
        <svg
          viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
          role="img"
          aria-label={dictionary.cases[sampleCase.id].alt}
          className="block h-auto w-full"
        >
          <image
            href={sampleCase.after.src}
            x="0"
            y="0"
            width={STAGE.width}
            height={STAGE.height}
            preserveAspectRatio="xMidYMid slice"
          />
          <rect
            x={primary.box.x}
            y={primary.box.y}
            width={primary.box.width}
            height={primary.box.height}
            className={cn('fill-transparent', styles.stroke)}
            strokeWidth={6}
          />
          <rect
            x={primary.box.x}
            y={chipY}
            width={CHIP_WIDTH}
            height={CHIP_HEIGHT}
            rx="4"
            className={styles.fill}
          />
          <text
            x={primary.box.x + CHIP_WIDTH / 2}
            y={chipY + 28}
            textAnchor="middle"
            className="fill-background font-mono text-[26px] font-semibold"
          >
            {codes.get(primary.id)}
          </text>
        </svg>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {dictionary.home.heroFigureCaption}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {dictionary.home.heroFigureNote}
            </p>
          </div>
          <SeverityPill
            severity={primary.severity}
            label={dictionary.status[primary.severity].label}
          />
        </div>
      </div>
    </figure>
  )
}
