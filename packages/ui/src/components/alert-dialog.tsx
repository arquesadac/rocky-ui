import { createContext, useCallback, useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { AlertDialog as AlertDialogPrimitive } from 'radix-ui'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { revealFocusedField, useKeyboardInset } from '../hooks/use-keyboard-inset'
import { buttonVariants } from './button'
import { dialogPanel, overlayClass } from './dialog'
import { IconTile } from '../rocky/icon-tile'

export const AlertDialog = (props: ComponentProps<typeof AlertDialogPrimitive.Root>) => <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
export const AlertDialogTrigger = (props: ComponentProps<typeof AlertDialogPrimitive.Trigger>) => <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
export const AlertDialogPortal = (props: ComponentProps<typeof AlertDialogPrimitive.Portal>) => <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />

export function AlertDialogOverlay({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return <AlertDialogPrimitive.Overlay data-slot="alert-dialog-overlay" className={cn(overlayClass, className)} {...props} />
}

export function AlertDialogContent({ className, onFocusCapture, ...props }: ComponentProps<typeof AlertDialogPrimitive.Content>) {
  useKeyboardInset()
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(dialogPanel, 'sm:max-w-sm', className)}
        onFocusCapture={(e) => {
          revealFocusedField(e)
          onFocusCapture?.(e)
        }}
        {...props}
      />
    </AlertDialogPortal>
  )
}

export function AlertDialogHeader({ className, icon, tone = 'highlight', children, ...props }: ComponentProps<'div'> & { icon?: LucideIcon; tone?: 'highlight' | 'destructive' | 'warning' }) {
  return (
    <div data-slot="alert-dialog-header" className={cn('flex items-start gap-3', className)} {...props}>
      {icon && <IconTile icon={icon} tone={tone} size="lg" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">{children}</div>
    </div>
  )
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        '-mx-[max(1.125rem,env(safe-area-inset-left))] mt-1 flex flex-col-reverse gap-2 border-t border-border px-[max(1.125rem,env(safe-area-inset-left))] pt-3 sm:-mx-[18px] sm:flex-row sm:justify-end sm:px-[18px] max-sm:[&>button]:h-11',
        'keyboard:flex-row keyboard:[&>button]:h-10 keyboard:[&>button]:flex-1',
        className,
      )}
      {...props}
    />
  )
}

export function AlertDialogTitle({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn('text-[17px] leading-snug font-semibold', className)} {...props} />
}

export function AlertDialogDescription({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn('text-[13.5px] leading-relaxed text-muted-foreground max-sm:keyboard:sr-only', className)} {...props} />
}

export function AlertDialogAction({ className, variant = 'default', ...props }: ComponentProps<typeof AlertDialogPrimitive.Action> & { variant?: 'default' | 'destructive' }) {
  return <AlertDialogPrimitive.Action className={cn(buttonVariants({ variant }), className)} {...props} />
}

export function AlertDialogCancel({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return <AlertDialogPrimitive.Cancel className={cn(buttonVariants({ variant: 'outline' }), className)} {...props} />
}

// ── Confirmaciones con promesa ────────────────────────────────────────────────
export type ConfirmOptions = {
  title: ReactNode
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  icon?: LucideIcon
  /** Contenido extra (p. ej. la fila que se va a borrar). */
  body?: ReactNode
}
type ConfirmFn = (o: ConfirmOptions) => Promise<boolean>
const ConfirmContext = createContext<ConfirmFn | null>(null)

/** Un solo proveedor para toda la app: `if (await confirm({ title: 'Eliminar…', danger: true })) …` */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null)
  const [open, setOpen] = useState(false)
  const confirm = useCallback<ConfirmFn>(
    (opts) =>
      new Promise((resolve) => {
        setState({ ...opts, resolve })
        setOpen(true)
      }),
    [],
  )
  const finish = (v: boolean) => {
    state?.resolve(v)
    setOpen(false)
  }
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AlertDialog open={open} onOpenChange={(o) => !o && finish(false)}>
        <AlertDialogContent>
          <AlertDialogHeader icon={state?.icon} tone={state?.danger ? 'destructive' : 'highlight'}>
            <AlertDialogTitle>{state?.title}</AlertDialogTitle>
            {state?.description && <AlertDialogDescription>{state.description}</AlertDialogDescription>}
          </AlertDialogHeader>
          {state?.body}
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => finish(false)}>{state?.cancelLabel ?? 'Cancelar'}</AlertDialogCancel>
            <AlertDialogAction variant={state?.danger ? 'destructive' : 'default'} onClick={() => finish(true)}>
              {state?.confirmLabel ?? 'Aceptar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmContext.Provider>
  )
}

export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm necesita <ConfirmProvider>')
  return confirm
}
