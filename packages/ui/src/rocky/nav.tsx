import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

type NavOption = { value: string; label: string; icon?: LucideIcon; badge?: number }

/** Barra superior de vistas (Rocky en el PC): la activa en crema sobre tinta. */
export function TopNav({ items, value, onValueChange, className, label = 'Secciones' }: { items: NavOption[]; value: string; onValueChange: (v: string) => void; className?: string; label?: string }) {
  return (
    <nav aria-label={label} data-slot="top-nav" className={cn('flex gap-1', className)}>
      {items.map((it) => {
        const on = it.value === value
        return (
          <button
            key={it.value}
            type="button"
            aria-current={on ? 'page' : undefined}
            onClick={() => onValueChange(it.value)}
            className={cn(
              'flex h-10 items-center gap-2 rounded-full px-4 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4',
              on ? 'bg-primary font-medium text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            {it.icon && <it.icon aria-hidden="true" />}
            {it.label}
            {!!it.badge && <span className={cn('font-mono text-[11px]', on ? 'opacity-70' : 'text-highlight')}>{it.badge}</span>}
          </button>
        )
      })}
    </nav>
  )
}

/** Barra de pestañas inferior del teléfono: la activa en verde con una línea arriba. */
export function TabBar({ items, value, onValueChange, className, label = 'Secciones' }: { items: (NavOption & { icon: LucideIcon })[]; value: string; onValueChange: (v: string) => void; className?: string; label?: string }) {
  return (
    <nav aria-label={label} data-slot="tab-bar" className={cn('grid border-t border-border bg-background pb-[env(safe-area-inset-bottom)]', className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((it) => {
        const on = it.value === value
        return (
          <button
            key={it.value}
            type="button"
            aria-current={on ? 'page' : undefined}
            onClick={() => onValueChange(it.value)}
            className={cn('relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors outline-none focus-visible:bg-accent', on ? 'font-medium text-highlight' : 'text-muted-foreground')}
          >
            {on && <span className="absolute inset-x-[22%] top-0 h-0.5 rounded-b-sm bg-highlight" />}
            <span className="relative">
              <it.icon className="size-[22px]" strokeWidth={1.75} aria-hidden="true" />
              {!!it.badge && <span className="absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-highlight px-1 font-mono text-[9.5px] font-semibold text-highlight-foreground">{it.badge}</span>}
            </span>
            {it.label}
          </button>
        )
      })}
    </nav>
  )
}
