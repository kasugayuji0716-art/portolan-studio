import { ArrowUpRight } from 'lucide-react'
import { PhotoLabel } from '../identity/PhotoLabel'

type PhotoVariant =
  { kind: 'numbered'; number: string; label: string } | { kind: 'compact'; label: string }
export function PhotoTrigger({
  label,
  photo,
  open,
  variant,
}: {
  label: string
  photo: { src: string; alt: string }
  open: () => void
  variant: PhotoVariant
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={variant.kind === 'numbered' ? 'oy-still' : 'af-image'}
      onClick={open}
      aria-haspopup="dialog"
    >
      <img {...photo} loading="lazy" />
      {variant.kind === 'numbered' ? (
        <>
          <PhotoLabel number={variant.number} label={variant.label} />
          <span className="oy-plus">
            <ArrowUpRight size={22} />
          </span>
        </>
      ) : (
        <span>
          {variant.label} <ArrowUpRight size={15} />
        </span>
      )}
    </button>
  )
}
