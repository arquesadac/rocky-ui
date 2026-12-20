import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { Loader2 } from 'lucide-react'
import { cn } from '../lib/cn'

/**
 * Regla: un solo `default` (principal) por pantalla: crema sobre tinta / tinta sobre papel.
 * Los demás: `secondary`, `outline`, `ghost`, `link`. `highlight` para acciones de estado
 * (activar, reintentar) y `destructive` para borrar.
 */
/**
 * Los tamaños que cambian en md viven en `--btn`, no en `md:h-*`/`md:size-*`: así un `size-9` o `h-12`
 * en className reemplaza el tamaño en todas las pantallas (tailwind-merge no puede quitar un `md:` suelto
 * y el botón de icono quedaba ovalado en escritorio).
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium outline-none transition-[color,background-color,border-color,box-shadow,scale] duration-150 active:scale-[0.97] focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/88',
        secondary: 'border border-border bg-surface text-foreground hover:bg-accent',
        outline: 'border border-border bg-transparent text-foreground-2 hover:bg-accent hover:text-foreground',
        ghost: 'text-foreground-2 hover:bg-accent hover:text-accent-foreground',
        highlight: 'border border-highlight/45 bg-highlight/14 text-highlight hover:bg-highlight/20',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/30',
        link: 'text-highlight underline-offset-4 hover:underline active:scale-100',
      },
      size: {
        default: 'h-(--btn) rounded-lg px-4 text-[13.5px] [--btn:--spacing(11)] md:[--btn:--spacing(10)] has-[>svg]:px-3.5',
        sm: 'h-(--btn) gap-1.5 rounded-lg px-3 text-[13px] [--btn:--spacing(9)] md:[--btn:--spacing(8)] has-[>svg]:px-2.5',
        lg: 'h-12 rounded-lg px-5 text-[15px] has-[>svg]:px-4',
        xl: "h-12 w-full rounded-lg px-5 text-[15px] [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-(--btn) rounded-lg [--btn:--spacing(11)] md:[--btn:--spacing(10)] [&_svg:not([class*='size-'])]:size-[18px]",
        'icon-sm': 'size-(--btn) rounded-lg [--btn:--spacing(9)] md:[--btn:--spacing(8)]',
        'icon-lg': "size-12 rounded-lg [&_svg:not([class*='size-'])]:size-5",
      },
      shape: {
        rounded: '',
        pill: 'rounded-full',
      },
    },
    defaultVariants: { variant: 'default', size: 'default', shape: 'rounded' },
  },
)

export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Muestra un indicador y desactiva el botón. */
    loading?: boolean
  }

export function Button({ className, variant, size, shape, asChild = false, loading = false, disabled, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? 'default'}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          {children}
        </>
      )}
    </Comp>
  )
}
