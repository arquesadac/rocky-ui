import { useEffect, useState, type FocusEvent } from 'react'

/**
 * Teclado virtual del teléfono. En iOS (y en Android sin interactive-widget=resizes-content) el teclado
 * no achica la ventana: lo fijo abajo y los cálculos de colisión quedan detrás de él.
 * Un solo oyente de visualViewport publica:
 *   --keyboard-inset          alto que tapa el teclado (0px sin teclado)
 *   --visual-viewport-height  alto realmente visible
 * y avisa a los componentes que lo usan (paneles flotantes que deben abrirse hacia arriba).
 */
const listeners = new Set<(n: number) => void>()
let current = 0
let started = false

function measure(): number {
  const vv = window.visualViewport
  if (!vv || vv.scale > 1.01) return 0 // con zoom de pellizco no es teclado
  const n = Math.round(window.innerHeight - vv.height - vv.offsetTop)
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
    root.style.setProperty('--visual-viewport-height', `${Math.round(vv.height)}px`)
    if (n !== current) {
      current = n
      listeners.forEach((l) => l(n))
    }
  }
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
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

const FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select, [contenteditable=true]'

/**
 * onFocusCapture para hojas y diálogos: cuando un campo recibe el foco, espera a que el teclado
 * termine de abrirse y lo desplaza dentro del panel para que quede a la vista.
 */
export function revealFocusedField(e: FocusEvent<HTMLElement>) {
  const el = e.target as HTMLElement
  if (!el.matches?.(FIELD)) return
  window.setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 320)
}
