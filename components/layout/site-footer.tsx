import type { Locale } from '@/lib/i18n/registry'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { BrandMark } from './brand-mark'

export function SiteFooter({
  locale,
  dictionary,
}: {
  locale: Locale
  dictionary: LocaleDictionary
}) {
  return (
    <footer className="border-t border-border print:hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <BrandMark className="mt-0.5 size-6 shrink-0 text-foreground" />
          <div>
            <p className="text-sm font-medium">{dictionary.brand.name}</p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {dictionary.brand.tagline}
            </p>
          </div>
        </div>
        <p className="max-w-md font-mono text-xs leading-relaxed tracking-wide text-muted-foreground md:text-right">
          <span className="uppercase">{locale}</span>
          {' · '}
          {dictionary.common.previewNotice}
        </p>
      </div>
    </footer>
  )
}
