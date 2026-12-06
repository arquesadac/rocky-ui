import type { ComponentProps } from 'react'
import { Progress as ProgressPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'

export function Progress({ className, value: raw, max = 100, tone = 'highlight', ...props }: ComponentProps<typeof ProgressPrimitive.Root> & { tone?: 'highlight' | 'warning' | 'destructive' | 'primary' }) {
  // Radix rechaza valores fuera de [0, max] (p. ej. -0.01 por redondeo de un temporizador): se acotan.
  const value = raw == null ? raw : Math.min(max, Math.max(0, raw))
  return (
    <ProgressPrimitive.Root data-slot="progress" className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-border', className)} value={value} max={max} {...props}>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn('h-full w-full flex-1 rounded-full transition-transform', tone === 'highlight' && 'bg-highlight', tone === 'warning' && 'bg-warning', tone === 'destructive' && 'bg-destructive', tone === 'primary' && 'bg-primary')}
        style={{ transform: `translateX(-${100 - ((value || 0) / max) * 100}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}
