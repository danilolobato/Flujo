import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import BoardMenu from './components/BoardMenu'
import MoreMenu from './components/MoreMenu'
import FilterBar from './components/FilterBar'
import ColumnMenu from './components/ColumnMenu'
import AddColumn from './components/AddColumn'
import CardModal from './components/CardModal'
import ShortcutsModal from './components/ShortcutsModal'
import { ArrowLeft, ArrowRight, Calendar, Plus } from './components/icons'
import useStored from './hooks/useStored'
import useBoardHistory from './hooks/useBoardHistory'
import { PRIORITIES, TAG_COLORS } from './data/initialBoard'
import './app.css'

const systemTheme = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const COLUMN_TONES = [
  { value: 'todo', label: 'Gris' },
  { value: 'doing', label: 'Naranja' },
  { value: 'review', label: 'Azul' },
  { value: 'done', label: 'Verde' },
]

const formatShortDate = (isoString) => {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

const formatDueDate = (dateStr) => {
  if (!dateStr) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return null

  const target = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24))

  const label = new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
  }).format(target)

  return {
    label,
    isOverdue: diffDays < 0,
    isToday: diffDays === 0,
  }
}

export default function App() {
  const [theme, setTheme] = useStored('flujo:theme', systemTheme())
  const [compactMode, setCompactMode] = useStored('flujo:compact', false)
  const [query, setQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('all')
  const [editingColId, setEditingColId] = useState(null)
  const [editingColTitle, setEditingColTitle] = useState('')
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const fileInputRef = useRef(null)

  const {
    board,
    boards,
    activeBoardId,
    dispatch,
    canUndo,
    canRedo,
    undo,
    redo,
    resetBoard,
    addColumn,
    updateColumn,
    moveColumn,
    deleteColumn,
    importBoard,
    selectBoard,
    createBoard,
    deleteBoard,
  } = useBoardHistory()

  const [modalState, setModalState] = useState({
    open: false,
    card: null,
    columnId: 'todo',
  })

  const [dragState, setDragState] = useState({
    cardId: null,
    fromColId: null,
    overColId: null,
    overIndex: null,
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!statusMsg) return
    const timer = setTimeout(() => setStatusMsg(''), 3000)
    return () => clearTimeout(timer)
  }, [statusMsg])

  const defaultColId = board.columns[0]?.id || 'todo'

  const openNewModal = (columnId = defaultColId) => {
    setModalState({ open: true, card: null, columnId })
  }

  const openEditModal = (card, columnId) => {
    setModalState({ open: true, card, columnId })
  }

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, open: false }))
  }

  // Atajos globales: Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y, N (nueva tarjeta) y ? (atajos)
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target
      const typing =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable

      const mod = e.ctrlKey || e.metaKey

      if (!typing && mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (canUndo) {
          e.preventDefault()
          undo()
        }
        return
      }
      if (
        !typing &&
        ((mod && e.key.toLowerCase() === 'z' && e.shiftKey) ||
          (mod && e.key.toLowerCase() === 'y'))
      ) {
        if (canRedo) {
          e.preventDefault()
          redo()
        }
        return
      }

      if (!modalState.open && !typing && !mod && !e.altKey && e.key === '?') {
        e.preventDefault()
        setShortcutsOpen((prev) => !prev)
        return
      }

      if (
        !modalState.open &&
        !shortcutsOpen &&
        !typing &&
        !mod &&
        !e.altKey &&
        e.key.toLowerCase() === 'n'
      ) {
        e.preventDefault()
        openNewModal(defaultColId)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [canUndo, canRedo, undo, redo, modalState.open, shortcutsOpen, defaultColId])

  const findCardColumnId = (cardId) =>
    board.columns.find((col) => col.cardIds.includes(cardId))?.id

  const handleSaveCard = ({
    id,
    title,
    description,
    tag,
    priority,
    dueDate,
    subtasks,
    columnId,
    createdAt,
  }) => {
    const isExisting = Boolean(board.cards[id])

    if (!isExisting) {
      dispatch({
        type: 'ADD_CARD',
        payload: {
          columnId,
          card: {
            id,
            title,
            description,
            tag,
            priority,
            dueDate,
            subtasks,
            createdAt,
          },
        },
      })
      return
    }

    dispatch({
      type: 'UPDATE_CARD',
      payload: {
        id,
        updates: {
          title,
          description,
          tag,
          priority,
          dueDate,
          subtasks,
        },
      },
    })

    const currentColId = findCardColumnId(id)
    if (currentColId && currentColId !== columnId) {
      const targetCol = board.columns.find((c) => c.id === columnId)
      dispatch({
        type: 'MOVE_CARD',
        payload: {
          cardId: id,
          fromColId: currentColId,
          toColId: columnId,
          toIndex: targetCol ? targetCol.cardIds.length : 0,
        },
      })
    }
  }

  const handleDeleteCard = (id) => {
    dispatch({
      type: 'DELETE_CARD',
      payload: { id },
    })
  }

  const handleStepColumn = (e, cardId, fromColId, direction) => {
    e.stopPropagation()
    const colIndex = board.columns.findIndex((c) => c.id === fromColId)
    const nextColIndex = colIndex + direction
    if (nextColIndex < 0 || nextColIndex >= board.columns.length) return

    const targetCol = board.columns[nextColIndex]
    dispatch({
      type: 'MOVE_CARD',
      payload: {
        cardId,
        fromColId,
        toColId: targetCol.id,
        toIndex: targetCol.cardIds.length,
      },
    })
  }

  const handleCreateBoard = (name) => {
    createBoard(name)
    setStatusMsg('Tablero creado')
  }

  const handleDeleteCurrentBoard = () => {
    if (boards.length <= 1) return
    deleteBoard(activeBoardId)
    setStatusMsg('Tablero eliminado')
  }

  const handleAddColumn = (title, tone) => {
    addColumn(title, tone)
    setStatusMsg('Columna agregada')
  }

  const startEditingColumn = (col) => {
    setEditingColId(col.id)
    setEditingColTitle(col.title)
  }

  const commitColumnTitle = (colId) => {
    if (editingColTitle.trim()) {
      updateColumn(colId, { title: editingColTitle.trim() })
    }
    setEditingColId(null)
    setEditingColTitle('')
  }

  const handleDeleteColumn = (col) => {
    if (board.columns.length <= 1) return
    deleteColumn(col.id)
    setStatusMsg(
      col.cardIds.length > 0
        ? `Columna "${col.title}" eliminada (tarjetas reubicadas)`
        : `Columna "${col.title}" eliminada`
    )
  }

  const handleExportJson = () => {
    const payload = {
      app: 'flujo-kanban',
      boardName: board.name,
      exportedAt: new Date().toISOString(),
      board: {
        columns: board.columns,
        cards: board.cards,
      },
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `flujo-${board.name.toLowerCase().replace(/\s+/g, '-') || 'tablero'}.json`
    link.click()
    URL.revokeObjectURL(url)
    setStatusMsg('JSON exportado')
  }

  const handleImportJsonFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        const candidate = parsed?.board && parsed?.columns ? parsed.board : parsed
        if (
          !candidate ||
          !Array.isArray(candidate.columns) ||
          typeof candidate.cards !== 'object' ||
          candidate.cards === null
        ) {
          setStatusMsg('Archivo JSON inválido')
          return
        }
        importBoard(candidate)
        setStatusMsg('Tablero importado')
      } catch {
        setStatusMsg('No se pudo leer el JSON')
      }
    }
    reader.readAsText(file)
  }

  // Handlers de Drag & Drop
  const handleDragStart = (e, cardId, fromColId) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', cardId)
    setDragState({
      cardId,
      fromColId,
      overColId: fromColId,
      overIndex: null,
    })
  }

  const handleCardDragOver = (e, colId, cardIndex) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'

    const rect = e.currentTarget.getBoundingClientRect()
    const afterHalf = e.clientY > rect.top + rect.height / 2
    const targetIndex = afterHalf ? cardIndex + 1 : cardIndex

    if (dragState.overColId !== colId || dragState.overIndex !== targetIndex) {
      setDragState((prev) => ({
        ...prev,
        overColId: colId,
        overIndex: targetIndex,
      }))
    }
  }

  const handleColumnDragOver = (e, colId, cardsLength) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragState.overColId !== colId || dragState.overIndex !== cardsLength) {
      setDragState((prev) => ({
        ...prev,
        overColId: colId,
        overIndex: cardsLength,
      }))
    }
  }

  const handleDrop = (e, toColId, fallbackIndex) => {
    e.preventDefault()
    e.stopPropagation()

    const cardId = dragState.cardId || e.dataTransfer.getData('text/plain')
    const fromColId = dragState.fromColId || findCardColumnId(cardId)
    const rawIndex = dragState.overIndex ?? fallbackIndex

    if (!cardId || !fromColId) {
      setDragState({ cardId: null, fromColId: null, overColId: null, overIndex: null })
      return
    }

    const fromCol = board.columns.find((c) => c.id === fromColId)
    const oldIndex = fromCol ? fromCol.cardIds.indexOf(cardId) : -1

    let toIndex = rawIndex
    if (fromColId === toColId && oldIndex !== -1 && oldIndex < toIndex) {
      toIndex = Math.max(0, toIndex - 1)
    }

    if (fromColId !== toColId || oldIndex !== toIndex) {
      dispatch({
        type: 'MOVE_CARD',
        payload: {
          cardId,
          fromColId,
          toColId,
          toIndex,
        },
      })
    }

    setDragState({ cardId: null, fromColId: null, overColId: null, overIndex: null })
  }

  const handleDragEnd = () => {
    setDragState({ cardId: null, fromColId: null, overColId: null, overIndex: null })
  }

  const normalizedQuery = query.trim().toLowerCase()
  const hasActiveFilter = Boolean(normalizedQuery) || selectedTag !== 'all'

  const filteredColumns = useMemo(() => {
    return board.columns.map((col) => {
      const cards = col.cardIds
        .map((id) => board.cards[id])
        .filter(Boolean)
        .filter((card) => {
          const matchesTag = selectedTag === 'all' || card.tag === selectedTag
          if (!matchesTag) return false
          if (!normalizedQuery) return true
          return (
            card.title.toLowerCase().includes(normalizedQuery) ||
            card.description.toLowerCase().includes(normalizedQuery)
          )
        })

      return { ...col, cards }
    })
  }, [board, normalizedQuery, selectedTag])

  const totalFilteredCards = useMemo(
    () => filteredColumns.reduce((acc, col) => acc + col.cards.length, 0),
    [filteredColumns]
  )

  // Cuántas tarjetas hay por etiqueta (sin filtrar), para los contadores de la barra
  const tagCounts = useMemo(() => {
    const counts = { all: 0 }
    board.columns.forEach((col) =>
      col.cardIds.forEach((id) => {
        const card = board.cards[id]
        if (!card) return
        counts.all += 1
        counts[card.tag] = (counts[card.tag] ?? 0) + 1
      })
    )
    return counts
  }, [board])

  return (
    <div className="app">
      <Header
        query={query}
        onQuery={setQuery}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onNewCard={() => openNewModal(defaultColId)}
        boardMenu={
          <BoardMenu
            boards={boards}
            activeId={activeBoardId}
            onSelect={selectBoard}
            onCreate={handleCreateBoard}
            onDelete={handleDeleteCurrentBoard}
          />
        }
        moreMenu={
          <MoreMenu
            theme={theme}
            onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            onShortcuts={() => setShortcutsOpen(true)}
            onExport={handleExportJson}
            onImport={() => fileInputRef.current?.click()}
            onReset={resetBoard}
          />
        }
      />

      <FilterBar
        tags={TAG_COLORS}
        selectedTag={selectedTag}
        onSelectTag={setSelectedTag}
        counts={tagCounts}
        shown={totalFilteredCards}
        total={tagCounts.all}
        hasActiveFilter={hasActiveFilter}
        onClear={() => {
          setQuery('')
          setSelectedTag('all')
        }}
        compact={compactMode}
        onCompact={setCompactMode}
      />

      <main className="stage">
        <h1 className="sr-only">{board.name} · Flujo</h1>
        <div className={`board ${compactMode ? 'board--compact' : ''}`}>
          {filteredColumns.map((col, colIdx) => {
            const isOverCol = dragState.overColId === col.id && Boolean(dragState.cardId)
            const dropPos = isOverCol ? (dragState.overIndex ?? col.cards.length) : null
            const isEditingThisCol = editingColId === col.id

            return (
              <section
                className={`col col--${col.tone} ${isOverCol ? 'col--drop-target' : ''}`}
                style={{ '--i': colIdx }}
                key={col.id}
                aria-label={col.title}
                onDragOver={(e) => handleColumnDragOver(e, col.id, col.cards.length)}
                onDrop={(e) => handleDrop(e, col.id, col.cards.length)}
              >
                <header className="col__head">
                  <div className="col__title">
                    {isEditingThisCol ? (
                      <input
                        type="text"
                        className="col__rename-input"
                        autoFocus
                        aria-label="Nombre de la columna"
                        value={editingColTitle}
                        onChange={(e) => setEditingColTitle(e.target.value)}
                        onBlur={() => commitColumnTitle(col.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            commitColumnTitle(col.id)
                          }
                          if (e.key === 'Escape') {
                            setEditingColId(null)
                            setEditingColTitle('')
                          }
                        }}
                      />
                    ) : (
                      <h2
                        onDoubleClick={() => startEditingColumn(col)}
                        title="Doble clic para renombrar"
                      >
                        {col.title}
                      </h2>
                    )}
                    <span className="col__count">{col.cards.length}</span>
                  </div>

                  <ColumnMenu
                    title={col.title}
                    tone={col.tone}
                    tones={COLUMN_TONES}
                    index={colIdx}
                    total={board.columns.length}
                    onRename={() => startEditingColumn(col)}
                    onTone={(tone) => updateColumn(col.id, { tone })}
                    onMove={(dir) => moveColumn(col.id, dir)}
                    onDelete={() => handleDeleteColumn(col)}
                  />
                </header>

                <div className="col__cards">
                  {col.cards.map((card, idx) => {
                    const tagInfo = TAG_COLORS[card.tag]
                    const priorityInfo = PRIORITIES[card.priority]
                    const dueInfo = formatDueDate(card.dueDate)
                    const subtasksList = Array.isArray(card.subtasks) ? card.subtasks : []
                    const doneSubtasks = subtasksList.filter((s) => s.done).length
                    const progress = subtasksList.length
                      ? Math.round((doneSubtasks / subtasksList.length) * 100)
                      : 0
                    const isDragging = dragState.cardId === card.id
                    const showDropBefore = isOverCol && dropPos === idx && !isDragging
                    const shortDate = formatShortDate(card.createdAt)
                    const hasMeta = tagInfo || dueInfo || subtasksList.length > 0 || shortDate

                    return (
                      <div key={card.id} className="card-slot">
                        {showDropBefore && <div className="drop-indicator" />}
                        <article
                          className={`card ${isDragging ? 'card--dragging' : ''}`}
                          data-prio={priorityInfo?.tone}
                          tabIndex={0}
                          draggable
                          onDragStart={(e) => handleDragStart(e, card.id, col.id)}
                          onDragOver={(e) => handleCardDragOver(e, col.id, idx)}
                          onDrop={(e) => handleDrop(e, col.id, idx)}
                          onDragEnd={handleDragEnd}
                          onClick={() => openEditModal(card, col.id)}
                          onKeyDown={(e) => {
                            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault()
                              openEditModal(card, col.id)
                            }
                          }}
                        >
                          <div className="card__move">
                            <button
                              type="button"
                              className="mini-btn"
                              disabled={colIdx === 0}
                              onClick={(e) => handleStepColumn(e, card.id, col.id, -1)}
                              title="Mover a columna anterior"
                              aria-label="Mover a columna anterior"
                            >
                              <ArrowLeft size={14} />
                            </button>
                            <button
                              type="button"
                              className="mini-btn"
                              disabled={colIdx === board.columns.length - 1}
                              onClick={(e) => handleStepColumn(e, card.id, col.id, 1)}
                              title="Mover a columna siguiente"
                              aria-label="Mover a columna siguiente"
                            >
                              <ArrowRight size={14} />
                            </button>
                          </div>

                          <h3 className="card__title">
                            {priorityInfo && (
                              <span className="sr-only">Prioridad {priorityInfo.label}. </span>
                            )}
                            {card.title}
                          </h3>
                          {card.description && <p className="card__desc">{card.description}</p>}

                          {hasMeta && (
                            <div className="card__meta">
                              {tagInfo && (
                                <span className={`badge badge--${tagInfo.tone}`}>
                                  <i aria-hidden="true" />
                                  {tagInfo.label}
                                </span>
                              )}

                              {dueInfo && (
                                <span
                                  className={`due ${
                                    dueInfo.isOverdue ? 'is-overdue' : dueInfo.isToday ? 'is-today' : ''
                                  }`}
                                >
                                  <Calendar size={13} />
                                  {dueInfo.isOverdue
                                    ? `Vencida · ${dueInfo.label}`
                                    : dueInfo.isToday
                                      ? 'Vence hoy'
                                      : dueInfo.label}
                                </span>
                              )}

                              {subtasksList.length > 0 && (
                                <span
                                  className="check"
                                  title={`${doneSubtasks} de ${subtasksList.length} subtareas`}
                                >
                                  <span className="check__bar" aria-hidden="true">
                                    <i style={{ width: `${progress}%` }} />
                                  </span>
                                  {doneSubtasks}/{subtasksList.length}
                                </span>
                              )}

                              {shortDate && (
                                <time className="card__created" dateTime={card.createdAt}>
                                  {shortDate}
                                </time>
                              )}
                            </div>
                          )}
                        </article>
                      </div>
                    )
                  })}

                  {isOverCol && dropPos >= col.cards.length && <div className="drop-indicator" />}
                </div>

                <button type="button" className="col__add" onClick={() => openNewModal(col.id)}>
                  <Plus size={16} /> Añadir tarjeta
                </button>
              </section>
            )
          })}

          <AddColumn tones={COLUMN_TONES} onAdd={handleAddColumn} />
        </div>
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleImportJsonFile}
      />

      <CardModal
        isOpen={modalState.open}
        initialCard={modalState.card}
        initialColumnId={modalState.columnId}
        columns={board.columns}
        onClose={closeModal}
        onSave={handleSaveCard}
        onDelete={handleDeleteCard}
      />

      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <div className="toast-wrap" role="status" aria-live="polite">
        {statusMsg && <div className="toast">{statusMsg}</div>}
      </div>
    </div>
  )
}