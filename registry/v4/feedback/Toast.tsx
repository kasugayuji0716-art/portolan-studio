import { Check } from 'lucide-react'

export function Toast({ message }: { message: string }) {
  return (
    <div className={'oy-signal' + (message ? ' visible' : '')} role="status">
      {message && (
        <>
          <Check size={17} />
          {message}
        </>
      )}
    </div>
  )
}
