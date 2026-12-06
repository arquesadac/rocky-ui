import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'
import { Button } from './button'
import { Input } from './input'
import { Textarea } from './textarea'

/**
 * Campo con piezas dentro (iconos, texto, botones). shape="pill" es la cápsula de Rocky para
 * escribir y enviar en una línea (buscar, nueva tarea, chat).
 */
export function InputGroup({ className, shape = 'rounded', ...props }: ComponentProps<'div'> & { shape?: 'rounded' | 'pill' }) {
  return (
    <div
      data-slot="input-group"
      data-shape={shape}
      role="group"
      className={cn(
        'group/input-group relative flex w-full min-w-0 items-center border border-border bg-field transition-[color,border-color,box-shadow] outline-none',
        shape === 'pill' ? 'h-12 rounded-full' : 'h-11 rounded-lg md:h-10',
        'has-[>textarea]:h-auto has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:flex-col',
        'has-[>[data-align=inline-start]]:[&>input]:pl-2 has-[>[data-align=inline-end]]:[&>input]:pr-2 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=block-end]]:[&>input]:pt-3',
        'has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-ring/35',
        'has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-destructive/20',
        className,
      )}
      {...props}
    />
  )
}

const addonVariants = cva(
  "flex h-auto cursor-text select-none items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-md [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        'inline-start': 'order-first pl-3.5 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem] group-data-[shape=pill]/input-group:pl-4',
        'inline-end': 'order-last pr-3.5 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem] group-data-[shape=pill]/input-group:pr-[1.15rem]',
        'block-start': 'order-first w-full justify-start px-3.5 pt-3 group-has-[>input]/input-group:pt-2.5 [.border-b]:pb-3',
        'block-end': 'order-last w-full justify-start px-3.5 pb-3 group-has-[>input]/input-group:pb-2.5 [.border-t]:pt-3',
      },
    },
    defaultVariants: { align: 'inline-start' },
  },
)

export function InputGroupAddon({ className, align = 'inline-start', ...props }: ComponentProps<'div'> & VariantProps<typeof addonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(addonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) return
        e.currentTarget.parentElement?.querySelector<HTMLElement>('input, textarea')?.focus()
      }}
      {...props}
    />
  )
}

const igButton = cva('flex items-center gap-2 text-sm shadow-none', {
  variants: {
    size: {
      xs: "h-7 gap-1 rounded-md px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
      sm: 'h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5',
      'icon-xs': 'size-7 rounded-md p-0 has-[>svg]:p-0',
      'icon-sm': 'size-8 p-0 has-[>svg]:p-0 group-data-[shape=pill]/input-group:size-9 group-data-[shape=pill]/input-group:rounded-full',
    },
  },
  defaultVariants: { size: 'xs' },
})

/** Botón dentro del campo. En la cápsula, variant "default" es el botón redondo de enviar. */
export function InputGroupButton({ className, type = 'button', variant = 'ghost', size = 'xs', ...props }: Omit<ComponentProps<typeof Button>, 'size'> & VariantProps<typeof igButton>) {
  return <Button type={type} data-size={size} variant={variant} className={cn(igButton({ size }), className)} {...props} />
}

export function InputGroupText({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn("flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4", className)} {...props} />
}

export function InputGroupInput({ className, ...props }: Omit<ComponentProps<'input'>, 'size'>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn('h-full flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 group-data-[shape=pill]/input-group:px-4', className)}
      {...props}
    />
  )
}

export function InputGroupTextarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <Textarea data-slot="input-group-control" className={cn('flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0', className)} {...props} />
}
