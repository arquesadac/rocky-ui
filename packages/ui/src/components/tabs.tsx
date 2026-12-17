import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'

export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn('flex flex-col gap-3 data-[orientation=vertical]:flex-row', className)} {...props} />
}

const listVariants = cva('group/tabs-list inline-flex w-fit items-center text-foreground-2', {
  variants: {
    variant: {
      /** Canal hundido con la pestaña activa en relieve (formularios, SecureVault). */
      default: 'h-11 gap-1 rounded-[11px] border border-border bg-field p-[3px] md:h-10',
      /** Cápsula: la activa en crema sobre tinta (cambiar de vista, Rocky). */
      pill: 'h-11 gap-1 rounded-full border border-border bg-accent p-1',
      /** Subrayado en verde (navegación de secciones). */
      line: 'h-10 gap-5 border-b border-border',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function TabsList({ className, variant = 'default', ...props }: ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof listVariants>) {
  return <TabsPrimitive.List data-slot="tabs-list" data-variant={variant} className={cn(listVariants({ variant }), className)} {...props} />
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-full flex-1 items-center justify-center gap-1.5 text-[13px] font-medium whitespace-nowrap transition-[color,background-color,box-shadow] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        'group-data-[variant=default]/tabs-list:rounded-lg group-data-[variant=default]/tabs-list:px-3 group-data-[variant=default]/tabs-list:data-[state=active]:bg-background group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground group-data-[variant=default]/tabs-list:data-[state=active]:shadow-[0_0_0_1px_var(--border-strong)]',
        'group-data-[variant=pill]/tabs-list:rounded-full group-data-[variant=pill]/tabs-list:px-4 group-data-[variant=pill]/tabs-list:text-sm group-data-[variant=pill]/tabs-list:data-[state=active]:bg-primary group-data-[variant=pill]/tabs-list:data-[state=active]:text-primary-foreground',
        'group-data-[variant=line]/tabs-list:relative group-data-[variant=line]/tabs-list:flex-none group-data-[variant=line]/tabs-list:px-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:text-foreground group-data-[variant=line]/tabs-list:after:absolute group-data-[variant=line]/tabs-list:after:inset-x-0 group-data-[variant=line]/tabs-list:after:-bottom-px group-data-[variant=line]/tabs-list:after:h-0.5 group-data-[variant=line]/tabs-list:after:rounded-full group-data-[variant=line]/tabs-list:data-[state=active]:after:bg-highlight',
        className,
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn('flex-1 outline-none', className)} {...props} />
}
