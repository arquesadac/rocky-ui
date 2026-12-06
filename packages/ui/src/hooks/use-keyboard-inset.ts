import { useEffect, useState, type FocusEvent } from 'react'

/**
 * Teclado virtual del teléfono. En iOS (y en Android sin interactive-widget=resizes-content) el teclado
 * no achica la ventana: lo fijo abajo y los cálculos de colisión quedan detrás de él.
 *
 * Dos fuentes, en este orden:
 *  1. Medida real con visualViewport (página principal, PWA instalada).
 *  2. Estimación cuando la página vive dentro de un iframe (vista previa de claude.ai, incrustaciones):
 *     el navegador solo informa del teclado a la página de arriba, así que visualViewport no cambia.
 *     En pantallas táctiles, enfocar un campo de texto = teclado abierto, con un alto estimado por
 *     la forma de la pantalla.
 *
 * Publica en <html>:
 *   --keyboard-inset          alto que tapa el teclado (0px sin teclado)
 *   --visual-viewport-height  alto realmente visible
 *   --visual-viewport-top     desplazamiento de lo visible (iOS sube la página al enfocar)
 *   data-keyboard="open"      (variante keyboard: del tema)
 *   data-keyboard-source      "measured" | "estimated"
 */
const FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=file]):not([type=color]), textarea, select, [contenteditable=true], [contenteditable=""]'
/** Paneles que se ajustan al teclado: dentro de ellos el campo enfocado debe quedar a la vista. */
const PANEL = '[data-slot=dialog-content], [data-slot=alert-dialog-content], [data-slot=sheet-content], [data-slot=drawer-content]'

const isField = (el: Element | null): el is HTMLElement => !!el && (el as HTMLElement).matches?.(FIELD) && !(el as HTMLInputElement).readOnly && !(el as HTMLInputElement).disabled

/**
 * Lleva un campo a la vista dentro de su panel. Los campos altos (textarea) se alinean por arriba,
 * donde está el cursor; los demás, lo justo para que se vean enteros.
 */
function reveal(el: HTMLElement) {
  el.scrollIntoView({ block: el.offsetHeight > 96 ? 'start' : 'nearest' })
}

/** Desplaza el campo enfocado (si está en un panel) hasta que se vea completo dentro de su panel. */
function revealActiveField() {
  const el = document.activeElement
  if (!isField(el) || !el.closest(PANEL)) return
  reveal(el)
}

const listeners = new Set<(n: number) => void>()
let current = 0
let started = false
/** Teclado supuesto abierto por foco en un campo (solo cuando no hay medida real posible). */
let assumed = false

/**
 * Alto del viewport de diseño (al que se anclan los position: fixed). Ojo: en iOS Safari y en las PWA
 * window.innerHeight SÍ se achica con el teclado, así que no sirve de referencia; clientHeight no cambia.
 */
const layoutHeight = () => document.documentElement.clientHeight || window.innerHeight

function inFrame() {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}

/** Pantalla táctil sin ratón: donde aparece un teclado virtual. */
const touchOnly = () => window.matchMedia?.('(pointer: coarse) and (hover: none)').matches ?? false

/** ¿La medida real es fiable? No dentro de un iframe ni sin visualViewport. */
const canMeasure = () => !!window.visualViewport && !inFrame()

function measure(): number {
  const vv = window.visualViewport
  if (!vv || vv.scale > 1.01) return 0 // con zoom de pellizco no es teclado
  const n = Math.round(layoutHeight() - vv.height - vv.offsetTop)
  return n > 40 ? n : 0 // ignora el vaivén de la barra de direcciones
}

/**
 * Alto estimado del teclado (iOS y Android, con barra de sugerencias): ~45 % del lado largo de la pantalla
 * en vertical y ~60 % del lado corto en horizontal. Nunca más del 60 % del alto disponible, para dejar sitio.
 */
function estimate(): number {
  const long = Math.max(screen.width, screen.height)
  const short = Math.min(screen.width, screen.height)
  const landscape = window.matchMedia?.('(orientation: landscape)').matches ?? window.innerWidth > window.innerHeight
  const kb = landscape ? short * 0.6 : long * 0.45
  return Math.round(Math.min(kb, layoutHeight() * 0.6))
}

function update() {
  const root = document.documentElement
  const vv = window.visualViewport
  const measured = canMeasure() ? measure() : 0
  const n = measured > 0 ? measured : assumed ? estimate() : 0
  root.style.setProperty('--keyboard-inset', `${n}px`)
  if (n > 0) {
    root.dataset.keyboard = 'open'
    root.dataset.keyboardSource = measured > 0 ? 'measured' : 'estimated'
  } else {
    delete root.dataset.keyboard
    delete root.dataset.keyboardSource
  }
  if (measured > 0 && vv) {
    root.style.setProperty('--visual-viewport-height', `${Math.round(vv.height)}px`)
    // Desde dónde empieza lo visible dentro del viewport de diseño (iOS lo desplaza al enfocar un campo).
    root.style.setProperty('--visual-viewport-top', `${Math.max(0, Math.round(vv.offsetTop))}px`)
  } else {
    root.style.setProperty('--visual-viewport-height', n > 0 ? `${layoutHeight() - n}px` : '100dvh')
    root.style.setProperty('--visual-viewport-top', '0px')
  }
  if (n !== current) {
    current = n
    listeners.forEach((l) => l(n))
    // El teclado suele terminar de abrirse después del foco: al cambiar su alto, el panel ya se achicó
    // (dos cuadros: estilos aplicados y diseño recalculado) y se vuelve a mostrar el campo.
    if (n > 0) requestAnimationFrame(() => requestAnimationFrame(revealActiveField))
  }
}

/** Decide si suponer el teclado abierto según el campo que tiene el foco. */
function syncAssumed() {
  const next = !canMeasure() && touchOnly() && isField(document.activeElement)
  if (next !== assumed) {
    assumed = next
    update()
  }
}

/** Arranca el seguimiento del teclado (una sola vez). Lo llaman los componentes que lo necesitan. */
export function startKeyboardTracking() {
  if (started || typeof window === 'undefined') return
  started = true
  const vv = window.visualViewport
  if (vv) {
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
  }
  window.addEventListener('resize', update)
  window.addEventListener('orientationchange', () => window.setTimeout(update, 300))
  // Al enfocar un campo se decide al momento (el teclado aún se está abriendo).
  document.addEventListener('focusin', syncAssumed, true)
  // Al perder el foco se espera un poco: puede pasar a otro campo (el teclado sigue abierto)
  // o un diálogo puede estar moviendo el foco a su primer campo.
  document.addEventListener(
    'focusout',
    () =>
      window.setTimeout(() => {
        syncAssumed()
        update() // iOS no siempre emite resize al cerrar el teclado
      }, 120),
    true,
  )
  // Si el teclado ya estaba abierto antes de montar (campo enfocado y luego se abre un diálogo).
  syncAssumed()
  update()
}

/** Alto del teclado virtual en px (0 sin teclado). También deja listas las variables CSS. */
export function useKeyboardInset(): number {
  const [inset, setInset] = useState(current)
  useEffect(() => {
    startKeyboardTracking()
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
  if (!isField(el)) return
  // Si el teclado ya estaba abierto (cambio de campo) no habrá cambio de alto: se revela aquí.
  window.setTimeout(() => {
    if (document.activeElement === el) reveal(el)
  }, 320)
}
