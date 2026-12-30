// Behavior owned by the reader. The generated page supplies only declarative hooks.
for (const group of document.querySelectorAll('[data-cycle]')) {
  const frames = [...group.querySelectorAll('[data-frame]')]
  const current = group.querySelectorAll('[data-current]')
  let index = 0
  function show(delta) {
    index = (index + delta + frames.length) % frames.length
    frames.forEach((element, i) => {
      element.hidden = i !== index
    })
    if (delta && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frames[index].animate([{ opacity: 0.64 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' })
    }
    current.forEach((element) => {
      element.textContent = String(index + 1).padStart(2, '0')
    })
  }
  group.querySelectorAll('button[data-step]').forEach((button) => {
    button.addEventListener('click', () => show(Number(button.dataset.step)))
  })
  group.addEventListener('keydown', (event) => {
    if (!event.target.closest('[data-step]')) return
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return
    event.preventDefault()
    show(event.key === 'ArrowRight' ? 1 : -1)
  })
  let start
  group.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : undefined
    },
    { passive: true },
  )
  group.addEventListener(
    'touchend',
    (e) => {
      if (!start || e.touches.length || !e.changedTouches.length) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      start = undefined
      if (Math.abs(dx) > Math.max(54, Math.abs(dy) * 2)) show(dx > 0 ? -1 : 1)
    },
    { passive: true },
  )
  show(0)
}
for (const menu of document.querySelectorAll('details[data-menu]')) {
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false
  })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.open) return
    menu.open = false
    menu.querySelector('summary')?.focus()
  })
}
