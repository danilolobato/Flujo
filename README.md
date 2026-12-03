# Flujo

Tablero Kanban con atajos de teclado, deshacer y rehacer, y múltiples tableros.
Proyecto de portafolio hecho con React y Vite, sin librerías de UI.

**Demo:** [PEGÁ ACÁ EL LINK DE VERCEL]

## Qué incluye

- Varios tableros, cada uno con sus columnas, tarjetas e historial propio
- Columnas editables: renombrar (doble clic), cambiar color, mover y eliminar
- Tarjetas con etiqueta, prioridad, fecha límite, descripción y checklist con progreso
- Arrastrar y soltar entre columnas y dentro de la misma columna
- Deshacer y rehacer con `useReducer` (Ctrl+Z / Ctrl+Shift+Z)
- Atajos: `/` buscar, `N` nueva tarjeta, `?` ver todos los atajos
- Búsqueda y filtros por etiqueta, con contadores
- Vista cómoda y compacta, modo claro y oscuro
- Exportar e importar el tablero en JSON
- Los datos se guardan en el navegador (`localStorage`)
- Accesible: foco atrapado en los modales, navegación con teclado y `prefers-reduced-motion`

## Limitaciones conocidas

El arrastre usa el drag and drop nativo del navegador, que no funciona con el dedo
en pantallas táctiles. Por eso cada tarjeta tiene botones ← → para moverla de columna.

## Tecnologías

React, Vite y CSS puro.

## Cómo correrlo

    npm install
    npm run dev

## Autor

Danilo Lobato · www.linkedin.com/in/danilo-lobato-03a230339