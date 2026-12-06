import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '../lib/cn'

type ToastTone = 'info' | 'success' | 'error'
type ToastItem = { id: number; message: ReactNode; tone: ToastTone; action?: { label: string; onClick: () => void } }
type ToastFn = (message: ReactNode, opts?: { tone?: ToastTone; duration?: number; action?: ToastItem['action'] }) => void

const ToastContext = createContext<ToastFn | null>(null)
const ICON = { info: Info, success: CircleCheck, error: CircleAlert }

/** Avisos breves abajo al centro (teléfono) o abajo a la derecha (PC). Uso: const toast = useToast(); toast('Copiado') */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const next = useRef(0)
  const dismiss = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), [])
  const toast = useCallback<ToastFn>(
    (message, { tone = 'info', duration = 3500, action } = {}) => {
      const id = ++next.current
      setItems((l) => [...l.slice(-2), { id, message, tone, action }])
      window.setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )
  return (
    <ToastContext.Provider value={toast}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6" aria-live="polite">
            {items.map((t) => {
              const Icon = ICON[t.tone]
              return (
                <div key={t.id} className="pointer-events-auto flex w-full max-w-sm animate-rk-rise items-center gap-2.5 rounded-xl border border-border bg-popover py-2.5 pl-3.5 pr-1.5 text-sm text-popover-foreground shadow-panel">
                  <Icon className={cn('size-4 shrink-0', t.tone === 'success' && 'text-accent', t.tone === 'error' && 'text-destructive', t.tone === 'info' && 'text-muted-foreground')} aria-hidden="true" />
                  <span className="min-w-0 flex-1">{t.message}</span>
                  {t.action && (
                    <button type="button" onClick={() => (t.action!.onClick(), dismiss(t.id))} className="h-8 rounded-lg px-2.5 text-[13px] font-medium text-accent hover:bg-accent/10">
                      {t.action.label}
                    </button>
                  )}
                  <button type="button" onClick={() => dismiss(t.id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-hover hover:text-foreground" aria-label="Cerrar aviso">
                    <X className="size-4" />
                  </button>
                </div>
              )
            })}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastFn {
  const t = useContext(ToastContext)
  if (!t) throw new Error('useToast necesita <ToastProvider>')
  return t
}
