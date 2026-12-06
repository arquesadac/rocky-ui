import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../lib/cn'
import { useAnchor } from '../lib/useAnchor'
import { Input } from './input'
import { Popover } from './popover'

export type SelectOption<T extends string | number> = { value: T; label: string; hint?: string }

const triggerCls =
  'flex w-full items-center gap-2 rounded-control border border-border bg-input px-3.5 text-left transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:shadow-focus focus-visible:outline-none disabled:opacity-50'

/** Lista desplegable propia (reemplaza al <select> del sistema). Teclado: flechas, Inicio/Fin, Enter, Esc y escribir para saltar. */
export function Select<T extends string | number>({
  value,
  onValueChange,
  options,
  placeholder = 'Elegir…',
  id,
  disabled,
  className,
  size = 'md',
  align = 'start',
  ...aria
}: {
  value: T | null
  onValueChange: (v: T) => void
  options: SelectOption<T>[]
  placeholder?: string
  id?: string
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
  align?: 'start' | 'end'
  'aria-label'?: string
  'aria-describedby'?: string
}) {
  const [open, setOpen] = useState(false)
  const [btn, btnRef] = useAnchor<HTMLButtonElement>()
  const list = useRef<HTMLDivElement>(null)
  const listId = useId()
  const typed = useRef({ text: '', at: 0 })
  const current = options.find((o) => o.value === value)

  function show() {
    if (disabled) return
    setOpen(true)
    requestAnimationFrame(() => {
      const items = [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
      ;(items.find((el) => el.getAttribute('aria-selected') === 'true') ?? items[0])?.focus()
    })
  }

  function pick(v: T) {
    onValueChange(v)
    setOpen(false)
    btn?.focus()
  }

  function onListKey(e: KeyboardEvent) {
    const items = [...list.current!.querySelectorAll<HTMLElement>('[role="option"]')]
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      items[e.key === 'ArrowDown' ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, 0)]?.focus()
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      items[e.key === 'Home' ? 0 : items.length - 1]?.focus()
    } else if (e.key === 'Tab') setOpen(false)
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now }
      items.find((el) => el.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus()
    }
  }

  return (
    <>
      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
            e.preventDefault()
            show()
          }
        }}
        className={cn(triggerCls, size === 'sm' ? 'h-9' : 'h-11', open && 'border-ring shadow-focus', className)}
        {...aria}
      >
        <span className={cn('min-w-0 flex-1 truncate', !current && 'text-muted-foreground')}>{current?.label ?? placeholder}</span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <Popover open={open} anchor={btn} onClose={() => setOpen(false)} matchWidth align={align} role="presentation" className="max-h-72">
        <div ref={list} id={listId} role="listbox" aria-label={aria['aria-label']} onKeyDown={onListKey} className="flex flex-col">
          {options.map((o) => {
            const selected = o.value === value
            return (
              <button
                key={String(o.value)}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => pick(o.value)}
                className={cn('flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-hover focus-visible:bg-hover lg:min-h-9', selected && 'text-accent')}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{o.label}</span>
                  {o.hint && <span className="truncate text-[11px] text-muted-foreground">{o.hint}</span>}
                </span>
                <Check className={cn('size-4 shrink-0', selected ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </Popover>
    </>
  )
}

/** Campo de texto con sugerencias: se puede escribir algo nuevo o elegir una. */
export function Combobox({
  value,
  onValueChange,
  options,
  id,
  placeholder,
  maxLength,
  ...aria
}: {
  value: string
  onValueChange: (v: string) => void
  options: string[]
  id?: string
  placeholder?: string
  maxLength?: number
  'aria-label'?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [input, inputRef] = useAnchor<HTMLInputElement>()
  const listId = useId()
  const q = value.trim().toLowerCase()
  const shown = options.filter((o) => o.toLowerCase() !== q && (!q || o.toLowerCase().includes(q))).slice(0, 8)
  const visible = open && shown.length > 0

  function pick(v: string) {
    onValueChange(v)
    setOpen(false)
    setActive(-1)
  }

  return (
    <>
      <Input
        ref={inputRef}
        id={id}
        value={value}
        onChange={(e) => {
          onValueChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!visible) return
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((i) => (e.key === 'ArrowDown' ? Math.min(i + 1, shown.length - 1) : Math.max(i - 1, -1)))
          } else if (e.key === 'Enter' && active >= 0) {
            e.preventDefault()
            pick(shown[active])
          } else if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            setOpen(false)
          }
        }}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        {...aria}
      />
      <Popover open={visible} anchor={input} onClose={() => setOpen(false)} matchWidth role="presentation" className="max-h-64">
        <div id={listId} role="listbox" className="flex flex-col">
          {shown.map((o, i) => (
            <button
              key={o}
              id={`${listId}-${i}`}
              type="button"
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(o)}
              className={cn('flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm transition-colors hover:bg-hover lg:min-h-9', i === active && 'bg-hover')}
            >
              {o}
            </button>
          ))}
        </div>
      </Popover>
    </>
  )
}
