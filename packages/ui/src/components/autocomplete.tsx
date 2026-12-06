import { useId, useState, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn'
import { Input } from './input'
import { Popover, PopoverAnchor, PopoverContent } from './popover'

/** Campo de texto libre con sugerencias: se puede escribir algo nuevo o elegir una (como en Rocky). */
export function Autocomplete({
  value,
  onValueChange,
  options,
  id,
  placeholder,
  maxLength,
  className,
  ...aria
}: {
  value: string
  onValueChange: (v: string) => void
  options: string[]
  id?: string
  placeholder?: string
  maxLength?: number
  className?: string
  'aria-label'?: string
  'aria-invalid'?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()
  const q = value.trim().toLowerCase()
  const shown = options.filter((o) => o.toLowerCase() !== q && (!q || o.toLowerCase().includes(q))).slice(0, 8)
  const visible = open && shown.length > 0

  function pick(v: string) {
    onValueChange(v)
    setOpen(false)
    setActive(-1)
  }

  function onKeyDown(e: KeyboardEvent) {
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
  }

  return (
    <Popover open={visible} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <Input
          id={id}
          value={value}
          className={className}
          onChange={(e) => {
            onValueChange(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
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
      </PopoverAnchor>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-48 p-1" onOpenAutoFocus={(e) => e.preventDefault()} onCloseAutoFocus={(e) => e.preventDefault()}>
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
              className={cn('flex min-h-10 w-full items-center rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-accent lg:min-h-9', i === active && 'bg-accent')}
            >
              {o}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
