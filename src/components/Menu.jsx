import { useRef, useState } from 'react'
import useDismiss from '../hooks/useDismiss'
import './Menu.css'

export default function Menu({ label, title, trigger, triggerClass = '', align = 'left', children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const triggerRef = useRef(null)
  const close = () => setOpen(false)

  useDismiss(ref, open, close)

  const onKeyDown = (e) => {
    if (!open) return

    if (e.key === 'Escape') {
      close()
      triggerRef.current?.focus()
      return
    }

    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const items = [...ref.current.querySelectorAll('[role^="menuitem"]:not(:disabled)')]
    if (!items.length) return
    e.preventDefault()
    const i = items.indexOf(document.activeElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length
    items[next].focus()
  }

  return (
    <div className="menu" ref={ref} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClass}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        title={title}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
      </button>

      {open && (
        <div className={`menu__panel menu__panel--${align}`} role="menu" aria-label={label}>
          {children(close)}
        </div>
      )}
    </div>
  )
}