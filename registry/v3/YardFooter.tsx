import { useEvent } from './context'
import { Mark } from './Mark'
import { ArrowUp, Check } from 'lucide-react'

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
      <div className={'oy-signal' + (signal && !sheet ? ' visible' : '')} role="status">
        {signal && (
          <>
            <Check size={17} />
            {signal}
          </>
        )}
      </div>
    </>
  )
}
