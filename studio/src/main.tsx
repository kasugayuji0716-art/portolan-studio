import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { Header, Footer } from './Shell'
import { Preview } from './Preview'
import { Studio } from './Studio'
import { Library } from './Library'
import './base.css'
import './record.css'

const address = () => location.hash.slice(1).split('/')
function App() {
  const [[route, id], navigate] = useState(address)
  const view = ['studio', 'library'].includes(route) ? route : 'preview'
  useEffect(() => {
    const changed = () => {
      const next = address()
      if (next[0] === 'content') {
        document.getElementById('content')?.focus()
        return
      }
      const different = next[0] !== route
      navigate(next)
      if (different || window.scrollY > 110) {
        window.scrollTo(0, 0)
        if (different) document.getElementById('content')?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [route])
  useEffect(() => {
    document.title =
      { preview: 'OPEN YARD', library: '部品ライブラリ', studio: '制作記録' }[
        view as 'studio' | 'library' | 'preview'
      ] + ' | Portolan Studio — AIサイトビルダー'
  }, [view])
  return (
    <>
      <Header view={view} />
      <main className="frame" id="content" tabIndex={-1}>
        {view === 'studio' ? (
          <Studio id={id} />
        ) : view === 'library' ? (
          <Library id={id} />
        ) : (
          <Preview id={id} />
        )}
      </main>
      <Footer />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
