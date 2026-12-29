import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import {
  SiteFooter,
} from '@/components/layout/site-footer'
import {
  SiteHeader,
  SiteHeaderFallback,
} from '@/components/layout/site-header'
import {
  getDictionary,
  isLocale,
  locales,
  localeRegistry,
  type Locale,
} from '@/lib/i18n/registry'
import { getMetadataBase, OG_IMAGE_HEIGHT, OG_IMAGE_PATH, OG_IMAGE_WIDTH } from '@/lib/site-url'
import { THEME_COOKIE, themeClassFromCookie } from '@/lib/theme'
import { cn } from '@/lib/utils'
import '../globals.css'

const plexSans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f5f2' },
    { media: '(prefers-color-scheme: dark)', color: '#0d100f' },
  ],
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) return {}
  const entry = localeRegistry[rawLocale]
  const dictionary = entry.dictionary
  const fullTitle = `${dictionary.brand.name} — ${dictionary.brand.tagline}`
  return {
    metadataBase: getMetadataBase(),
    manifest: '/manifest.webmanifest',
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/icon-light-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: light)' },
        { url: '/icon-dark-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
      ],
      apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    applicationName: dictionary.brand.name,
    title: {
      default: fullTitle,
      template: `%s · ${dictionary.brand.name}`,
    },
    description: dictionary.meta.description,
    openGraph: {
      type: 'website',
      siteName: dictionary.brand.name,
      locale: entry.dateLocale.replace('-', '_'),
      title: fullTitle,
      description: dictionary.meta.description,
      url: `/${rawLocale}`,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: dictionary.meta.description,
      images: [OG_IMAGE_PATH],
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale
  const dictionary = getDictionary(locale)
  const cookieStore = await cookies()
  const theme = themeClassFromCookie(cookieStore.get(THEME_COOKIE)?.value)

  return (
    <html
      lang={locale}
      className={cn(
        'bg-background',
        plexSans.variable,
        plexMono.variable,
        theme,
      )}
    >
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:text-primary-foreground"
        >
          {dictionary.common.skipToContent}
        </a>
        <div className="flex min-h-dvh flex-col">
          <Suspense fallback={<SiteHeaderFallback />}>
            <SiteHeader locale={locale} dictionary={dictionary} />
          </Suspense>
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} dictionary={dictionary} />
        </div>
      </body>
    </html>
  )
}
