import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '../lib/cn'
import { Separator } from './separator'

/** Fila genérica (listas, ajustes, resultados). */
export function ItemGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div role="list" data-slot="item-group" className={cn('group/item-group flex flex-col', className)} {...props} />
}
export function ItemSeparator({ className, ...props }: ComponentProps<typeof Separator>) {
  return <Separator data-slot="item-separator" orientation="horizontal" className={cn('my-0', className)} {...props} />
}

const itemVariants = cva(
  'group/item flex flex-wrap items-center rounded-[13px] border border-transparent text-sm transition-colors duration-100 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors [a]:hover:bg-accent/60 data-[selected=true]:border-border-strong data-[selected=true]:bg-accent',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: 'border-border bg-surface',
        muted: 'bg-muted/60',
      },
      size: { default: 'gap-3 px-3 py-[11px]', sm: 'gap-2.5 px-3 py-2' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export function Item({ className, variant = 'default', size = 'default', selected, asChild = false, ...props }: ComponentProps<'div'> & VariantProps<typeof itemVariants> & { asChild?: boolean; selected?: boolean }) {
  const Comp = asChild ? Slot.Root : 'div'
  return <Comp data-slot="item" data-variant={variant} data-size={size} data-selected={selected} className={cn(itemVariants({ variant, size, className }))} {...props} />
}

const mediaVariants = cva('flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:translate-y-0.5 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none', {
  variants: {
    variant: {
      default: 'bg-transparent',
      icon: "size-9 rounded-lg bg-accent text-foreground-2 [&_svg:not([class*='size-'])]:size-[18px]",
      image: 'size-10 overflow-hidden rounded-lg [&_img]:size-full [&_img]:object-cover',
    },
  },
  defaultVariants: { variant: 'default' },
})
export function ItemMedia({ className, variant = 'default', ...props }: ComponentProps<'div'> & VariantProps<typeof mediaVariants>) {
  return <div data-slot="item-media" data-variant={variant} className={cn(mediaVariants({ variant, className }))} {...props} />
}
export function ItemContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-content" className={cn('flex min-w-0 flex-1 flex-col gap-0.5 [&+[data-slot=item-content]]:flex-none', className)} {...props} />
}
export function ItemTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-title" className={cn('flex w-fit min-w-0 flex-wrap items-center gap-2 leading-snug font-medium', className)} {...props} />
}
export function ItemDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="item-description" className={cn('line-clamp-2 text-[12.5px] leading-normal font-normal text-balance text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-highlight', className)} {...props} />
}
export function ItemActions({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-actions" className={cn('flex items-center gap-0.5', className)} {...props} />
}
export function ItemHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-header" className={cn('flex basis-full items-center justify-between gap-2', className)} {...props} />
}
export function ItemFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-footer" className={cn('flex basis-full items-center justify-between gap-2', className)} {...props} />
}
