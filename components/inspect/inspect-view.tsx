import { InspectWorkspace } from '@/components/inspect/inspect-workspace'
import { PageHeading } from '@/components/shared/page-heading'
import { PreviewNotice } from '@/components/shared/preview-notice'
import type { Locale } from '@/lib/i18n/registry'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { InspectionProfile } from '@/lib/types'

export function InspectView({
  locale,
  dictionary,
  profile,
  liveModelAvailable,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  profile: InspectionProfile
  liveModelAvailable: boolean
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeading
        eyebrow={dictionary.inspect.eyebrow}
        title={dictionary.inspect.title}
        lead={dictionary.inspect.lead}
      />
      <PreviewNotice dictionary={dictionary} className="mt-6">
        {dictionary.inspect.localOnlyNotice}
      </PreviewNotice>
      <InspectWorkspace
        locale={locale}
        dictionary={dictionary}
        profile={profile}
        liveModelAvailable={liveModelAvailable}
      />
    </div>
  )
}
