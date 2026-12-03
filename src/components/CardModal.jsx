import { useRef, useState } from 'react'
import useDialog from '../hooks/useDialog'
import { PRIORITIES, TAG_COLORS } from '../data/initialBoard'
import { Close, Plus } from './icons'
import './CardModal.css'

const newId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

function CardDialog({ initialCard, initialColumnId, columns, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(initialCard?.title ?? '')
  const [description, setDescription] = useState(initialCard?.description ?? '')
  const [tag, setTag] = useState(initialCard?.tag || 'dev')
  const [priority, setPriority] = useState(initialCard?.priority || 'medium')
  const [dueDate, setDueDate] = useState(initialCard?.dueDate ?? '')
  const [subtasks, setSubtasks] = useState(
    Array.isArray(initialCard?.subtasks) ? initialCard.subtasks : []
  )
  const [newSubtask, setNewSubtask] = useState('')
  const [columnId, setColumnId] = useState(
    columns.some((c) => c.id === initialColumnId) ? initialColumnId : columns[0]?.id
  )

  const dialogRef = useRef(null)
  const formRef = useRef(null)
  const titleRef = useRef(null)

  useDialog(dialogRef, onClose)

  const done = subtasks.filter((s) => s.done).length
  const progress = subtasks.length ? Math.round((done / subtasks.length) * 100) : 0

  const addSubtask = () => {
    const clean = newSubtask.trim()
    if (!clean) return
    setSubtasks((prev) => [...prev, { id: newId('s'), text: clean, done: false }])
    setNewSubtask('')
  }

  const toggleSubtask = (id) =>
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)))

  const removeSubtask = (id) => setSubtasks((prev) => prev.filter((s) => s.id !== id))

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      titleRef.current?.focus()
      return
    }

    const pending = newSubtask.trim()
    const finalSubtasks = pending
      ? [...subtasks, { id: newId('s'), text: pending, done: false }]
      : subtasks

    onSave({
      id: initialCard?.id || newId('c'),
      title: cleanTitle,
      description: description.trim(),
      tag,
      priority,
      dueDate,
      subtasks: finalSubtasks,
      columnId,
      createdAt: initialCard?.createdAt || new Date().toISOString(),
    })
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="cm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-modal-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <header className="cm__bar">
          <h2 id="card-modal-title">{initialCard ? 'Editar tarjeta' : 'Nueva tarjeta'}</h2>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Cerrar">
            <Close />
          </button>
        </header>

        <form
          ref={formRef}
          className="cm__form"
          noValidate
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault()
              formRef.current?.requestSubmit()
            }
          }}
        >
          <div className="cm__body">
            <div className="cm__main">
              <input
                ref={titleRef}
                data-autofocus
                className="cm__title"
                type="text"
                aria-label="Título de la tarjeta"
                placeholder="Título de la tarjeta"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="cm__block">
                <label className="cm__label" htmlFor="cm-desc">
                  Descripción
                </label>
                <textarea
                  id="cm-desc"
                  className="cm__textarea"
                  rows={4}
                  placeholder="Detalles, criterios o notas rápidas"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="cm__block">
                <div className="cm__label-row">
                  <span className="cm__label" id="cm-check-label">
                    Checklist
                  </span>
                  {subtasks.length > 0 && (
                    <span className="cm__count">
                      {done}/{subtasks.length}
                    </span>
                  )}
                </div>

                {subtasks.length > 0 && (
                  <div
                    className="cm__bar-progress"
                    role="progressbar"
                    aria-labelledby="cm-check-label"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  >
                    <i style={{ width: `${progress}%` }} />
                  </div>
                )}

                {subtasks.length > 0 && (
                  <ul className="cm__list">
                    {subtasks.map((st) => (
                      <li key={st.id} className="cm__item">
                        <label>
                          <input
                            type="checkbox"
                            checked={Boolean(st.done)}
                            onChange={() => toggleSubtask(st.id)}
                          />
                          <span className={st.done ? 'is-done' : ''}>{st.text}</span>
                        </label>
                        <button
                          type="button"
                          className="iconbtn iconbtn--sm"
                          onClick={() => removeSubtask(st.id)}
                          aria-label={`Quitar «${st.text}»`}
                        >
                          <Close size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="cm__add">
                  <input
                    type="text"
                    aria-label="Nueva subtarea"
                    placeholder="Añadir un paso"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault()
                        addSubtask()
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn--ghost cm__add-btn"
                    onClick={addSubtask}
                    disabled={!newSubtask.trim()}
                    aria-label="Añadir subtarea"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            <aside className="cm__side" aria-label="Propiedades">
              <div className="prop">
                <label className="cm__label" htmlFor="cm-col">
                  Columna
                </label>
                <select
                  id="cm-col"
                  className="cm__select"
                  value={columnId}
                  onChange={(e) => setColumnId(e.target.value)}
                >
                  {columns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset className="prop">
                <legend className="cm__label">Etiqueta</legend>
                <div className="opts">
                  {Object.entries(TAG_COLORS).map(([key, info]) => (
                    <label className="opt" key={key}>
                      <input
                        type="radio"
                        name="card-tag"
                        className="sr-only"
                        checked={tag === key}
                        onChange={() => setTag(key)}
                      />
                      <span className={`opt__face badge--${info.tone}`}>
                        <i aria-hidden="true" />
                        {info.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="prop">
                <legend className="cm__label">Prioridad</legend>
                <div className="opts">
                  {Object.entries(PRIORITIES).map(([key, info]) => (
                    <label className="opt" key={key}>
                      <input
                        type="radio"
                        name="card-priority"
                        className="sr-only"
                        checked={priority === key}
                        onChange={() => setPriority(key)}
                      />
                      <span className="opt__face" data-prio={info.tone}>
                        <i aria-hidden="true" />
                        {info.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="prop">
                <label className="cm__label" htmlFor="cm-due">
                  Fecha límite
                </label>
                <input
                  id="cm-due"
                  className="cm__select"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                {dueDate && (
                  <button type="button" className="cm__link" onClick={() => setDueDate('')}>
                    Quitar fecha
                  </button>
                )}
              </div>
            </aside>
          </div>

          <footer className="cm__foot">
            {initialCard && onDelete ? (
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  onDelete(initialCard.id)
                  onClose()
                }}
              >
                Eliminar
              </button>
            ) : (
              <span />
            )}

            <div className="cm__actions">
              <span className="cm__hint" aria-hidden="true">
                <kbd className="kbd">Ctrl</kbd>
                <kbd className="kbd">Enter</kbd>
                guardar
              </span>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn--primary" disabled={!title.trim()}>
                {initialCard ? 'Guardar cambios' : 'Crear tarjeta'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default function CardModal({
  isOpen,
  initialCard,
  initialColumnId = 'todo',
  columns,
  onClose,
  onSave,
  onDelete,
}) {
  if (!isOpen) return null

  return (
    <CardDialog
      key={initialCard?.id ?? 'new'}
      initialCard={initialCard}
      initialColumnId={initialColumnId}
      columns={columns}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  )
}