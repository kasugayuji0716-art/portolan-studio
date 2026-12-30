import { Download } from 'lucide-react'
import { ActionButton } from './ActionButton'

export function DownloadButton({
  label,
  name,
  getText,
}: {
  label: string
  name: string
  getText: () => string
}) {
  function save() {
    const url = URL.createObjectURL(
      new Blob(['\ufeff', getText()], { type: 'text/plain;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = name + '.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  return (
    <ActionButton onPress={save}>
      {label}
      <Download size={18} />
    </ActionButton>
  )
}
