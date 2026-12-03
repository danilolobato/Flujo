import { useEffect } from 'react'

// Cierra algo (un menú) al hacer clic o enfocar fuera de él
export default function useDismiss(ref, active, onDismiss) {
  useEffect(() => {
    if (!active) return
    const onOutside = (e) => {
      if (!ref.current?.contains(e.target)) onDismiss()
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [ref, active, onDismiss])
}