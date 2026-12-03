import { useEffect, useRef } from 'react'
import { Close, Plus, Redo, Search, Undo } from './icons'
import './Header.css'

export default function Header({
  query,
  onQuery,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onNewCard,
  boardMenu,
  moreMenu,
}) {
  const inputRef = useRef(null)

  // Atajo "/" para ir al buscador (solo si no estás escribiendo en otro campo)
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const onInputKey = (e) => {
    if (e.key !== 'Escape') return
    if (query) onQuery('')
    else e.currentTarget.blur()
  }

  return (
    <header className="hd">
      <div className="hd__left">
        <a className="logo" href="/" aria-label="Flujo, ir al inicio">
          <span className="logo__mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="logo__name">Flujo</span>
        </a>
        <span className="hd__sep" aria-hidden="true" />
        {boardMenu}
      </div>

      <div className="search">
        <Search size={17} />
        <input
          ref={inputRef}
          type="search"
          placeholder="Buscar tarjetas"
          aria-label="Buscar tarjetas"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={onInputKey}
        />
        {query ? (
          <button type="button" className="search__clear" aria-label="Borrar búsqueda" onClick={() => onQuery('')}>
            <Close size={13} />
          </button>
        ) : (
          <kbd className="kbd" aria-hidden="true">/</kbd>
        )}
      </div>

      <div className="hd__right">
        <div className="hd__history" role="group" aria-label="Historial">
          <button type="button" className="iconbtn" disabled={!canUndo} onClick={onUndo} title="Deshacer (Ctrl Z)" aria-label="Deshacer">
            <Undo />
          </button>
          <button type="button" className="iconbtn" disabled={!canRedo} onClick={onRedo} title="Rehacer (Ctrl Shift Z)" aria-label="Rehacer">
            <Redo />
          </button>
        </div>

        <button type="button" className="newbtn" onClick={onNewCard}>
          <Plus size={17} />
          <span className="newbtn__label">Nueva tarjeta</span>
          <kbd className="kbd" aria-hidden="true">N</kbd>
        </button>

        {moreMenu}
      </div>
    </header>
  )
}