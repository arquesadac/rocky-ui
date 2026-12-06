import type { ComponentProps } from 'react'
import { HoverCard as HoverCardPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'
import { floating } from '../lib/styles'

export const HoverCard = (props: ComponentProps<typeof HoverCardPrimitive.Root>) => <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
export const HoverCardTrigger = (props: ComponentProps<typeof HoverCardPrimitive.Trigger>) => <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />

export function HoverCardContent({ className, align = 'center', sideOffset = 6, ...props }: ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        className={cn('z-50 w-64 origin-(--radix-hover-card-content-transform-origin) p-4 outline-hidden', floating, className)}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}
