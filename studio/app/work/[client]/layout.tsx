import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { home } from '../../../paths'
import { commissions } from '../../../../works/commissions/clients'
export const metadata = {
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  icons: { icon: home + 'mark.svg' },
}
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ client: string }>
}) {
  const id = (await params).client
  if (!commissions.some((c) => c === id)) notFound()
  return (
    <html lang="ja">
      <head>
        <link rel="stylesheet" href={home + 'commissions/base.css'} />
        <link rel="stylesheet" href={home + 'commissions/' + id + '.css'} />
      </head>
      <body className={id}>{children}</body>
    </html>
  )
}
