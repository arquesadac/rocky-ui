import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '../lib/cn'
import { fieldBase, invalid } from '../lib/styles'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command'
import { Input } from './input'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from './popover'

export type ComboboxOption = { value: string; label: string; hint?: string; icon?: ReactNode; keywords?: string[] }

/** Lista desplegable con búsqueda (Popover + Command). Para uno o varios valores. */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = 'Elegir…',
  searchPlaceholder = 'Buscar…',
  emptyText = 'Sin resultados.',
  className,
  disabled,
  id,
  ...aria
}: {
  options: ComboboxOption[]
  value: string | null
  onValueChange: (v: string | null) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  className?: string
  disabled?: boolean
  id?: string
  'aria-label'?: string
  'aria-invalid'?: boolean
}) {
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          data-slot="combobox-trigger"
          className={cn(
            'flex h-11 w-full items-center justify-between gap-2 rounded-lg px-3.5 text-left text-sm md:h-10',
            fieldBase,
            invalid,
            'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 data-[state=open]:border-ring data-[state=open]:ring-[3px] data-[state=open]:ring-ring/35',
            className,
          )}
          {...aria}
        >
          <span className={cn('flex min-w-0 items-center gap-2 truncate', !current && 'text-muted-foreground')}>
            {current?.icon}
            {current?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-56 p-0" align="start">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.value}
                  keywords={[o.label, ...(o.keywords ?? [])]}
                  onSelect={(v) => {
                    onValueChange(v === value ? null : v)
                    setOpen(false)
                  }}
                  className={cn(o.value === value && 'text-highlight')}
                >
                  {o.icon}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{o.label}</span>
                    {o.hint && <span className="truncate text-[11px] text-muted-foreground">{o.hint}</span>}
                  </span>
                  <Check className={cn('size-4 !text-highlight', o.value === value ? 'opacity-100' : 'opacity-0')} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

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
