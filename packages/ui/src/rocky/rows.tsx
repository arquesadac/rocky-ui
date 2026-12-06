import type { ComponentProps, ReactNode } from 'react'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

/**
 * Fila de lista de SecureVault (credenciales, tareas, notas). La seleccionada se marca con fondo,
 * nunca con color: el único color de la fila es el tono de su categoría.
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
}: Omit<ComponentProps<'div'>, 'title'> & { leading?: ReactNode; title: ReactNode; meta?: ReactNode; subtitle?: ReactNode; mono?: boolean; trailing?: ReactNode; selected?: boolean; interactive?: boolean }) {
  return (
    <div
      data-slot="list-item"
      data-selected={selected || undefined}
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-[13px] border px-3 py-[11px] transition-colors',
        selected ? 'border-border-strong bg-accent' : 'border-border bg-surface',
        interactive && !selected && 'cursor-pointer hover:bg-accent/60',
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

/** Fila de ajustes: icono verde (o rojo), título, descripción y valor o flecha. */
export function SettingsRow({
  icon: Icon,
  title,
  description,
  value,
  danger = false,
  chevron = false,
  className,
  ...props
}: Omit<ComponentProps<'button'>, 'title' | 'value'> & { icon?: LucideIcon; title: ReactNode; description?: ReactNode; value?: ReactNode; danger?: boolean; chevron?: boolean }) {
  return (
    <button type="button" data-slot="settings-row" className={cn('flex w-full items-center gap-3 px-3.5 py-[11px] text-left transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent', className)} {...props}>
      {Icon && (
        <span className={cn('grid size-[34px] shrink-0 place-items-center rounded-lg [&_svg]:size-4', danger ? 'bg-destructive/14 text-destructive' : 'bg-highlight/14 text-highlight')}>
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
