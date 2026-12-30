import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { home, publicUrl } from '../../paths'
import '../../src/base.css'
import '../../src/record.css'
import '../../src/Series/series.css'

export const viewport: Viewport = { themeColor: '#ffffff' }
export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: {
    default: 'Portolan Studio | 依頼の背景から設計するAIサイトビルダー',
    template: '%s | Portolan Studio',
  },
  description:
    '依頼主の事業を理解し、訪問者が迷う理由から訴求と構成を決める。Astra 6.3によるサイト設計と動く出力、カテゴリ別の部品ライブラリを確認できます。',
  openGraph: {
    title: 'Portolan Studio | 依頼の背景からサイトを設計する',
    description: '依頼主の事業、訪問者の迷い、Astra 6.3の設計判断と完成サイトを見比べる制作デモ。',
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
