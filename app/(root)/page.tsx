import { redirect } from 'next/navigation'
import { DEFAULT_LOCALE } from '@/lib/i18n/registry'

export default function RootPage() {
  redirect(`/${DEFAULT_LOCALE}`)
}
