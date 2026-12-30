export type Option<T> = { value: T; label: string; count?: number }

export function ChoiceGroup<T extends string | number>({
  label,
  options,
  value,
  onSelect,
}: {
  label: string
  options: readonly Option<T>[]
  value: T
  onSelect: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label}>
      {options.map((item) => (
        <button
          type="button"
          key={item.value}
          aria-pressed={value === item.value}
          onClick={() => onSelect(item.value)}
        >
          {item.label}
          {item.count !== undefined && <small>{item.count}</small>}
        </button>
      ))}
    </div>
  )
}
