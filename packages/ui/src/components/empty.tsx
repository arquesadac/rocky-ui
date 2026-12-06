import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'

export function Empty({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="empty" className={cn('flex min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-xl border-dashed p-6 text-center text-balance md:p-10', className)} {...props} />
}
export function EmptyHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="empty-header" className={cn('flex max-w-sm flex-col items-center gap-2 text-center', className)} {...props} />
}
const mediaVariants = cva('mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0', {
  variants: {
    variant: {
      default: 'bg-transparent',
      icon: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-foreground-2 [&_svg:not([class*='size-'])]:size-5",
    },
  },
  defaultVariants: { variant: 'default' },
})
export function EmptyMedia({ className, variant = 'default', ...props }: ComponentProps<'div'> & VariantProps<typeof mediaVariants>) {
  return <div data-slot="empty-icon" data-variant={variant} className={cn(mediaVariants({ variant, className }))} {...props} />
}
export function EmptyTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="empty-title" className={cn('text-base font-medium tracking-tight', className)} {...props} />
}
export function EmptyDescription({ className, ...props }: ComponentProps<'p'>) {
  return <div data-slot="empty-description" className={cn('text-[13.5px]/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-highlight', className)} {...props} />
}
export function EmptyContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="empty-content" className={cn('flex w-full max-w-sm min-w-0 flex-col items-center gap-3 text-sm text-balance', className)} {...props} />
}
