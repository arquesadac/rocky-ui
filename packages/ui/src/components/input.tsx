import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'
import { fieldBase, focusRing, invalid } from '../lib/styles'

export const inputVariants = cva(
  cn(
    'flex w-full min-w-0 items-center rounded-lg px-3.5 py-1 file:mr-3 file:inline-flex file:h-7 file:cursor-pointer file:items-center file:rounded-md file:border file:border-border file:bg-surface file:px-2.5 file:text-[13px] file:font-medium file:text-foreground hover:file:bg-accent',
    fieldBase,
    focusRing,
    invalid,
  ),
  {
    variants: { size: { default: 'h-11 md:h-10', sm: 'h-9 px-3 md:h-8', lg: 'h-12' } },
    defaultVariants: { size: 'default' },
  },
)

export function Input({ className, type, size, ...props }: Omit<ComponentProps<'input'>, 'size'> & VariantProps<typeof inputVariants>) {
  return <input type={type} data-slot="input" className={cn(inputVariants({ size }), className)} {...props} />
}
