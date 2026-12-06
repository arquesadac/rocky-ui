import type { ComponentProps, ReactNode } from 'react'
import { Separator as SeparatorPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'

export function Separator({ className, orientation = 'horizontal', decorative = true, ...props }: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn('shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px', className)}
      {...props}
    />
  )
}

/** Separador con texto en medio ("o continúa con"). */
export function Divider({ children, className }: { children?: ReactNode; className?: string }) {
  if (!children) return <Separator className={className} />
  return (
    <div role="separator" className={cn('flex select-none items-center gap-2.5 text-[11.5px] text-muted-foreground', className)}>
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}
