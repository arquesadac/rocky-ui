import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

/** Interruptor accesible: verde cuando está activo. */
export function Switch({
  checked,
  onCheckedChange,
  disabled,
  id,
  className,
  ...aria
}: {
  checked: boolean
  onCheckedChange: (v: boolean) => void
  disabled?: boolean
  id?: string
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50', checked ? 'bg-accent' : 'bg-border-strong', className)}
      {...aria}
    >
      <span className={cn('absolute top-0.5 size-4 rounded-full transition-[left,background-color]', checked ? 'left-[18px] bg-accent-foreground' : 'left-0.5 bg-foreground')} />
    </button>
  )
}

export type SegmentedOption<T extends string> = { value: T; label: ReactNode; icon?: LucideIcon }

/**
 * Control segmentado (radiogroup con flechas).
 * look="inset": pastilla del fondo sobre canal hundido (formularios).
 * look="pill": crema sobre tinta, redondo (cambiar de vista en una cabecera).
 */
export function Segmented<T extends string>({
  value,
  options,
  onValueChange,
  look = 'inset',
  className,
  ...aria
}: {
  value: T
  options: SegmentedOption<T>[]
  onValueChange: (v: T) => void
  look?: 'inset' | 'pill'
  className?: string
  'aria-label': string
}) {
  const ref = useRef<HTMLDivElement>(null)
  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const i = options.findIndex((o) => o.value === value)
    const next = options[(i + step + options.length) % options.length]
    onValueChange(next.value)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
  }
  const pill = look === 'pill'
  return (
    <div
      ref={ref}
      role="radiogroup"
      onKeyDown={onKeyDown}
      className={cn('flex flex-wrap gap-1 border border-border', pill ? 'rounded-full bg-hover p-1' : 'rounded-[11px] bg-input p-[3px]', className)}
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
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            className={cn(
              'inline-flex min-w-fit flex-1 items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0',
              pill ? 'h-9 rounded-full px-3.5 text-sm' : 'rounded-lg px-2.5 py-1.5 text-[12.5px]',
              on
                ? pill
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background text-foreground shadow-[0_0_0_1px_var(--rk-border-strong)]'
                : 'text-foreground-2 hover:text-foreground',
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

/** Fila de atajos tipo chip (30/90/180 días, Hoy/Mañana). El activo va en verde. */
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
    <div role="radiogroup" className={cn('flex flex-wrap gap-1.5', className)} {...aria}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onValueChange(o.value)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors [&_svg]:size-3.5',
              on ? 'border-accent/50 bg-accent/14 text-accent' : 'border-border text-foreground-2 hover:border-accent/50 hover:text-accent',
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

/** Casilla con texto. La casilla toma el estilo del tema (base). */
export function Checkbox({ label, description, className, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode; description?: ReactNode }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5 text-[13.5px] text-foreground-2', className)}>
      <input type="checkbox" className="mt-px" {...props} />
      <span className="min-w-0">
        {label}
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
    </label>
  )
}

/** Deslizador con el estilo del tema. */
export function Slider({ className, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return <input type="range" className={cn('rk-range w-full', className)} {...props} />
}
