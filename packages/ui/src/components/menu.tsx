import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

export type MenuItem = { separator: true } | { label: string; icon?: LucideIcon; onSelect: () => void; danger?: boolean; shortcut?: string; separator?: false }

/**
 * Menú de acciones. Se abre junto a un botón (anchor) o donde hiciste clic derecho (point),
 * se mantiene dentro de la pantalla y se maneja con flechas, Inicio/Fin, Enter y Esc.
 */
export function Menu({ open, anchor, point, onClose, items, label }: { open: boolean; anchor?: HTMLElement | null; point?: { x: number; y: number }; onClose: () => void; items: MenuItem[]; label?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)

  useLayoutEffect(() => {
    if (!open) return setPos(null)
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const m = 8
    let x: number
    let y: number
    if (point) ({ x, y } = point)
    else if (anchor) {
      const r = anchor.getBoundingClientRect()
      x = r.right - w
      y = r.bottom + 4
      if (y + h > window.innerHeight - m) y = r.top - h - 4
    } else return
    setPos({ x: Math.max(m, Math.min(x, window.innerWidth - w - m)), y: Math.max(m, Math.min(y, window.innerHeight - h - m)) })
    el.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open, anchor, point])

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      const t = e.target as Node
      if (ref.current?.contains(t) || anchor?.contains(t)) return
      onClose()
    }
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      onClose()
      anchor?.focus()
    }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', key)
    window.addEventListener('resize', onClose)
    window.addEventListener('blur', onClose)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', key)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('blur', onClose)
    }
  }, [open, anchor, onClose])

  if (!open) return null

  function onKeyDown(e: KeyboardEvent) {
    const list = [...ref.current!.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      list[e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length]?.focus()
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      list[e.key === 'Home' ? 0 : list.length - 1]?.focus()
    } else if (e.key === 'Tab') onClose()
  }

  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      style={{ left: pos?.x ?? -9999, top: pos?.y ?? -9999 }}
      className="rk-menu fixed z-50 min-w-48 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-panel"
    >
      {items.map((item, i) =>
        item.separator ? (
          <div key={i} role="separator" className="mx-2 my-1 h-px bg-border" />
        ) : (
          <button
            key={i}
            type="button"
            role="menuitem"
            onClick={() => {
              onClose()
              item.onSelect()
            }}
            className={cn('flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm outline-none transition-colors hover:bg-hover focus-visible:bg-hover lg:h-9', item.danger && 'text-destructive')}
          >
            {item.icon && <item.icon className={cn('size-4 shrink-0', !item.danger && 'text-muted-foreground')} aria-hidden="true" />}
            <span className="flex-1">{item.label}</span>
            {item.shortcut && <span className="font-mono text-[11px] text-muted-foreground">{item.shortcut}</span>}
          </button>
        ),
      )}
    </div>,
    document.body,
  )
}
