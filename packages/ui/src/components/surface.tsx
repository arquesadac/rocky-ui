import type { HTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { IconTile } from './display'

/** Etiqueta de sección: verde, mayúsculas, 10.5 px. Una por grupo, nunca en campos. */
export function Eyebrow({ className, as: Tag = 'p', ...props }: HTMLAttributes<HTMLElement> & { as?: 'p' | 'h2' | 'h3' | 'span' }) {
  return <Tag className={cn('select-none text-[10.5px] font-medium uppercase tracking-[0.09em] text-accent', className)} {...props} />
}

/** Tarjeta: superficie casi invisible (crema al 4 % / blanco al 55 %) con borde de 1 px. Sin sombra. */
export function Card({ className, size = 'md', ...props }: HTMLAttributes<HTMLDivElement> & { size?: 'md' | 'lg' }) {
  return (
    <div
      className={cn('flex flex-col border border-border bg-surface text-foreground', size === 'lg' ? 'gap-4 rounded-panel p-5 sm:p-[22px]' : 'rounded-card', className)}
      {...props}
    />
  )
}

export function CardHeader({
  icon,
  tone = 'accent',
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon
  tone?: 'accent' | 'danger'
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start gap-3.5', className)}>
      {icon && <IconTile icon={icon} tone={tone} size="lg" />}
      <div className="min-w-0 flex-1">
        {eyebrow && <Eyebrow className="mb-1">{eyebrow}</Eyebrow>}
        {title && <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>}
        {description && <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/** Sección con etiqueta verde arriba y un grupo de filas debajo (pantallas de ajustes, paneles). */
export function Section({ title, count, action, className, children }: { title: ReactNode; count?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2 px-0.5">
        <Eyebrow as="h2">{title}</Eyebrow>
        {count != null && <span className="ml-auto font-mono text-[11.5px] tabular-nums text-muted-foreground">{count}</span>}
        {action && <div className={cn(count == null && 'ml-auto')}>{action}</div>}
      </div>
      {children}
    </section>
  )
}

/** Grupo de filas con separadores (ajustes). */
export function Group({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('overflow-hidden rounded-card border border-border bg-surface [&>*+*]:border-t [&>*+*]:border-border', className)} {...props} />
}

/** Pantalla centrada (abrir, bloqueo, bienvenida). */
export function CenteredScreen({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-y-auto">
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className={cn('w-full max-w-[420px] animate-rk-rise', className)}>{children}</div>
      </div>
    </div>
  )
}

/** Título de página grande (estilo de las vistas de Rocky). */
export function PageHeader({ title, description, actions, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={cn('flex flex-wrap items-end gap-x-4 gap-y-2', className)}>
      <div className="min-w-0 flex-1">
        <h1 className="text-[28px] font-medium tracking-tight lg:text-[36px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  )
}
