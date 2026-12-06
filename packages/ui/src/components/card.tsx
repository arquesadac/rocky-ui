import type { ComponentProps } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { IconTile } from '../rocky/icon-tile'

/** Tarjeta: superficie casi invisible con borde de 1 px, sin sombra. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card" className={cn('flex flex-col gap-5 rounded-xl border border-border bg-card py-5 text-card-foreground', className)} {...props} />
}

export function CardHeader({ className, icon, tone = 'highlight', children, ...props }: ComponentProps<'div'> & { icon?: LucideIcon; tone?: 'highlight' | 'destructive' | 'warning' }) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1 px-5 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-5',
        icon && 'grid-cols-[auto_1fr] gap-x-3.5 has-data-[slot=card-action]:grid-cols-[auto_1fr_auto] [&>[data-slot=icon-tile]]:row-span-3',
        className,
      )}
      {...props}
    >
      {icon && <IconTile icon={icon} tone={tone} size="lg" />}
      {children}
    </div>
  )
}

export function CardTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('text-base leading-snug font-semibold tracking-[-0.01em]', className)} {...props} />
}

/** Etiqueta verde sobre el título (paso, sección). */
export function CardEyebrow({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-eyebrow" className={cn('text-[10.5px] font-medium uppercase tracking-[0.09em] text-highlight', className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-description" className={cn('text-[13.5px] leading-relaxed text-muted-foreground', className)} {...props} />
}

export function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-action" className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end [[data-slot=card-header]:has([data-slot=icon-tile])_&]:col-start-3', className)} {...props} />
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-5', className)} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex items-center gap-2 px-5 [.border-t]:pt-5', className)} {...props} />
}
