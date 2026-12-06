import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '../lib/cn'
import { toneStyle, type Tone } from '../lib/tone'

export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-md px-[7px] py-px text-[10.5px] font-medium transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        secondary: 'bg-accent text-foreground-2 [a&]:hover:text-foreground',
        highlight: 'bg-highlight/14 text-highlight',
        warning: 'bg-warning/14 text-warning',
        destructive: 'bg-destructive/14 text-destructive',
        outline: 'border border-border text-muted-foreground [a&]:hover:bg-accent',
      },
    },
    defaultVariants: { variant: 'secondary' },
  },
)

/** Etiqueta. Con `tone` toma el color de su categoría (solo aquí, en el icono y el punto del filtro). */
export function Badge({ className, variant, tone, style, asChild = false, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean; tone?: Tone }) {
  const Comp = asChild ? Slot.Root : 'span'
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), tone && 'rk-tone-chip', className)} style={tone ? toneStyle(tone, style) : style} {...props} />
}
