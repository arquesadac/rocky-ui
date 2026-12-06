import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { cn } from '../lib/cn'
import { fieldBase, invalid } from '../lib/styles'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const pad = (n: number) => String(n).padStart(2, '0')
/** Fecha local "YYYY-MM-DD" (nunca toISOString: daría el día UTC). */
export const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export function parseYmd(v: string | null | undefined): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v ?? '')
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : undefined
}
const shortFmt = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' })
const longFmt = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const rangeFmt = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })

/** Acepta "9", "930", "9:30", "21.15"… y devuelve "HH:mm" o null. */
export function normalizeTime(text: string): string | null {
  const t = text.trim().replace(/[.h]/gi, ':')
  let m: string[] | null = /^(\d{1,2})(?::(\d{1,2}))?$/.exec(t)
  if (!m && /^\d{3,4}$/.test(t)) m = [t, t.slice(0, -2), t.slice(-2)]
  if (!m) return null
  const h = +m[1]
  const min = m[2] === undefined ? 0 : +m[2]
  return h < 24 && min < 60 ? `${pad(h)}:${pad(min)}` : null
}

const triggerCls = cn(
  'flex h-11 w-full items-center gap-2 rounded-lg px-3.5 text-left text-sm md:h-10',
  fieldBase,
  invalid,
  'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 data-[state=open]:border-ring data-[state=open]:ring-[3px] data-[state=open]:ring-ring/35',
)
const chip = 'h-8 rounded-full border border-border px-2.5 text-xs transition-colors hover:border-highlight/50 hover:text-highlight'

export type DatePreset = { label: string; date: () => Date }
const today0 = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const DEFAULT_PRESETS: DatePreset[] = [
  { label: 'Hoy', date: today0 },
  { label: 'Mañana', date: () => addDays(today0(), 1) },
  { label: 'Próx. lunes', date: () => addDays(today0(), ((8 - today0().getDay()) % 7) || 7) },
]
const PRESET_TIMES = ['09:00', '12:00', '15:00', '18:00', '21:00']

/**
 * Fecha (y hora opcional) con atajos, como en Rocky. Valor en texto local, igual que <input type="date">:
 * "YYYY-MM-DD" o, con withTime, "YYYY-MM-DDTHH:mm". Cadena vacía = sin fecha.
 */
