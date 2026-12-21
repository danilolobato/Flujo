export const TAG_COLORS = {
  design: { label: 'Diseño', tone: 'violet' },
  dev: { label: 'Desarrollo', tone: 'blue' },
  bug: { label: 'Bug', tone: 'red' },
  docs: { label: 'Docs', tone: 'green' },
}

export const PRIORITIES = {
  low: { label: 'Baja', tone: 'low' },
  medium: { label: 'Media', tone: 'medium' },
  high: { label: 'Alta', tone: 'high' },
}

// Fechas relativas al día de hoy para que el tablero demo no quede todo vencido.
const dueDateFromToday = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const INITIAL_BOARD = {
  columns: [
    { id: 'todo', title: 'Por hacer', tone: 'todo', cardIds: ['c-1', 'c-2'] },
    { id: 'doing', title: 'En curso', tone: 'doing', cardIds: ['c-3'] },
    { id: 'review', title: 'En revisión', tone: 'review', cardIds: ['c-4'] },
    { id: 'done', title: 'Hecho', tone: 'done', cardIds: ['c-5'] },
  ],
  cards: {
    'c-1': {
      id: 'c-1',
      title: 'Diseñar sistema de etiquetas',
      description: 'Definir colores contrastados para modo claro y oscuro.',
      tag: 'design',
      priority: 'medium',
      dueDate: dueDateFromToday(3),
      subtasks: [
        { id: 's-1', text: 'Elegir paleta para modo claro', done: true },
        { id: 's-2', text: 'Ajustar contraste en modo oscuro', done: false },
      ],
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    'c-2': {
      id: 'c-2',
      title: 'Atajos de teclado globales',
      description: 'Soporte para N (nueva tarjeta), / (buscar) y Ctrl+Z.',
      tag: 'dev',
      priority: 'high',
      dueDate: dueDateFromToday(0),
      subtasks: [
        { id: 's-3', text: 'Atajo / en buscador', done: true },
        { id: 's-4', text: 'Atajos Ctrl+Z y Ctrl+Shift+Z', done: true },
        { id: 's-5', text: 'Atajo N para crear tarjeta', done: true },
      ],
      createdAt: '2026-12-01T11:30:00.000Z',
    },
    'c-3': {
      id: 'c-3',
      title: 'Implementar motor de historial con useReducer',
      description: 'Guardar estados previos y futuros para deshacer y rehacer cambios.',
      tag: 'dev',
      priority: 'high',
      dueDate: dueDateFromToday(-2),
      subtasks: [
        { id: 's-6', text: 'Manejar past, present y future', done: true },
        { id: 's-7', text: 'Limitar historial a 30 pasos', done: false },
      ],
      createdAt: '2026-12-02T09:15:00.000Z',
    },
    'c-4': {
      id: 'c-4',
      title: 'Revisar contraste en modo oscuro',
      description: 'Verificar que los bordes punteados se lean bien sobre #0f1016.',
      tag: 'bug',
      priority: 'low',
      dueDate: '',
      subtasks: [],
      createdAt: '2026-12-02T12:00:00.000Z',
    },
    'c-5': {
      id: 'c-5',
      title: 'Configurar estructura base y Header',
      description: 'Logo animado, buscador con tecla / y selector de tema.',
      tag: 'docs',
      priority: 'low',
      dueDate: dueDateFromToday(10),
      subtasks: [
        { id: 's-8', text: 'Crear componente Header', done: true },
      ],
      createdAt: '2026-12-01T08:00:00.000Z',
    },
  },
}