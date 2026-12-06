import type { ComponentProps } from 'react'
import { Toaster as Sonner, toast } from 'sonner'
import { CircleAlert, CircleCheck, Info, Loader2, TriangleAlert } from 'lucide-react'

/**
 * Avisos breves (sonner) con el estilo de Rocky: panel flotante, icono de estado en color y
 * acción en verde. Uso: <Toaster /> una vez y `toast.success('Copiado')`.
 */
export function Toaster({ theme, ...props }: ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      position="bottom-right"
      icons={{
        success: <CircleCheck className="size-4 text-highlight" />,
        info: <Info className="size-4 text-muted-foreground" />,
        warning: <TriangleAlert className="size-4 text-warning" />,
        error: <CircleAlert className="size-4 text-destructive" />,
        loading: <Loader2 className="size-4 animate-spin text-muted-foreground" />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'calc(var(--radius) + 4px)',
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: '!shadow-panel !gap-2.5 !font-sans',
          description: '!text-muted-foreground',
          actionButton: '!bg-highlight/14 !text-highlight !font-medium !rounded-md',
          cancelButton: '!bg-accent !text-foreground-2 !rounded-md',
        },
      }}
      {...props}
    />
  )
}

export { toast }
