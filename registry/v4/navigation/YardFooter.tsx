import { useEvent } from '../../v3/context'
import { Mark } from '../identity/Mark'
import { Toast } from '../feedback/Toast'
import { ArrowUp } from 'lucide-react'

export function YardFooter() {
  const { signal, sheet, site } = useEvent()
  return (
    <>
      <footer className="oy-footer">
        <div>
          <Mark />
          {site.brand} <span>架空のイベントです。開催・予約受付はありません。</span>
        </div>
        <a href="#start">
          ページの先頭へ
          <ArrowUp size={16} />
        </a>
      </footer>
      <Toast message={sheet ? '' : signal} />
    </>
  )
}
