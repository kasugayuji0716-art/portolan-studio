import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { home } from '../../paths'
import { site } from './data'

const event = home + 'open-yard/'
const title = site.brand + ' ' + site.ops.dates[0].slice(0, 4) + ' — ' + site.name
export const metadata: Metadata = {
  title: { default: title, template: '%s | ' + title },
  description: '六つの工房の実演や体験を選び、徒歩で巡る見学プランを組み立てる架空のイベントサイト。',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  icons: { icon: event + 'mark.svg' },
}
export const viewport: Viewport = { themeColor: '#f8f7f2' }
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link
          rel="preload"
          href={event + 'fonts/Anton-Regular.ttf'}
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={event + 'yard.css'} />
        <link rel="stylesheet" href={event + 'compare.css'} />
      </head>
      <body>
        <div id="event">{children}</div>
      </body>
    </html>
  )
}
