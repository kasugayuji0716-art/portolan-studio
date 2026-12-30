import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { home, publicUrl } from '../../paths'
import '../../src/base.css'
import '../../src/record.css'
import '../../src/Series/series.css'

export const viewport: Viewport = { themeColor: '#ffffff' }
export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: { default: 'Portolan Studio | Astra 6.3のサイト制作事例', template: '%s | Portolan Studio' },
  description:
    '建築・陶器・校正サービスの3案件から、Astra 6.3が構成とコピーを生成。完成した15ページと、別案、再利用した部品、検証の記録を公開しています。',
  openGraph: {
    title: 'Portolan Studio | Astra 6.3と3つのサイト',
    description: '完成サイトから部品を切り出し、次の依頼に使う。3サイトの制作と検証の記録。',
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
