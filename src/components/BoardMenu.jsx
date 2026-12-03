import { useState } from 'react'
import Menu from './Menu'
import { Check, Chevron } from './icons'

function List({ boards, activeId, onSelect, onCreate, onDelete, close }) {
  const [name, setName] = useState('')
  const [confirming, setConfirming] = useState(false)
  const active = boards.find((b) => b.id === activeId)

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreate(name.trim())
    setName('')
    close()
  }

  return (
    <>
      <p className="menu__label">Tus tableros</p>
      {boards.map((b) => (
        <button
          key={b.id}
          type="button"
          role="menuitem"
          className={`menu__item ${b.id === activeId ? 'menu__item--on' : ''}`}
          aria-current={b.id === activeId ? 'true' : undefined}
          onClick={() => {
            onSelect(b.id)
            close()
          }}
        >
          <span className="menu__check">{b.id === activeId && <Check size={15} />}</span>
          {b.name}
        </button>
      ))}

      <div className="menu__sep" />
      <form className="menu__form" onSubmit={submit}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre del tablero nuevo"
          aria-label="Nombre del tablero nuevo"
        />
        <button type="submit" className="menu__add" disabled={!name.trim()}>
          Crear
        </button>
      </form>

      {boards.length > 1 && (
        <>
          <div className="menu__sep" />
          {confirming ? (
            <div className="menu__confirm">
              <p>¿Eliminar «{active?.name}»? No se puede deshacer.</p>
              <div className="menu__confirm-actions">
                <button
                  type="button"
                  role="menuitem"
                  className="menu__item menu__item--danger"
                  onClick={() => {
                    onDelete()
                    close()
                  }}
                >
                  Sí, eliminar
                </button>
                <button type="button" role="menuitem" className="menu__item" onClick={() => setConfirming(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button type="button" role="menuitem" className="menu__item menu__item--danger" onClick={() => setConfirming(true)}>
              Eliminar este tablero
            </button>
          )}
        </>
      )}
    </>
  )
}

export default function BoardMenu({ boards, activeId, onSelect, onCreate, onDelete }) {
  const active = boards.find((b) => b.id === activeId)

  return (
    <Menu
      label="Cambiar de tablero"
      triggerClass="boardbtn"
      trigger={
        <>
          <span className="boardbtn__name">{active?.name ?? 'Tablero'}</span>
          <Chevron size={16} />
        </>
      }
    >
      {(close) => (
        <List boards={boards} activeId={activeId} onSelect={onSelect} onCreate={onCreate} onDelete={onDelete} close={close} />
      )}
    </Menu>
  )
}