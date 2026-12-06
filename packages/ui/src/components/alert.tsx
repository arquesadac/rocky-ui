import type { ComponentProps, ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { cn } from '../lib/cn'

export const alertVariants = cva(
  'relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-xl px-3.5 py-3 text-[13px] has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-2.5 [&>svg]:size-4 [&>svg]:translate-y-px [&>svg]:text-current',
  {
    variants: {
      variant: {
        default: 'border border-border bg-card text-card-foreground [&>svg]:text-muted-foreground',
        info: 'bg-accent text-foreground-2',
        success: 'bg-highlight/14 text-highlight *:data-[slot=alert-description]:text-highlight/85',
        warning: 'bg-warning/14 text-warning *:data-[slot=alert-description]:text-warning/85',
        destructive: 'bg-destructive/14 text-destructive *:data-[slot=alert-description]:text-destructive/85',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export function Alert({ className, variant, ...props }: ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" role={variant === 'destructive' ? 'alert' : 'status'} className={cn(alertVariants({ variant }), className)} {...props} />
}

export function AlertTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-title" className={cn('col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight', className)} {...props} />
}

export function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-description" className={cn('col-start-2 grid justify-items-start gap-1 text-[13px] text-muted-foreground [&_p]:leading-relaxed', className)} {...props} />
}

const ICON = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleAlert }
const VARIANT = { info: 'info', success: 'success', warning: 'warning', error: 'destructive' } as const

/** Aviso en una línea (atajo de Alert con icono). */
export function Notice({ tone = 'info', title, children, className }: { tone?: keyof typeof ICON; title?: ReactNode; children?: ReactNode; className?: string }) {
  const Icon = ICON[tone]
  return (
    <Alert variant={VARIANT[tone]} className={cn('animate-rk-rise', className)}>
      <Icon />
      {title ? <AlertTitle>{title}</AlertTitle> : <div className="col-start-2">{children}</div>}
      {title && children && <AlertDescription>{children}</AlertDescription>}
    </Alert>
  )
}
