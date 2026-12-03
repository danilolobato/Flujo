import { useEffect, useReducer } from 'react'
import useStored from './useStored'
import { INITIAL_BOARD } from '../data/initialBoard'

const MAX_HISTORY = 30

const createDefaultWorkspace = () => {
  const defaultId = 'board-default'
  return {
    activeBoardId: defaultId,
    boards: {
      [defaultId]: {
        id: defaultId,
        name: 'Mi tablero',
        ...INITIAL_BOARD,
      },
    },
  }
}

const emptyHistory = () => ({ past: [], future: [] })

function boardReducer(present, action) {
  switch (action.type) {
    case 'ADD_CARD': {
      const { columnId, card } = action.payload
      return {
        ...present,
        cards: {
          ...present.cards,
          [card.id]: card,
        },
        columns: present.columns.map((col) =>
          col.id === columnId
            ? { ...col, cardIds: [card.id, ...col.cardIds] }
            : col
        ),
      }
    }

    case 'UPDATE_CARD': {
      const { id, updates } = action.payload
      if (!present.cards[id]) return present
      return {
        ...present,
        cards: {
          ...present.cards,
          [id]: { ...present.cards[id], ...updates },
        },
      }
    }

    case 'DELETE_CARD': {
      const { id } = action.payload
      const { [id]: _, ...remainingCards } = present.cards
      return {
        ...present,
        cards: remainingCards,
        columns: present.columns.map((col) => ({
          ...col,
          cardIds: col.cardIds.filter((cardId) => cardId !== id),
        })),
      }
    }

    case 'MOVE_CARD': {
      const { cardId, fromColId, toColId, toIndex } = action.payload
      const nextColumns = present.columns.map((col) => {
        if (col.id === fromColId && col.id === toColId) {
          const filtered = col.cardIds.filter((id) => id !== cardId)
          filtered.splice(toIndex, 0, cardId)
          return { ...col, cardIds: filtered }
        }
        if (col.id === fromColId) {
          return { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) }
        }
        if (col.id === toColId) {
          const nextIds = [...col.cardIds]
          nextIds.splice(toIndex, 0, cardId)
          return { ...col, cardIds: nextIds }
        }
        return col
      })

      return { ...present, columns: nextColumns }
    }

    case 'ADD_COLUMN': {
      const { title, tone = 'todo' } = action.payload
      const cleanTitle = title.trim()
      if (!cleanTitle) return present

      const id = `col-${Date.now()}`
      return {
        ...present,
        columns: [
          ...present.columns,
          { id, title: cleanTitle, tone, cardIds: [] },
        ],
      }
    }

    case 'UPDATE_COLUMN': {
      const { columnId, updates } = action.payload
      const cleanTitle =
        typeof updates.title === 'string' ? updates.title.trim() : undefined

      return {
        ...present,
        columns: present.columns.map((col) => {
          if (col.id !== columnId) return col
          return {
            ...col,
            ...updates,
            title: cleanTitle ? cleanTitle : col.title,
          }
        }),
      }
    }

    case 'MOVE_COLUMN': {
      const { columnId, direction } = action.payload
      const idx = present.columns.findIndex((col) => col.id === columnId)
      const targetIdx = idx + direction
      if (idx === -1 || targetIdx < 0 || targetIdx >= present.columns.length) {
        return present
      }

      const nextColumns = [...present.columns]
      const [moved] = nextColumns.splice(idx, 1)
      nextColumns.splice(targetIdx, 0, moved)

      return {
        ...present,
        columns: nextColumns,
      }
    }

    case 'DELETE_COLUMN': {
      const { columnId } = action.payload
      if (present.columns.length <= 1) return present

      const targetCol = present.columns.find((col) => col.id === columnId)
      if (!targetCol) return present

      const remaining = present.columns.filter((col) => col.id !== columnId)
      const rescuedIds = targetCol.cardIds.filter((id) => Boolean(present.cards[id]))

      const nextColumns = remaining.map((col, index) =>
        index === 0
          ? { ...col, cardIds: [...col.cardIds, ...rescuedIds] }
          : col
      )

      return {
        ...present,
        columns: nextColumns,
      }
    }

    case 'IMPORT_BOARD': {
      const nextBoard = action.payload
      if (
        !nextBoard ||
        !Array.isArray(nextBoard.columns) ||
        typeof nextBoard.cards !== 'object' ||
        nextBoard.cards === null
      ) {
        return present
      }
      return {
        ...present,
        columns: nextBoard.columns,
        cards: nextBoard.cards,
      }
    }

    case 'RESET_BOARD':
      return {
        ...present,
        columns: INITIAL_BOARD.columns,
        cards: INITIAL_BOARD.cards,
      }

    default:
      return present
  }
}

