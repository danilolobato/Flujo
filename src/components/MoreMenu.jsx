import { useState } from 'react'
import Menu from './Menu'
import { Dots, Moon, Sun } from './icons'

function List({ theme, onToggleTheme, onShortcuts, onExport, onImport, onReset, close }) {
  const [confirming, setConfirming] = useState(false)
  const dark = theme === 'dark'
  const run = (fn) => () => {
    fn()
    close()
  }

  return (
    <>
      <button type="button" role="menuitem" className="menu__item" onClick={run(onToggleTheme)}>
        {dark ? <Sun size={16} /> : <Moon size={16} />}
        {dark ? 'Modo claro' : 'Modo oscuro'}
      </button>
      <button type="button" role="menuitem" className="menu__item" onClick={run(onShortcuts)}>
        Atajos de teclado <kbd className="kbd">?</kbd>
      </button>

      <div className="menu__sep" />
      <button type="button" role="menuitem" className="menu__item" onClick={run(onExport)}>
        Exportar tablero (JSON)
      </button>
      <button type="button" role="menuitem" className="menu__item" onClick={run(onImport)}>
        Importar tablero (JSON)
      </button>

      <div className="menu__sep" />
      {confirming ? (
        <div className="menu__confirm">
          <p>Vuelve a las tarjetas iniciales de demostración.</p>
          <div className="menu__confirm-actions">
            <button type="button" role="menuitem" className="menu__item menu__item--danger" onClick={run(onReset)}>
              Restaurar
            </button>
            <button type="button" role="menuitem" className="menu__item" onClick={() => setConfirming(false)}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button type="button" role="menuitem" className="menu__item menu__item--danger" onClick={() => setConfirming(true)}>
          Restaurar demo…
        </button>
      )}
    </>
  )
}

export default function MoreMenu(props) {
  return (
    <Menu label="Más opciones" triggerClass="iconbtn" align="right" trigger={<Dots />}>
      {(close) => <List {...props} close={close} />}
    </Menu>
  )
}