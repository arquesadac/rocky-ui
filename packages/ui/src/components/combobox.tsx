import { useState, type ReactNode } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '../lib/cn'
import { fieldBase, invalid } from '../lib/styles'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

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
