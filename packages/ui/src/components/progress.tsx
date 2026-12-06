import type { ComponentProps } from 'react'
import { Progress as ProgressPrimitive } from 'radix-ui'
import { cn } from '../lib/cn'

export function Progress({ className, value, tone = 'highlight', ...props }: ComponentProps<typeof ProgressPrimitive.Root> & { tone?: 'highlight' | 'warning' | 'destructive' | 'primary' }) {
  return (
    <ProgressPrimitive.Root data-slot="progress" className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-border', className)} value={value} {...props}>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn('h-full w-full flex-1 rounded-full transition-transform', tone === 'highlight' && 'bg-highlight', tone === 'warning' && 'bg-warning', tone === 'destructive' && 'bg-destructive', tone === 'primary' && 'bg-primary')}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}
