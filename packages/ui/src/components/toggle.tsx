import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Toggle as TogglePrimitive } from 'radix-ui'
import { cn } from '../lib/cn'

export const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap text-foreground-2 transition-[color,background-color,box-shadow] outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: 'border border-border bg-transparent',
        /** Activo en verde: filtros y modos que "están encendidos". */
        highlight: 'bg-transparent data-[state=on]:bg-highlight/14 data-[state=on]:text-highlight',
      },
      size: {
        default: 'h-(--tg) min-w-(--tg) px-2.5 [--tg:--spacing(11)] md:[--tg:--spacing(10)]',
        sm: 'h-(--tg) min-w-(--tg) px-2 [--tg:--spacing(9)] md:[--tg:--spacing(8)]',
        lg: 'h-12 min-w-12 px-3',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export function Toggle({ className, variant, size, ...props }: ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ variant, size }), className)} {...props} />
}
