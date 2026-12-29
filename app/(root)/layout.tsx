import type { Metadata } from 'next'
import { getMetadataBase, OG_IMAGE_HEIGHT, OG_IMAGE_PATH, OG_IMAGE_WIDTH } from '@/lib/site-url'

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: 'HandoverProof — Neutral handover evidence for car rentals',
  description:
    'Record the car at pickup and again at return. Separate real new damage from shadows, reflections and pre-existing wear, then export a dispute-ready evidence report.',
  openGraph: {
    type: 'website',
    siteName: 'HandoverProof',
    title: 'HandoverProof — Neutral handover evidence for car rentals',
    description:
      'Record the car at pickup and again at return. Separate real new damage from shadows, reflections and pre-existing wear, then export a dispute-ready evidence report.',
    url: '/',
    images: [
      {
        url: OG_IMAGE_PATH,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: 'HandoverProof — Neutral handover evidence for car rentals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HandoverProof — Neutral handover evidence for car rentals',
    description:
      'Record the car at pickup and again at return. Separate real new damage from shadows, reflections and pre-existing wear.',
    images: [OG_IMAGE_PATH],
  },
}

export default function RootRedirectLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
