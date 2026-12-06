import type { ComponentProps } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../lib/cn'

export function Spinner({ className, ...props }: ComponentProps<'svg'>) {
  return <Loader2 role="status" aria-label="Cargando" className={cn('size-4 animate-spin text-muted-foreground', className)} {...props} />
}
