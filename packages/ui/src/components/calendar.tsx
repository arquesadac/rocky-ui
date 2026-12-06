import { useEffect, useRef, type ComponentProps } from 'react'
import { DayPicker, getDefaultClassNames, type DayButton } from 'react-day-picker'
import { es } from 'react-day-picker/locale'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button, buttonVariants } from './button'

/**
 * Calendario (react-day-picker) en español, lunes primero. Día elegido en crema sobre tinta,
 * hoy marcado en verde. Admite single, multiple y range.
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  formatters,
  components,
  locale = es,
  ...props
}: ComponentProps<typeof DayPicker> & { buttonVariant?: ComponentProps<typeof Button>['variant'] }) {
  const d = getDefaultClassNames()
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      locale={locale}
      className={cn('group/calendar bg-transparent p-3 [--cell-size:--spacing(9)] [[data-slot=popover-content]_&]:bg-transparent', className)}
      captionLayout={captionLayout}
      formatters={{ formatMonthDropdown: (date) => date.toLocaleString('es', { month: 'short' }), ...formatters }}
      classNames={{
        root: cn('w-fit', d.root),
        months: cn('relative flex flex-col gap-4 md:flex-row', d.months),
        month: cn('flex w-full flex-col gap-4', d.month),
        nav: cn('absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1', d.nav),
        button_previous: cn(buttonVariants({ variant: buttonVariant, size: 'icon-sm', shape: 'pill' }), 'size-(--cell-size) p-0 select-none aria-disabled:opacity-50', d.button_previous),
        button_next: cn(buttonVariants({ variant: buttonVariant, size: 'icon-sm', shape: 'pill' }), 'size-(--cell-size) p-0 select-none aria-disabled:opacity-50', d.button_next),
        month_caption: cn('flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)', d.month_caption),
        dropdowns: cn('flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium', d.dropdowns),
        dropdown_root: cn('relative rounded-lg border border-border bg-field has-focus:border-ring has-focus:ring-[3px] has-focus:ring-ring/35', d.dropdown_root),
        dropdown: cn('absolute inset-0 bg-popover opacity-0', d.dropdown),
        caption_label: cn('font-medium select-none first-letter:uppercase', captionLayout === 'label' ? 'text-sm' : 'flex h-8 items-center gap-1 rounded-md pr-1 pl-2 text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground', d.caption_label),
        month_grid: cn('w-full border-collapse', d.month_grid),
        weekdays: cn('flex', d.weekdays),
        weekday: cn('flex-1 rounded-md pb-1 font-mono text-[10px] font-normal text-muted-foreground uppercase select-none', d.weekday),
        week: cn('mt-0.5 flex w-full', d.week),
        week_number_header: cn('w-(--cell-size) select-none', d.week_number_header),
        week_number: cn('font-mono text-[10px] text-muted-foreground select-none', d.week_number),
        day: cn('group/day relative aspect-square h-full w-full p-0 text-center select-none [&:first-child[data-selected=true]_button]:rounded-l-lg [&:last-child[data-selected=true]_button]:rounded-r-lg', d.day),
        range_start: cn('rounded-l-lg bg-accent', d.range_start),
        range_middle: cn('rounded-none', d.range_middle),
        range_end: cn('rounded-r-lg bg-accent', d.range_end),
        today: cn('rounded-lg text-highlight data-[selected=true]:rounded-none', d.today),
        outside: cn('text-muted-foreground/50 aria-selected:text-muted-foreground', d.outside),
        disabled: cn('text-muted-foreground opacity-50', d.disabled),
        hidden: cn('invisible', d.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />,
        Chevron: ({ className, orientation, ...props }) =>
          orientation === 'left' ? <ChevronLeft className={cn('size-4', className)} {...props} /> : orientation === 'right' ? <ChevronRight className={cn('size-4', className)} {...props} /> : <ChevronDown className={cn('size-4', className)} {...props} />,
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => (
          <td {...props}>
            <div className="flex size-(--cell-size) items-center justify-center text-center">{children}</div>
          </td>
        ),
        ...components,
      }}
      {...props}
    />
  )
}

export function CalendarDayButton({ className, day, modifiers, ...props }: ComponentProps<typeof DayButton>) {
  const d = getDefaultClassNames()
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-today={modifiers.today}
      className={cn(
        'flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 rounded-lg text-sm leading-none font-normal tabular-nums text-foreground active:scale-100',
        'data-[today=true]:text-highlight data-[today=true]:ring-1 data-[today=true]:ring-highlight/50',
        'data-[selected-single=true]:bg-primary data-[selected-single=true]:font-medium data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:ring-0',
        'data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-foreground',
        'data-[range-start=true]:rounded-lg data-[range-start=true]:rounded-r-lg data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground',
        'data-[range-end=true]:rounded-lg data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground',
        'group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50',
        '[&>span]:text-[11px] [&>span]:opacity-70',
        d.day,
        className,
      )}
      {...props}
    />
  )
}
