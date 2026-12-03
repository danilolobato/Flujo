import { useState } from 'react'
import { Plus } from './icons'

export default function AddColumn({ tones, onAdd }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [tone, setTone] = useState('todo')

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim(), tone)
    setTitle('')
    setOpen(false)
  }

  if (!open) {
    return (
      <button type="button" className="addcol" onClick={() => setOpen(true)}>
        <Plus size={16} /> Añadir columna
      </button>
    )
  }

  return (
    <form
      className="addcol addcol--open"
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <input
        autoFocus
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nombre de la columna"
        aria-label="Nombre de la columna"
      />

      <div className="addcol__tones" role="radiogroup" aria-label="Color de la columna">
        {tones.map((t) => (
          <button
            key={t.value}
            type="button"
            role="radio"
            aria-checked={tone === t.value}
            aria-label={t.label}
            title={t.label}
            className={`swatch swatch--${t.value}`}
            onClick={() => setTone(t.value)}
          />
        ))}
      </div>

      <div className="addcol__actions">
        <button type="submit" className="btn btn--primary" disabled={!title.trim()}>
          Crear columna
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
          Cancelar
        </button>
      </div>
    </form>
  )
}