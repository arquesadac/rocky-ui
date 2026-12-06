import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { X, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'
import { IconTile } from './display'

// Relleno lateral que respeta la muesca con el teléfono en horizontal.
const SIDES = 'pl-[max(1.125rem,env(safe-area-inset-left))] pr-[max(1.125rem,env(safe-area-inset-right))] sm:px-[18px]'
const SIZES = { sm: 'sm:max-w-sm', md: 'sm:max-w-[420px]', lg: 'sm:max-w-xl', xl: 'sm:max-w-3xl' }

export type DialogProps = {
  open: boolean
  onClose?: () => void
  title?: ReactNode
  description?: ReactNode
  /** Icono en recuadro a la izquierda del título. */
  icon?: LucideIcon
  tone?: 'accent' | 'danger'
  footer?: ReactNode
  size?: keyof typeof SIZES
  className?: string
  children?: ReactNode
}

/**
 * Diálogo sobre <dialog> nativo: atrapa el foco, cierra con Esc y con clic fuera y devuelve el foco.
 * Teléfono: hoja que sale desde abajo. PC: panel centrado de 18 px de radio.
 */
export function Dialog({ open, onClose, title, description, icon, tone = 'accent', footer, size = 'md', className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Esc dispara "cancel": se cierra por el estado de React, no por el navegador.
    const cancel = (e: Event) => {
      e.preventDefault()
      closeRef.current?.()
    }
    el.addEventListener('cancel', cancel)
    return () => el.removeEventListener('cancel', cancel)
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
      className={cn('rk-dialog m-0 mt-auto max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-foreground', 'sm:m-auto sm:w-[calc(100%-2rem)]', SIZES[size])}
    >
      {open && (
        <div
          className={cn(
            'flex max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] flex-col overflow-hidden rounded-t-[20px] border border-border bg-popover text-popover-foreground shadow-panel sm:max-h-[85dvh] sm:rounded-panel',
            className,
          )}
        >
          {(title || onClose) && (
            <div className={cn('flex items-start gap-3 pb-2 pt-[18px]', SIDES)}>
              {icon && <IconTile icon={icon} tone={tone} size="lg" />}
              <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
                {title && (
                  <h2 id={titleId} className="text-[17px] font-semibold leading-snug">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="text-[13.5px] leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
              {onClose && (
                <Button size="icon-sm" variant="ghost" className="-mr-1.5 -mt-1 text-muted-foreground" onClick={onClose} aria-label="Cerrar">
                  <X />
                </Button>
              )}
            </div>
          )}
          {children && (
            <div
              className={cn(
                'min-h-0 flex-1 overflow-y-auto pt-2',
                SIDES,
                footer ? 'pb-3.5' : 'pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-4',
                'has-[[data-dialog-actions]]:pb-0 sm:has-[[data-dialog-actions]]:pb-0',
              )}
            >
              {children}
            </div>
          )}
          {footer && <DialogFooter>{footer}</DialogFooter>}
        </div>
      )}
    </dialog>
  )
}

/** Pie de diálogo: botones a la derecha en el PC, apilados (y más altos) en el teléfono. */
export function DialogFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col-reverse gap-2 border-t border-border pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:flex-row sm:justify-end sm:pb-4 max-sm:[&>button]:h-11', SIDES, className)}>
      {children}
    </div>
  )
}

/**
 * Botones al final de un formulario dentro de <Dialog>: quedan fijos abajo aunque el formulario sea más alto
 * que la pantalla.
 */
export function DialogActions({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      data-dialog-actions=""
      className={cn(
        'sticky bottom-0 z-10 mt-3 flex flex-col-reverse gap-2 border-t border-border bg-popover pt-3 sm:flex-row sm:justify-end max-sm:[&>button]:h-11',
        'pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-4',
        '-ml-[max(1.125rem,env(safe-area-inset-left))] -mr-[max(1.125rem,env(safe-area-inset-right))] sm:-mx-[18px]',
        SIDES,
        className,
      )}
    >
      {children}
    </div>
  )
}

// ── Confirmaciones ────────────────────────────────────────────────────────────
type ConfirmOptions = {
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

/** Proveedor único de confirmaciones: `if (await confirm({ title: '¿Borrar…?', danger: true })) …` */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null)
  const confirm = useCallback<ConfirmFn>((opts) => new Promise((resolve) => setState({ ...opts, resolve })), [])
  const finish = (v: boolean) => {
    state?.resolve(v)
    setState(null)
  }
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog
        open={!!state}
        onClose={() => finish(false)}
        title={state?.title}
        description={state?.description}
        icon={state?.icon}
        tone={state?.danger ? 'danger' : 'accent'}
        size="sm"
        footer={
          <>
            <Button variant="outline" autoFocus={!!state?.danger} onClick={() => finish(false)}>
              {state?.cancelLabel ?? 'Cancelar'}
            </Button>
            <Button variant={state?.danger ? 'destructive' : 'primary'} autoFocus={!state?.danger} onClick={() => finish(true)}>
              {state?.confirmLabel ?? 'Aceptar'}
            </Button>
          </>
        }
      >
        {state?.body}
      </Dialog>
    </ConfirmContext.Provider>
  )
}

export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext)
  // Sin proveedor: se cae al confirm del navegador antes que borrar sin preguntar.
  return confirm ?? (async ({ title }) => window.confirm(typeof title === 'string' ? title : '¿Continuar?'))
}
