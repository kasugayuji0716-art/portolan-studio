import { home, library } from '../paths'
export default function Missing() {
  return (
    <html lang="ja">
      <head>
        <title>ページが見つかりません | Portolan Studio</title>
      </head>
      <body
        style={{
          margin: '12vh auto',
          maxWidth: 640,
          padding: '2em',
          fontFamily: 'system-ui,sans-serif',
        }}
      >
        <p>Portolan Studio</p>
        <h1>ページが見つかりません</h1>
        <p>
          <a href={home}>完成サイトに戻る</a>　<a href={library}>部品ライブラリを開く</a>
        </p>
      </body>
    </html>
  )
}
