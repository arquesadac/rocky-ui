import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { toneStyle, type Tone } from '../lib/tone'

/**
 * Fila de lista (credenciales, tareas, notas). La seleccionada se marca con fondo, nunca con color:
 * el único color de la fila es el tono de su categoría.
 */
export function ListItem({
  leading,
  title,
  meta,
  subtitle,
  mono = false,
  trailing,
  selected = false,
  interactive = true,
  className,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  leading?: ReactNode
  title: ReactNode
  /** Chips junto al título. */
  meta?: ReactNode
  subtitle?: ReactNode
  mono?: boolean
  trailing?: ReactNode
  selected?: boolean
  interactive?: boolean
}) {
  return (
    <div
      aria-selected={interactive ? selected : undefined}
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-[13px] border px-3 py-[11px] transition-colors',
        selected ? 'border-border-strong bg-hover' : 'border-border bg-surface',
        interactive && !selected && 'hover:bg-hover/60',
        className,
      )}
      {...props}
    >
      {leading}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2 font-medium">
          <span className="truncate">{title}</span>
          {meta}
        </div>
        {subtitle && <div className={cn('truncate text-[12.5px] text-muted-foreground', mono && 'font-mono text-xs')}>{subtitle}</div>}
      </div>
      {trailing && <div className="flex shrink-0 items-center gap-0.5">{trailing}</div>}
    </div>
  )
}

/** Fila de ajustes: icono verde, título, descripción y valor o flecha. */
export function SettingsRow({
  icon: Icon,
  title,
  description,
  value,
  danger = false,
  chevron = false,
  className,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'value'> & {
  icon?: LucideIcon
  title: ReactNode
  description?: ReactNode
  value?: ReactNode
  danger?: boolean
  chevron?: boolean
}) {
  return (
    <button type="button" className={cn('flex w-full items-center gap-3 px-3.5 py-[11px] text-left transition-colors hover:bg-hover/60 focus-visible:bg-hover focus-visible:outline-none', className)} {...props}>
      {Icon && (
        <span className={cn('grid size-[34px] shrink-0 place-items-center rounded-control [&_svg]:size-4', danger ? 'bg-destructive/14 text-destructive' : 'bg-accent/14 text-accent')}>
          <Icon aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm font-medium', danger && 'text-destructive')}>{title}</span>
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
      {value != null && <span className="font-mono text-[12.5px] text-foreground-2">{value}</span>}
      {chevron && <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
    </button>
  )
}

/** Elemento de navegación lateral (vistas y filtros). */
export function NavItem({
  icon: Icon,
  tone,
  count,
  active = false,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: LucideIcon; tone?: Tone; count?: ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-[7px] text-left text-[13.5px] transition-colors [&_svg]:size-4 [&_svg]:shrink-0',
        active ? 'bg-hover text-foreground' : 'text-foreground-2 hover:bg-hover/60 hover:text-foreground',
        className,
      )}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" />}
      {tone && <span className="rk-tone-dot mx-[3px] size-2 shrink-0 rounded-[3px]" style={toneStyle(tone)} aria-hidden="true" />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {count != null && <span className="font-mono text-[11.5px] tabular-nums">{count}</span>}
    </button>
  )
}

/** Barra de pestañas inferior del teléfono. */
export function TabBar({ items, value, onValueChange, className }: { items: { value: string; label: string; icon: LucideIcon }[]; value: string; onValueChange: (v: string) => void; className?: string }) {
  return (
    <nav className={cn('grid border-t border-border bg-background pb-[env(safe-area-inset-bottom)]', className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((it) => {
        const on = it.value === value
        return (
          <button
            key={it.value}
            type="button"
            aria-current={on ? 'page' : undefined}
            onClick={() => onValueChange(it.value)}
            className={cn('relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors', on ? 'font-medium text-accent' : 'text-muted-foreground')}
          >
            {on && <span className="absolute inset-x-[22%] top-0 h-0.5 rounded-b-sm bg-accent" />}
            <it.icon className="size-[22px]" strokeWidth={1.75} aria-hidden="true" />
            {it.label}
          </button>
        )
      })}
    </nav>
  )
}

/** Barra de navegación superior (vistas en el PC): crema sobre tinta en la activa. */
export function TopNav({ items, value, onValueChange, className }: { items: { value: string; label: string; icon?: LucideIcon }[]; value: string; onValueChange: (v: string) => void; className?: string }) {
  return (
    <nav className={cn('flex gap-1', className)}>
      {items.map((it) => {
        const on = it.value === value
        return (
          <button
            key={it.value}
            type="button"
            aria-current={on ? 'page' : undefined}
            onClick={() => onValueChange(it.value)}
            className={cn(
              'flex h-10 items-center gap-2 rounded-full px-4 text-sm transition-colors [&_svg]:size-4',
              on ? 'bg-primary font-medium text-primary-foreground' : 'text-muted-foreground hover:bg-hover hover:text-foreground',
            )}
          >
            {it.icon && <it.icon aria-hidden="true" />}
            {it.label}
          </button>
        )
      })}
    </nav>
  )
}
