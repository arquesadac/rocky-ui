import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn'

/** Etiqueta de sección: verde, mayúsculas, 10.5 px. Una por grupo, nunca en campos. */
export function Eyebrow({ className, as: Tag = 'p', ...props }: ComponentProps<'p'> & { as?: 'p' | 'h2' | 'h3' | 'span' | 'div' }) {
  return <Tag data-slot="eyebrow" className={cn('select-none text-[10.5px] font-medium uppercase tracking-[0.09em] text-highlight', className)} {...props} />
}

/** Sección con etiqueta verde, contador y acción. */
export function Section({ title, count, action, className, children }: { title: ReactNode; count?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section data-slot="section" className={cn('flex flex-col gap-2', className)}>
      <div className="flex min-h-6 items-center gap-2 px-0.5">
        <Eyebrow as="h2">{title}</Eyebrow>
        {count != null && <span className="ml-auto font-mono text-[11.5px] tabular-nums text-muted-foreground">{count}</span>}
        {action && <div className={cn(count == null && 'ml-auto')}>{action}</div>}
      </div>
      {children}
    </section>
  )
}

/** Grupo de filas con separadores (ajustes). */
export function Group({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="group" className={cn('overflow-hidden rounded-xl border border-border bg-surface [&>*+*]:border-t [&>*+*]:border-border', className)} {...props} />
}

/** Pantalla centrada con una tarjeta de 420 px (abrir, bloqueo, bienvenida). */
export function CenteredScreen({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div data-slot="centered-screen" className="flex min-h-dvh flex-col overflow-y-auto">
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className={cn('w-full max-w-[420px] animate-rk-rise', className)}>{children}</div>
      </div>
    </div>
  )
}

/** Título de vista grande (Rocky): 28 px en el teléfono, 36 px en el PC. */
export function PageHeader({ title, description, actions, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header data-slot="page-header" className={cn('flex flex-wrap items-end gap-x-4 gap-y-2', className)}>
      {/* El título no baja de ~18 rem: si no caben las acciones, pasan a la línea siguiente en vez de aplastarlo. */}
      <div className="min-w-[min(100%,18rem)] flex-1">
        <h1 className="text-[28px] font-medium tracking-tight lg:text-[36px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
