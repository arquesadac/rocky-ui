import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { cn } from '../lib/cn'

export type PopoverProps = {
  open: boolean
  anchor: HTMLElement | null
  onClose: () => void
  children: ReactNode
  className?: string
  align?: 'start' | 'end'
  matchWidth?: boolean
  label?: string
  role?: string
  id?: string
}

/**
 * Panel flotante junto a un control (listas, calendarios). Usa la capa superior del navegador
 * (atributo popover), así queda sobre los diálogos y no lo recorta el scroll. Cierra con Esc o tocando fuera.
 */
export function Popover({ open, anchor, onClose, children, className, align = 'start', matchWidth = false, label, role = 'dialog', id }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null)

  const place = useCallback(() => {
    const el = ref.current
    if (!el || !anchor) return
    const r = anchor.getBoundingClientRect()
    if (matchWidth) el.style.minWidth = `${r.width}px`
    const w = el.offsetWidth
    const h = el.offsetHeight
    const vw = window.innerWidth
    const vh = window.innerHeight
    const m = 8
    let x = align === 'end' ? r.right - w : r.left
    let y = r.bottom + 6
    if (y + h > vh - m && r.top - h - 6 > m) y = r.top - h - 6 // sin espacio abajo: hacia arriba
    x = Math.max(m, Math.min(x, vw - w - m))
    y = Math.max(m, Math.min(y, vh - h - m))
    el.style.left = `${x}px`
    el.style.top = `${y}px`
  }, [anchor, align, matchWidth])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    try {
      if (open && !el.matches(':popover-open')) el.showPopover()
      if (!open && el.matches(':popover-open')) el.hidePopover()
    } catch {
      /* navegador sin popover: queda como capa fija */
    }
    if (open) place()
  }, [open, place])

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      const t = e.target as Node
      if (ref.current?.contains(t) || anchor?.contains(t)) return
      onClose()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation() // que no cierre también el diálogo de atrás
      onClose()
      anchor?.focus()
    }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', key, true)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', key, true)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, anchor, onClose, place])

  return (
    <div
      ref={ref}
      id={id}
      popover="manual"
      role={role}
      aria-label={label}
      className={cn(
        'rk-pop fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-panel',
        !open && 'hidden',
        className,
      )}
    >
      {open && children}
    </div>
  )
}
