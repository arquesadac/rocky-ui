import { createContext, useContext, type ComponentProps } from 'react'
import type { VariantProps } from 'class-variance-authority'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'
import { toggleVariants } from './toggle'

const Ctx = createContext<VariantProps<typeof toggleVariants> & { spacing?: number }>({ size: 'default', variant: 'default', spacing: 0 })

export function ToggleGroup({ className, variant, size, spacing = 0, children, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Root> & VariantProps<typeof toggleVariants> & { spacing?: number }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-spacing={spacing}
      style={{ ['--gap' as string]: `${spacing * 0.25}rem` }}
      className={cn('group/toggle-group flex w-fit items-center gap-[--spacing(var(--gap))] rounded-lg', className)}
      {...props}
    >
      <Ctx.Provider value={{ variant, size, spacing }}>{children}</Ctx.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

export function ToggleGroupItem({ className, children, variant, size, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  const ctx = useContext(Ctx)
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-spacing={ctx.spacing}
      className={cn(
        toggleVariants({ variant: ctx.variant ?? variant, size: ctx.size ?? size }),
        // Conserva min-w y el padding del tamaño: un elemento solo con icono queda cuadrado.
        'w-auto shrink-0 focus:z-10 focus-visible:z-10',
        'data-[spacing=0]:rounded-none data-[spacing=0]:first:rounded-l-lg data-[spacing=0]:last:rounded-r-lg data-[spacing=0]:data-[variant=outline]:border-l-0 data-[spacing=0]:data-[variant=outline]:first:border-l',
        className,
      )}
      data-variant={ctx.variant ?? variant}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}
