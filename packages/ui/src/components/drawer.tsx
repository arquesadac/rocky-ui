import type { ComponentProps } from 'react'
import { Drawer as DrawerPrimitive } from 'vaul'
import { cn } from '../lib/cn'
import { revealFocusedField, useKeyboardInset } from '../hooks/use-keyboard-inset'

/** Hoja con arrastre (cerrar deslizando hacia abajo), como el menú «Más» de SecureVault. */
// repositionInputs de vaul usa su propia medida (que falla en iOS/PWA); el ajuste al teclado lo hace useKeyboardInset.
export const Drawer = ({ repositionInputs = false, ...props }: ComponentProps<typeof DrawerPrimitive.Root>) => <DrawerPrimitive.Root data-slot="drawer" repositionInputs={repositionInputs} {...props} />
export const DrawerTrigger = (props: ComponentProps<typeof DrawerPrimitive.Trigger>) => <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
export const DrawerPortal = (props: ComponentProps<typeof DrawerPrimitive.Portal>) => <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
export const DrawerClose = (props: ComponentProps<typeof DrawerPrimitive.Close>) => <DrawerPrimitive.Close data-slot="drawer-close" {...props} />

export function DrawerOverlay({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return <DrawerPrimitive.Overlay data-slot="drawer-overlay" className={cn('fixed inset-0 z-50 bg-scrim data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0', className)} {...props} />
}

export function DrawerContent({ className, children, onFocusCapture, ...props }: ComponentProps<typeof DrawerPrimitive.Content>) {
  useKeyboardInset()
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        onFocusCapture={(e) => {
          revealFocusedField(e)
          onFocusCapture?.(e)
        }}
        className={cn(
          'group/drawer-content fixed z-50 flex h-auto flex-col bg-popover text-popover-foreground',
          'data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-(--keyboard-inset) data-[vaul-drawer-direction=bottom]:max-h-[calc(var(--visual-viewport-height)*0.9)] data-[vaul-drawer-direction=bottom]:overflow-y-auto data-[vaul-drawer-direction=bottom]:rounded-t-[20px] data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=bottom]:pb-[env(safe-area-inset-bottom)]',
          'data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-(--visual-viewport-top) data-[vaul-drawer-direction=top]:max-h-[calc(var(--visual-viewport-height)*0.9)] data-[vaul-drawer-direction=top]:rounded-b-[20px] data-[vaul-drawer-direction=top]:border-b',
          'data-[vaul-drawer-direction=left]:top-(--visual-viewport-top) data-[vaul-drawer-direction=left]:h-(--visual-viewport-height) data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm',
          'data-[vaul-drawer-direction=right]:top-(--visual-viewport-top) data-[vaul-drawer-direction=right]:h-(--visual-viewport-height) data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm',
          'border-border',
          className,
        )}
        {...props}
      >
        <div className="mx-auto mt-2.5 mb-1 hidden h-1 w-9 shrink-0 rounded-full bg-border-strong group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

export function DrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="drawer-header" className={cn('flex flex-col gap-1 p-[18px] group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center md:text-left', className)} {...props} />
}
export function DrawerFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="drawer-footer" className={cn('mt-auto flex flex-col gap-2 p-[18px]', className)} {...props} />
}
export function DrawerTitle({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Title>) {
  return <DrawerPrimitive.Title data-slot="drawer-title" className={cn('text-[17px] font-semibold', className)} {...props} />
}
export function DrawerDescription({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Description>) {
  return <DrawerPrimitive.Description data-slot="drawer-description" className={cn('text-[13.5px] text-muted-foreground', className)} {...props} />
}
