import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { assets } from '../../../../registry/v5/routes'
import { home } from '../../../paths'
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  icons: { icon: home + 'mark.svg' },
}
export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = await params
  const service = slug[0] === 'cuepin'
  return (
    <html lang="ja">
      <head>
        <link
          rel="preload"
          as="font"
          href={assets + 'fonts/' + (service ? 'notosansjp' : 'shipporimincho') + '.woff2'}
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={assets + 'core.css'} />
        <link rel="stylesheet" href={assets + (service ? 'proof' : 'objects') + '.css'} />
      </head>
      <body>{children}</body>
    </html>
  )
}
