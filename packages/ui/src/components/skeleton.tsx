import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="skeleton" className={cn('animate-pulse rounded-lg bg-accent motion-reduce:animate-none', className)} {...props} />
}
