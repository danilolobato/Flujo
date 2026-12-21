import './FilterBar.css'

export default function FilterBar({
  tags,
  selectedTag,
  onSelectTag,
  counts,
  shown,
  total,
  hasActiveFilter,
  onClear,
  compact,
  onCompact,
}) {
  return (
    <div className="fbar">
      <div className="fbar__tags" role="group" aria-label="Filtrar por etiqueta">
        <button type="button" className="fchip" aria-pressed={selectedTag === 'all'} onClick={() => onSelectTag('all')}>
          Todas <span className="fchip__n">{counts.all ?? 0}</span>
        </button>
        {Object.entries(tags).map(([key, info]) => (
          <button key={key} type="button" className="fchip" aria-pressed={selectedTag === key} onClick={() => onSelectTag(key)}>
            <span className={`fdot badge--${info.tone}`} aria-hidden="true" />
            {info.label}{' '}
            <span className="fchip__n">{counts[key] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="fbar__right">
        <p className="fbar__count" aria-live="polite">
          {hasActiveFilter
            ? `${shown} de ${total} tarjetas`
            : `${total} ${total === 1 ? 'tarjeta' : 'tarjetas'}`}
        </p>

        {hasActiveFilter && (
          <button type="button" className="fbar__clear" onClick={onClear}>
            Limpiar filtros
          </button>
        )}

        <div className="density" role="group" aria-label="Densidad de las tarjetas">
          <button type="button" aria-pressed={!compact} onClick={() => onCompact(false)}>
            Cómoda
          </button>
          <button type="button" aria-pressed={compact} onClick={() => onCompact(true)}>
            Compacta
          </button>
        </div>
      </div>
    </div>
  )
}