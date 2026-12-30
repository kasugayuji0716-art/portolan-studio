import { widths, type Device, type Report } from './workflow'

/** Read the browser's layout in CSS pixels, independent of the editor's zoom level. */
function readLayout(doc: Document, width: number) {
  const issues: string[] = []
  const root = doc.documentElement
  if (root.clientWidth !== width || !doc.querySelector('h1'))
    throw new Error('画面を正しい幅で展開できませんでした。')
  const contentWidth = root.scrollWidth
  if (contentWidth > width)
    issues.push(`横幅が ${contentWidth - width} px 超過（${contentWidth} / ${width} px）`)
  const controls = [...doc.querySelectorAll('a,summary,.choice')].filter(
    (el) => el.getClientRects().length,
  )
  let minTarget = Infinity
  const rects = controls.map((el) => el.getBoundingClientRect())
  controls.forEach((el, i) => {
    const r = rects[i]
    const label = el.textContent?.trim().slice(0, 24)
    minTarget = Math.min(minTarget, r.height)
    if (r.height < 44) issues.push(`「${label}」の高さが 44 px 未満です。`)
    if (r.left < -0.5 || r.right > width + 0.5) issues.push(`「${label}」が画面外に出ています。`)
    if (el.tagName === 'A' && !doc.getElementById(el.getAttribute('href')!.slice(1)))
      issues.push(`「${label}」の移動先がありません。`)
    if (
      rects
        .slice(0, i)
        .some(
          (p) =>
            Math.min(p.right, r.right) > Math.max(p.left, r.left) &&
            Math.min(p.bottom, r.bottom) > Math.max(p.top, r.top),
        )
    )
      issues.push(`「${label}」が他の操作領域と重なっています。`)
  })
  if (!controls.length) throw new Error('検証するボタンが見つかりません。')
  return { width, contentWidth, minTarget: Math.floor(minTarget), issues }
}

export function inspect(doc: Document, width: number): Omit<Report, 'duration'> {
  const initial = readLayout(doc, width)
  const target = doc.querySelector('#hero .action')?.getBoundingClientRect()
  const button = target
    ? { left: Math.round(target.left), width: Math.round(target.width), right: Math.round(target.right) }
    : undefined
  // This document is isolated and removed after inspection. Opening the native
  // controls catches overflow in content that does not participate in initial layout.
  const toggles = doc.querySelectorAll('details')
  for (const detail of toggles) detail.open = true
  const expanded = readLayout(doc, width)
  const variants = [expanded]
  const buttons = doc.querySelectorAll<HTMLInputElement>('.choice input')
  for (const input of buttons) {
    input.checked = true
    const result = readLayout(doc, width)
    const panel = doc.getElementById(input.getAttribute('aria-controls') ?? '')
    if (!panel?.getClientRects().length) result.issues.push('選択した項目の内容が開きません。')
    variants.push(result)
  }
  const images = Array.from(doc.images)
  if (images.some((image) => !image.complete || !image.naturalWidth))
    expanded.issues.push('表示できない写真があります。')

  return {
    width,
    button,
    expanded: toggles.length,
    choices: buttons.length,
    images: images.length,
    minTarget: Math.min(initial.minTarget, ...variants.map((v) => v.minTarget)),
    contentWidth: Math.max(initial.contentWidth, ...variants.map((v) => v.contentWidth)),
    issues: [
      ...initial.issues,
      ...new Set(
        variants
          .flatMap((v) => v.issues)
          .filter((issue) => !initial.issues.includes(issue))
          .map((issue) => '展開後 ・ ' + issue),
      ),
    ],
  }
}

export function measure(html: string, device: Device): Promise<Report> {
  const start = performance.now()
  const width = widths[device]
  return new Promise((resolve) => {
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-same-origin')
    frame.setAttribute('aria-hidden', 'true')
    frame.tabIndex = -1
    frame.style.cssText = `position:fixed;visibility:hidden;left:-2500px;top:0;border:0;width:${width}px;height:844px`
    function finish(data: Omit<Report, 'duration'>) {
      clearTimeout(timeout)
      frame.remove()
      resolve({ ...data, duration: Math.round(performance.now() - start) })
    }
    function fail(message: string) {
      finish({ width, contentWidth: 0, minTarget: 0, issues: [message] })
    }
    const timeout = setTimeout(() => fail('検証が時間切れです。再試行してください。'), 8000)
    frame.onload = async () => {
      try {
        const doc = frame.contentDocument!
        await doc.fonts.ready
        finish(inspect(doc, width))
      } catch {
        fail('プレビューを測定できません。再試行してください。')
      }
    }
    frame.srcdoc = html
    document.body.append(frame)
  })
}
