import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

export type SegmentedOption<T extends string> = { value: T; label: ReactNode; icon?: LucideIcon; disabled?: boolean }

/**
 * Control segmentado (radiogroup con flechas). look="inset": canal hundido (formularios, SecureVault);
 * look="pill": crema sobre tinta, redondo (cambiar de vista o tema, Rocky).
 */
export function Segmented<T extends string>({
  value,
  options,
  onValueChange,
  look = 'inset',
  size = 'default',
  className,
  ...aria
}: {
  value: T
  options: SegmentedOption<T>[]
  onValueChange: (v: T) => void
  look?: 'inset' | 'pill'
  size?: 'sm' | 'default'
  className?: string
  'aria-label': string
}) {
  const ref = useRef<HTMLDivElement>(null)
  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const enabled = options.filter((o) => !o.disabled)
    const i = enabled.findIndex((o) => o.value === value)
    onValueChange(enabled[(i + step + enabled.length) % enabled.length].value)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
  }
  const pill = look === 'pill'
  return (
    <div
      ref={ref}
      role="radiogroup"
      data-slot="segmented"
      onKeyDown={onKeyDown}
      className={cn('flex flex-wrap gap-1 border border-border', pill ? 'rounded-full bg-accent p-1' : 'min-h-11 rounded-[11px] bg-field p-[3px] md:min-h-10', className)}
      {...aria}
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={o.disabled}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            className={cn(
              'inline-flex min-w-fit flex-1 items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 [&_svg]:shrink-0',
              pill ? (size === 'sm' ? 'h-8 rounded-full px-3 text-[13px] [&_svg]:size-3.5' : 'h-9 rounded-full px-3.5 text-sm [&_svg]:size-4') : 'rounded-lg px-2.5 py-1.5 text-[12.5px] [&_svg]:size-3.5',
              on ? (pill ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground shadow-[0_0_0_1px_var(--border-strong)]') : 'text-foreground-2 hover:text-foreground',
            )}
          >
            {o.icon && <o.icon aria-hidden="true" />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Atajos en fila (30/90/180 días, Hoy/Mañana). El activo va en verde. */
export function ChipGroup<T extends string>({
  value,
  options,
  onValueChange,
  className,
  ...aria
}: {
  value: T | null
  options: SegmentedOption<T>[]
  onValueChange: (v: T) => void
  className?: string
  'aria-label': string
}) {
  return (
    <div role="radiogroup" data-slot="chip-group" className={cn('flex flex-wrap gap-1.5', className)} {...aria}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={o.disabled}
            onClick={() => onValueChange(o.value)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 [&_svg]:size-3.5',
              on ? 'border-highlight/50 bg-highlight/14 text-highlight' : 'border-border text-foreground-2 hover:border-highlight/50 hover:text-highlight',
            )}
          >
            {o.icon && <o.icon aria-hidden="true" />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