export function DatePicker({
  value,
  onValueChange,
  withTime = false,
  defaultTime = '09:00',
  presets = DEFAULT_PRESETS,
  clearable = true,
  placeholder = 'Sin fecha',
  disabled,
  id,
  className,
  label = 'Fecha',
  ...aria
}: {
  value: string
  onValueChange: (v: string) => void
  withTime?: boolean
  defaultTime?: string
  presets?: DatePreset[]
  clearable?: boolean
  placeholder?: string
  disabled?: boolean
  id?: string
  className?: string
  label?: string
  'aria-invalid'?: boolean
}) {
  const [open, setOpen] = useState(false)
  const date = parseYmd(value)
  const time = /T(\d{2}:\d{2})/.exec(value)?.[1] ?? defaultTime
  const [timeText, setTimeText] = useState(time)
  const [month, setMonth] = useState<Date>(date ?? today0())
  useEffect(() => setTimeText(time), [time])
  useEffect(() => {
    if (open) setMonth(date ?? today0())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const emit = (d: Date, t = time) => onValueChange(withTime ? `${toYmd(d)}T${t}` : toYmd(d))
  const pick = (d: Date) => {
    emit(d)
    setMonth(d)
    if (!withTime) setOpen(false)
  }
  const commitTime = (text = timeText) => {
    const t = normalizeTime(text)
    if (!t) return setTimeText(time)
    setTimeText(t)
    emit(date ?? today0(), t)
  }
  const display = date ? `${shortFmt.format(date).replace('.', '')}${withTime ? ` · ${time}` : ''}` : placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          data-slot="date-picker-trigger"
          aria-label={date ? `${label}: ${longFmt.format(date)}${withTime ? `, ${time}` : ''}` : `${label}: sin fecha`}
          className={cn(triggerCls, className)}
          {...aria}
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className={cn('min-w-0 flex-1 truncate first-letter:uppercase', !date && 'text-muted-foreground')}>{display}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <div className="flex flex-col gap-2">
          {(presets.length > 0 || clearable) && (
            <div className="flex flex-wrap gap-1">
              {presets.map((p) => (
                <button key={p.label} type="button" className={chip} onClick={() => pick(p.date())}>
                  {p.label}
                </button>
              ))}
              {clearable && date && (
                <button
                  type="button"
                  className={cn(chip, 'text-muted-foreground')}
                  onClick={() => {
                    onValueChange('')
                    setOpen(false)
                  }}
                >
                  Sin fecha
                </button>
              )}
            </div>
          )}
          <Calendar mode="single" selected={date} onSelect={(d) => d && pick(d)} month={month} onMonthChange={setMonth} className="p-0" />
          {withTime && (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              <div className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  value={timeText}
                  onChange={(e) => setTimeText(e.target.value)}
                  onBlur={() => commitTime()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      commitTime()
                    }
                  }}
                  inputMode="numeric"
                  maxLength={5}
                  aria-label="Hora (HH:MM)"
                  className="h-9 w-20 rounded-lg border border-border bg-field px-2.5 text-center font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35"
                />
                <div className="flex flex-1 flex-wrap justify-end gap-1">
                  {PRESET_TIMES.map((t) => (
                    <button key={t} type="button" onClick={() => commitTime(t)} className={cn('h-7 rounded-md px-1.5 font-mono text-[11px] transition-colors hover:bg-accent', t === time ? 'text-highlight' : 'text-muted-foreground')}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Listo
              </button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Rango de fechas con dos meses en el PC. */
export function DateRangePicker({ value, onValueChange, placeholder = 'Elegir rango', className, id, numberOfMonths = 2 }: { value: DateRange | undefined; onValueChange: (r: DateRange | undefined) => void; placeholder?: ReactNode; className?: string; id?: string; numberOfMonths?: number }) {
  const display = value?.from ? (value.to ? `${rangeFmt.format(value.from)} – ${rangeFmt.format(value.to)}` : rangeFmt.format(value.from)) : null
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button id={id} type="button" data-slot="date-range-trigger" className={cn(triggerCls, className)}>
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className={cn('min-w-0 flex-1 truncate', !display && 'text-muted-foreground')}>{display ?? placeholder}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="range" selected={value} onSelect={onValueChange} numberOfMonths={numberOfMonths} defaultMonth={value?.from} />
      </PopoverContent>
    </Popover>
  )
}

/** Solo hora: dos columnas (horas y minutos de 5 en 5). Valor "HH:mm". */
export function TimePicker({ value, onValueChange, id, className, label = 'Hora', disabled, step = 5 }: { value: string; onValueChange: (v: string) => void; id?: string; className?: string; label?: string; disabled?: boolean; step?: number }) {
  const [open, setOpen] = useState(false)
  const [h, m] = (value || '09:00').split(':').map(Number)
  const minutes = useMemo(() => [...new Set([...Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step), m])].sort((a, b) => a - b), [m, step])
  const item = (selected: boolean) => cn('h-9 w-full shrink-0 rounded-lg font-mono text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50', selected ? 'bg-primary font-medium text-primary-foreground' : 'hover:bg-accent')
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button id={id} type="button" disabled={disabled} aria-label={`${label}: ${value || 'sin hora'}`} className={cn(triggerCls, 'w-32 font-mono', className)}>
          <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="flex-1">{value || '--:--'}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-44 p-2"
        align="start"
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          requestAnimationFrame(() => document.querySelectorAll('[data-slot=time-picker] [aria-selected=true]').forEach((el) => el.scrollIntoView({ block: 'center' })))
        }}
      >
        <div data-slot="time-picker" className="grid grid-cols-2 gap-1">
          <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto pr-1" role="listbox" aria-label="Hora">
            {Array.from({ length: 24 }, (_, i) => (
              <button key={i} type="button" role="option" aria-selected={i === h} className={item(i === h)} onClick={() => onValueChange(`${pad(i)}:${pad(m)}`)}>
                {pad(i)}
              </button>
            ))}
          </div>
          <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto pr-1" role="listbox" aria-label="Minutos">
            {minutes.map((i) => (
              <button
                key={i}
                type="button"
                role="option"
                aria-selected={i === m}
                className={item(i === m)}
                onClick={() => {
                  onValueChange(`${pad(h)}:${pad(i)}`)
                  setOpen(false)
                }}
              >
                :{pad(i)}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
