import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '../lib/cn'

/**
 * Botones. Regla: un solo `primary` por pantalla (crema sobre tinta / tinta sobre papel);
 * los demás son `secondary`, `outline`, `ghost` o `link`. `accent` es para acciones de estado
 * (activar 2FA, reintentar) y `destructive` para borrar.
 */
export const buttonVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium transition-[color,background-color,border-color,box-shadow,scale] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'border border-border bg-surface text-foreground hover:bg-hover',
        outline: 'border border-border text-foreground-2 hover:bg-hover hover:text-foreground',
        ghost: 'text-foreground-2 hover:bg-hover hover:text-foreground',
        accent: 'border border-accent/45 bg-accent/14 text-accent hover:bg-accent/20',
        destructive: 'bg-destructive text-destructive-foreground hover:brightness-95',
        link: 'text-accent hover:bg-accent/10',
      },
      size: {
        sm: 'h-8 px-2.5 text-[12.5px] [&_svg]:size-3.5',
        md: 'h-[38px] px-3.5 text-[13.5px] [&_svg]:size-4',
        lg: 'h-11 px-4 text-sm [&_svg]:size-4',
        xl: 'h-12 w-full px-5 text-[15px] [&_svg]:size-[18px]',
        'icon-sm': 'size-8 [&_svg]:size-4',
        icon: 'size-[38px] [&_svg]:size-[18px]',
        'icon-lg': 'size-11 [&_svg]:size-5',
      },
      shape: {
        rounded: 'rounded-control',
        pill: 'rounded-full',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md', shape: 'rounded' },
  },
)

export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Muestra un indicador y desactiva el botón. */
    loading?: boolean
  }

export function Button({ className, variant, size, shape, loading = false, disabled, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
