import Menu from './Menu'
import { Dots } from './icons'

export default function ColumnMenu({ title, tone, tones, index, total, onRename, onTone, onMove, onDelete }) {
  return (
    <Menu label={`Opciones de ${title}`} align="right" triggerClass="iconbtn iconbtn--sm col__menu" trigger={<Dots size={16} />}>
      {(close) => (
        <>
          <button
            type="button"
            role="menuitem"
            className="menu__item"
            onClick={() => {
              onRename()
              close()
            }}
          >
            Renombrar
          </button>

          <p className="menu__label">Color</p>
          <div className="menu__swatches">
            {tones.map((t) => (
              <button
                key={t.value}
                type="button"
                role="menuitemradio"
                aria-checked={tone === t.value}
                aria-label={t.label}
                title={t.label}
                className={`swatch swatch--${t.value}`}
                onClick={() => {
                  onTone(t.value)
                  close()
                }}
              />
            ))}
          </div>

          <div className="menu__sep" />
          <button
            type="button"
            role="menuitem"
            className="menu__item"
            disabled={index === 0}
            onClick={() => {
              onMove(-1)
              close()
            }}
          >
            Mover a la izquierda
          </button>
          <button
            type="button"
            role="menuitem"
            className="menu__item"
            disabled={index === total - 1}
            onClick={() => {
              onMove(1)
              close()
            }}
          >
            Mover a la derecha
          </button>

          <div className="menu__sep" />
          <button
            type="button"
            role="menuitem"
            className="menu__item menu__item--danger"
            disabled={total <= 1}
            onClick={() => {
              onDelete()
              close()
            }}
          >
            Eliminar columna
          </button>
        </>
      )}
    </Menu>
  )
}