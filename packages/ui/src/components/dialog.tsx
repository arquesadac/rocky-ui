import type { ComponentProps, ReactNode } from 'react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { X, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { revealFocusedField, useKeyboardInset } from '../hooks/use-keyboard-inset'
import { IconTile } from '../rocky/icon-tile'

export const Dialog = (props: ComponentProps<typeof DialogPrimitive.Root>) => <DialogPrimitive.Root data-slot="dialog" {...props} />
export const DialogTrigger = (props: ComponentProps<typeof DialogPrimitive.Trigger>) => <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
export const DialogPortal = (props: ComponentProps<typeof DialogPrimitive.Portal>) => <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
export const DialogClose = (props: ComponentProps<typeof DialogPrimitive.Close>) => <DialogPrimitive.Close data-slot="dialog-close" {...props} />

export const overlayClass =
  'fixed inset-0 z-50 bg-scrim backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0'

export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(overlayClass, className)}
      {...props}
    />
  )
}

/** Clases del panel: hoja desde abajo en el teléfono, centrado con 18 px de radio en el PC. */
export const dialogPanel = cn(
  'fixed z-50 flex max-h-[calc(var(--visual-viewport-height)-env(safe-area-inset-top)-1rem)] w-full flex-col gap-4 overflow-y-auto border border-border bg-popover text-popover-foreground shadow-panel outline-none',
  // Con pie fijo, el desplazamiento a un campo lo deja por encima del pie (no debajo de él).
  'has-[>[data-sticky]]:scroll-pb-36 keyboard:has-[>[data-sticky]]:scroll-pb-20 sm:has-[>[data-sticky]]:scroll-pb-20 short:keyboard:has-[>[data-sticky]]:scroll-pb-2',
  'px-[max(1.125rem,env(safe-area-inset-left))] pt-[18px] pb-[max(1rem,env(safe-area-inset-bottom))]',
  // Teléfono: hoja pegada al borde del teclado virtual (--keyboard-inset), nunca debajo de él.
  'inset-x-0 bottom-(--keyboard-inset) rounded-t-[20px] transition-[bottom] duration-200',
  'duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-6 data-[state=closed]:slide-out-to-bottom-6',
  // Desde sm (teléfono acostado, tableta, PC): centrado en lo que realmente se ve, no en la pantalla entera.
  'sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-[calc(var(--visual-viewport-top)+var(--visual-viewport-height)/2)] sm:max-h-[min(85dvh,calc(var(--visual-viewport-height)-1.5rem))] sm:max-w-[420px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:px-[18px] sm:pb-4 sm:transition-[top]',
  'sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=open]:zoom-in-[0.97] sm:data-[state=closed]:zoom-out-[0.97] sm:duration-150',
)

export function DialogContent({ className, children, showCloseButton = true, onFocusCapture, ...props }: ComponentProps<typeof DialogPrimitive.Content> & { showCloseButton?: boolean }) {
  useKeyboardInset()
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogPanel, className)}
        onFocusCapture={(e) => {
          revealFocusedField(e)
          onFocusCapture?.(e)
        }}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="absolute top-3.5 right-3.5 grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none [&_svg]:size-[18px]"
          >
            <X />
            <span className="sr-only">Cerrar</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

/**
 * Cabecera. Con `icon` usa el formato de SecureVault: icono en recuadro a la izquierda,
 * título y descripción al lado.
 */
export function DialogHeader({ className, icon, tone = 'highlight', children, ...props }: ComponentProps<'div'> & { icon?: LucideIcon; tone?: 'highlight' | 'destructive' | 'warning' }) {
  if (icon)
    return (
      <div data-slot="dialog-header" className={cn('flex items-start gap-3 pr-8', className)} {...props}>
        <IconTile icon={icon} tone={tone} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">{children}</div>
      </div>
    )
  return <div data-slot="dialog-header" className={cn('flex flex-col gap-1 pr-8 text-left', className)} {...props}>{children}</div>
}

/** Pie: botones a la derecha en el PC; apilados y más altos en el teléfono. `sticky` lo fija abajo al hacer scroll. */
export function DialogFooter({ className, sticky = false, ...props }: ComponentProps<'div'> & { sticky?: boolean }) {
  return (
    <div
      data-slot="dialog-footer"
      data-sticky={sticky || undefined}
      className={cn(
        '-mx-[max(1.125rem,env(safe-area-inset-left))] mt-1 flex flex-col-reverse gap-2 border-t border-border px-[max(1.125rem,env(safe-area-inset-left))] pt-3 sm:-mx-[18px] sm:flex-row sm:justify-end sm:px-[18px] max-sm:[&>[data-slot=button]]:h-11',
        // bottom negativo = el relleno inferior del panel: el pie toca el borde aunque el panel tenga relleno.
        sticky &&
          '-mb-[max(1rem,env(safe-area-inset-bottom))] sticky bottom-[calc(-1*max(1rem,env(safe-area-inset-bottom)))] z-10 bg-popover pb-[max(1rem,env(safe-area-inset-bottom))] sm:-bottom-4 sm:-mb-4 sm:pb-4',
        // Con el teclado abierto queda poco alto: botones en fila y más bajos.
        'keyboard:flex-row keyboard:pb-3 keyboard:[&>[data-slot=button]]:h-10 keyboard:[&>[data-slot=button]]:flex-1',
        // Teléfono acostado con teclado: no cabe un pie fijo; se desplaza con el contenido.
        sticky && 'short:keyboard:static short:keyboard:mb-0',
        className,
      )}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn('text-[17px] leading-snug font-semibold', className)} {...props} />
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn('text-[13.5px] leading-relaxed text-muted-foreground max-sm:keyboard:sr-only', className)} {...props} />
}

/** Cuerpo con scroll propio cuando el contenido es largo. */
export function DialogBody({ className, ...props }: ComponentProps<'div'> & { children?: ReactNode }) {
  return <div data-slot="dialog-body" className={cn('flex min-h-0 flex-col gap-4', className)} {...props} />
}
