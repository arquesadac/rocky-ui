import type { ComponentProps } from 'react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'
import { useCollisionPadding } from '../hooks/use-keyboard-inset'
import { floating } from '../lib/styles'

export const Popover = (props: ComponentProps<typeof PopoverPrimitive.Root>) => <PopoverPrimitive.Root data-slot="popover" {...props} />
export const PopoverTrigger = (props: ComponentProps<typeof PopoverPrimitive.Trigger>) => <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
export const PopoverAnchor = (props: ComponentProps<typeof PopoverPrimitive.Anchor>) => <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />

export function PopoverContent({ className, align = 'center', sideOffset = 6, collisionPadding, ...props }: ComponentProps<typeof PopoverPrimitive.Content>) {
  const padding = useCollisionPadding(collisionPadding as Parameters<typeof useCollisionPadding>[0])
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={padding}
        className={cn('z-50 w-72 origin-(--radix-popover-content-transform-origin) p-3 outline-hidden', floating, className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}
