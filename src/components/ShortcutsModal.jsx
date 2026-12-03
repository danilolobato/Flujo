import { useRef } from 'react'
import useDialog from '../hooks/useDialog'
import { Close } from './icons'
import './ShortcutsModal.css'

const GROUPS = [
  {
    title: 'Tablero',
    items: [
      { keys: ['/'], label: 'Ir al buscador' },
      { keys: ['N'], label: 'Crear una nueva tarjeta' },
      { keys: ['?'], label: 'Abrir o cerrar esta guía' },
      { keys: ['Esc'], label: 'Limpiar la búsqueda o cerrar ventanas y menús' },
    ],
  },
  {
    title: 'Tarjetas',
    items: [
      { keys: ['Tab'], label: 'Moverte entre tarjetas y botones' },
      { keys: ['Enter'], label: 'Abrir la tarjeta enfocada' },
      { keys: ['Ctrl', 'Enter'], label: 'Guardar la tarjeta que estás editando' },
    ],
  },
  {
    title: 'Historial',
    items: [
      { keys: ['Ctrl', 'Z'], label: 'Deshacer el último cambio' },
      { keys: ['Ctrl', 'Shift', 'Z'], label: 'Rehacer el cambio' },
      { keys: ['Ctrl', 'Y'], label: 'Rehacer (alternativa)' },
    ],
  },
]

function ShortcutsDialog({ onClose }) {
  const ref = useRef(null)
  useDialog(ref, onClose)

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="sm" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" tabIndex={-1} ref={ref}>
        <header className="sm__head">
          <h2 id="shortcuts-title">Atajos de teclado</h2>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar" data-autofocus>
            <Close />
          </button>
        </header>

        <div className="sm__body">
          {GROUPS.map((group) => (
            <section key={group.title} aria-labelledby={`sm-${group.title}`}>
              <h3 id={`sm-${group.title}`}>{group.title}</h3>
              <ul className="sm__list">
                {group.items.map((item) => (
                  <li key={item.label} className="sm__row">
                    <span>{item.label}</span>
                    <span className="sm__keys">
                      {item.keys.map((k) => (
                        <kbd className="kbd" key={k}>
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="sm__note">En Mac usá ⌘ en lugar de Ctrl.</p>
      </div>
    </div>
  )
}

export default function ShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null
  return <ShortcutsDialog onClose={onClose} />
}