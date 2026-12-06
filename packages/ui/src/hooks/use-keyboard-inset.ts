import { useEffect, useState, type FocusEvent } from 'react'

/**
 * Teclado virtual del teléfono. En iOS (y en Android sin interactive-widget=resizes-content) el teclado
 * no achica la ventana: lo fijo abajo y los cálculos de colisión quedan detrás de él.
 * Un solo oyente de visualViewport publica:
 *   --keyboard-inset          alto que tapa el teclado (0px sin teclado)
 *   --visual-viewport-height  alto realmente visible
 *   --visual-viewport-top     desplazamiento de lo visible (iOS sube la página al enfocar)
 * y avisa a los componentes que lo usan (paneles flotantes que deben abrirse hacia arriba).
 */
const FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select, [contenteditable=true]'
/** Paneles que se ajustan al teclado: dentro de ellos el campo enfocado debe quedar a la vista. */
const PANEL = '[data-slot=dialog-content], [data-slot=alert-dialog-content], [data-slot=sheet-content], [data-slot=drawer-content]'

/** Desplaza el campo enfocado (si está en un panel) hasta que se vea completo dentro de su panel. */
function revealActiveField() {
  const el = document.activeElement as HTMLElement | null
  if (!el?.matches?.(FIELD) || !el.closest(PANEL)) return
  el.scrollIntoView({ block: 'nearest' })
}

const listeners = new Set<(n: number) => void>()
let current = 0
let started = false

/**
 * Alto del viewport de diseño (al que se anclan los position: fixed). Ojo: en iOS Safari y en las PWA
 * window.innerHeight SÍ se achica con el teclado, así que no sirve de referencia; clientHeight no cambia.
 */
const layoutHeight = () => document.documentElement.clientHeight || window.innerHeight

function measure(): number {
  const vv = window.visualViewport
  if (!vv || vv.scale > 1.01) return 0 // con zoom de pellizco no es teclado
  const n = Math.round(layoutHeight() - vv.height - vv.offsetTop)
  return n > 40 ? n : 0 // ignora el vaivén de la barra de direcciones
}

function start() {
  if (started || typeof window === 'undefined' || !window.visualViewport) return
  started = true
  const vv = window.visualViewport
  const root = document.documentElement
  const update = () => {
    const n = measure()
    root.style.setProperty('--keyboard-inset', `${n}px`)
    // Para estilos que cambian con el teclado abierto (variante keyboard: del tema).
    if (n > 0) root.dataset.keyboard = 'open'
    else delete root.dataset.keyboard
    root.style.setProperty('--visual-viewport-height', `${Math.round(vv.height)}px`)
    // Desde dónde empieza lo visible dentro del viewport de diseño (iOS lo desplaza al enfocar un campo).
    root.style.setProperty('--visual-viewport-top', `${Math.max(0, Math.round(vv.offsetTop))}px`)
    if (n !== current) {
      current = n
      listeners.forEach((l) => l(n))
      // El teclado suele terminar de abrirse después del foco: al cambiar su alto, el panel ya se achicó
      // (dos cuadros: estilos aplicados y diseño recalculado) y se vuelve a mostrar el campo.
      if (n > 0) requestAnimationFrame(() => requestAnimationFrame(revealActiveField))
    }
  }
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
  // iOS no siempre emite resize al cerrar el teclado: se vuelve a medir al perder el foco.
  window.addEventListener('focusout', () => window.setTimeout(update, 350))
  update()
}

/** Alto del teclado virtual en px (0 sin teclado). También deja listas las variables CSS. */
export function useKeyboardInset(): number {
  const [inset, setInset] = useState(current)
  useEffect(() => {
    start()
    listeners.add(setInset)
    setInset(current)
    return () => {
      listeners.delete(setInset)
    }
  }, [])
  return inset
}

/** Margen de colisión para Radix que reserva el espacio del teclado abajo. */
export function useCollisionPadding(padding: number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>> = 8) {
  const kb = useKeyboardInset()
  const p = typeof padding === 'number' ? { top: padding, right: padding, bottom: padding, left: padding } : { top: 8, right: 8, bottom: 8, left: 8, ...padding }
  return { ...p, bottom: (p.bottom ?? 8) + kb }
}

/**
 * onFocusCapture para hojas y diálogos: cuando un campo recibe el foco, espera a que el teclado
 * termine de abrirse y lo desplaza dentro del panel para que quede a la vista.
 */
export function revealFocusedField(e: FocusEvent<HTMLElement>) {
  const el = e.target as HTMLElement
  if (!el.matches?.(FIELD)) return
  // Si el teclado ya estaba abierto (cambio de campo) no habrá cambio de alto: se revela aquí.
  window.setTimeout(() => {
    if (document.activeElement === el) el.scrollIntoView({ block: 'nearest' })
  }, 320)
}
