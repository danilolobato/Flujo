import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'

// Maneja una ventana modal: Esc cierra, Tab queda dentro, el fondo no scrollea
// y al cerrar el foco vuelve al elemento que la abrió.
export default function useDialog(ref, onClose, locked = false) {
  // Se guarda durante el primer render, antes de que el modal tome el foco
  const openerRef = useRef(typeof document === 'undefined' ? null : document.activeElement)
  const closeRef = useRef(onClose)
  const lockedRef = useRef(locked)

  useEffect(() => {
    closeRef.current = onClose
    lockedRef.current = locked
  })

  useEffect(() => {
    const dialog = ref.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const first = dialog?.querySelector('[data-autofocus]')
    ;(first || dialog)?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape' && !lockedRef.current) {
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !dialog) return

      const nodes = dialog.querySelectorAll(FOCUSABLE)
      if (!nodes.length) return
      const firstNode = nodes[0]
      const lastNode = nodes[nodes.length - 1]
      const active = document.activeElement

      if (e.shiftKey && (active === firstNode || active === dialog)) {
        e.preventDefault()
        lastNode.focus()
      } else if (!e.shiftKey && active === lastNode) {
        e.preventDefault()
        firstNode.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      openerRef.current?.focus?.()
    }
  }, [ref])
}