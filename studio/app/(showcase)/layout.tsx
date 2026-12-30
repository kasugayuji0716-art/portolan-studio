import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { home, publicUrl } from '../../paths'
import '../../src/base.css'
import '../../src/record.css'

export const viewport: Viewport = { themeColor: '#ffffff' }
export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: { default: 'OPEN YARD | Portolan Studio — AIサイトビルダー', template: '%s | Portolan Studio' },
  description:
    'Astra 6.3が設計した架空の工房開放日のサイト。Next.jsとTypeScriptで動く3ページ、制作記録、43部品の設計と実装を公開しています。',
  openGraph: {
    title: 'Portolan Studio | OPEN YARD',
    description: '完成サイトから部品を切り出し、次の依頼に使う。工房開放日の制作と検証の記録。',
    images: [publicUrl + 'cover.jpg'],
    locale: 'ja_JP',
    type: 'website',
  },
  referrer: 'no-referrer',
  icons: { icon: home + 'mark.svg' },
}
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  )
}
