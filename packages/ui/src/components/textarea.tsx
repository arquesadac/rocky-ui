import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'
import { fieldBase, focusRing, invalid } from '../lib/styles'

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={cn('flex field-sizing-content min-h-20 w-full rounded-lg px-3.5 py-2.5', fieldBase, focusRing, invalid, className)} {...props} />
}