function workspaceReducer(state, action) {
  const activeId = state.activeBoardId
  const currentBoard = state.boards[activeId]
  const currentHist = state.histories[activeId] || emptyHistory()

  if (action.type === 'SELECT_BOARD') {
    const nextId = action.payload.boardId
    if (!state.boards[nextId] || nextId === activeId) return state
    return {
      ...state,
      activeBoardId: nextId,
    }
  }

  if (action.type === 'CREATE_BOARD') {
    const cleanName = (action.payload.name || '').trim()
    if (!cleanName) return state

    const newId = `board-${Date.now()}`
    const emptyColId = `col-${Date.now()}-todo`
    const newBoard = {
      id: newId,
      name: cleanName,
      columns: [
        { id: emptyColId, title: 'Por hacer', tone: 'todo', cardIds: [] },
        { id: `col-${Date.now()}-doing`, title: 'En curso', tone: 'doing', cardIds: [] },
        { id: `col-${Date.now()}-done`, title: 'Hecho', tone: 'done', cardIds: [] },
      ],
      cards: {},
    }

    return {
      ...state,
      activeBoardId: newId,
      boards: {
        ...state.boards,
        [newId]: newBoard,
      },
      histories: {
        ...state.histories,
        [newId]: emptyHistory(),
      },
    }
  }

  if (action.type === 'RENAME_BOARD') {
    const cleanName = (action.payload.name || '').trim()
    if (!cleanName || !currentBoard) return state

    return {
      ...state,
      boards: {
        ...state.boards,
        [activeId]: {
          ...currentBoard,
          name: cleanName,
        },
      },
    }
  }

  if (action.type === 'DELETE_BOARD') {
    const boardIds = Object.keys(state.boards)
    if (boardIds.length <= 1) return state

    const targetId = action.payload.boardId || activeId
    if (!state.boards[targetId]) return state

    const { [targetId]: _, ...remainingBoards } = state.boards
    const { [targetId]: __, ...remainingHistories } = state.histories
    const nextActiveId =
      activeId === targetId ? Object.keys(remainingBoards)[0] : activeId

    return {
      ...state,
      activeBoardId: nextActiveId,
      boards: remainingBoards,
      histories: remainingHistories,
    }
  }

  if (!currentBoard) return state

  if (action.type === 'UNDO') {
    if (currentHist.past.length === 0) return state
    const previous = currentHist.past[currentHist.past.length - 1]
    return {
      ...state,
      boards: {
        ...state.boards,
        [activeId]: previous,
      },
      histories: {
        ...state.histories,
        [activeId]: {
          past: currentHist.past.slice(0, -1),
          future: [currentBoard, ...currentHist.future],
        },
      },
    }
  }

  if (action.type === 'REDO') {
    if (currentHist.future.length === 0) return state
    const next = currentHist.future[0]
    return {
      ...state,
      boards: {
        ...state.boards,
        [activeId]: next,
      },
      histories: {
        ...state.histories,
        [activeId]: {
          past: [...currentHist.past, currentBoard],
          future: currentHist.future.slice(1),
        },
      },
    }
  }

  const nextBoard = boardReducer(currentBoard, action)
  if (nextBoard === currentBoard) return state

  return {
    ...state,
    boards: {
      ...state.boards,
      [activeId]: nextBoard,
    },
    histories: {
      ...state.histories,
      [activeId]: {
        past: [...currentHist.past.slice(-(MAX_HISTORY - 1)), currentBoard],
        future: [],
      },
    },
  }
}

export default function useBoardHistory() {
  const [savedWorkspace, setSavedWorkspace] = useStored(
    'flujo:workspace',
    createDefaultWorkspace()
  )

  const initialActiveId =
    savedWorkspace?.boards?.[savedWorkspace?.activeBoardId]
      ? savedWorkspace.activeBoardId
      : Object.keys(savedWorkspace?.boards || {})[0] || 'board-default'

  const initialBoards =
    savedWorkspace?.boards && Object.keys(savedWorkspace.boards).length > 0
      ? savedWorkspace.boards
      : createDefaultWorkspace().boards

  const [state, dispatch] = useReducer(workspaceReducer, {
    activeBoardId: initialActiveId,
    boards: initialBoards,
    histories: {},
  })

  useEffect(() => {
    setSavedWorkspace({
      activeBoardId: state.activeBoardId,
      boards: state.boards,
    })
  }, [state.activeBoardId, state.boards, setSavedWorkspace])

  const activeBoard = state.boards[state.activeBoardId]
  const activeHist = state.histories[state.activeBoardId] || emptyHistory()
  const boardList = Object.values(state.boards)

  return {
    board: activeBoard,
    boards: boardList,
    activeBoardId: state.activeBoardId,
    dispatch,
    canUndo: activeHist.past.length > 0,
    canRedo: activeHist.future.length > 0,
    undo: () => dispatch({ type: 'UNDO' }),
    redo: () => dispatch({ type: 'REDO' }),
    resetBoard: () => dispatch({ type: 'RESET_BOARD' }),
    addColumn: (title, tone) =>
      dispatch({ type: 'ADD_COLUMN', payload: { title, tone } }),
    updateColumn: (columnId, updates) =>
      dispatch({ type: 'UPDATE_COLUMN', payload: { columnId, updates } }),
    moveColumn: (columnId, direction) =>
      dispatch({ type: 'MOVE_COLUMN', payload: { columnId, direction } }),
    deleteColumn: (columnId) =>
      dispatch({ type: 'DELETE_COLUMN', payload: { columnId } }),
    importBoard: (nextBoard) =>
      dispatch({ type: 'IMPORT_BOARD', payload: nextBoard }),
    selectBoard: (boardId) =>
      dispatch({ type: 'SELECT_BOARD', payload: { boardId } }),
    createBoard: (name) =>
      dispatch({ type: 'CREATE_BOARD', payload: { name } }),
    renameBoard: (name) =>
      dispatch({ type: 'RENAME_BOARD', payload: { name } }),
    deleteBoard: (boardId) =>
      dispatch({ type: 'DELETE_BOARD', payload: { boardId } }),
  }
}