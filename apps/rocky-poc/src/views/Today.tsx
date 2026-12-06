import { useState } from 'react'
import { ArrowRight, Pin, Plus, Server, ShieldCheck, Square, Timer } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Eyebrow, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, LiveValue, Progress, Segmented } from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import { PROJECTS, clock, parseLocal, relTime, useRocky, when, type Task } from '../store'
import { IdeaTag } from '../ideas'
import { RichText } from '../ui'
import type { View } from '../App'

function greeting(d: Date) {
  const h = d.getHours()
  return h < 6 ? 'Buenas noches' : h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches'
}
const longDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })

export function Today({ go }: { go: (v: View) => void }) {
  const { tasks, updateTask, addTask, notes, now, inbox, focusWeek } = useRocky()
  const [title, setTitle] = useState('')
  const today = tasks.filter((t) => t.status !== 'done' && (when(t.due, now).today || when(t.due, now).late))
  const doneToday = tasks.filter((t) => t.status === 'done' && when(t.due, now).today)
  const list = [...today, ...doneToday]
  const late = today.filter((t) => when(t.due, now).late).length
  const unread = inbox.filter((i) => !i.read).length
  const cert = tasks.find((t) => t.id === 't1')

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
          <h1 className="text-[28px] leading-tight font-medium tracking-tight lg:text-[44px]">{greeting(new Date(now))}.</h1>
          <p className="text-sm text-muted-foreground first-letter:uppercase lg:text-base">
            {longDate.format(new Date(now))} · {today.length} pendientes{late ? `, ${late} vencida${late > 1 ? 's' : ''}` : ''} · {unread} en la bandeja
          </p>
        </div>
        <div className="flex items-center gap-4">
          <DayRing done={doneToday.length} total={list.length} />
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[22px] leading-none font-medium tabular-nums">
              {Math.floor(focusWeek / 60)} h {focusWeek % 60} min
            </span>
            <span className="text-xs text-muted-foreground">enfoque esta semana</span>
          </div>
          <IdeaTag id="ring" />
        </div>
      </header>

      <DayTimeline tasks={tasks} now={now} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5">
        {/* Rocky dice: la única superficie crema de la app (como en Rocky). */}
        <section className="flex min-w-0 flex-col gap-3 self-start rounded-xl bg-cream p-5 text-ink lg:order-last lg:p-6" aria-label="Rocky dice">
          <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-ink/70 uppercase">
            <span className="size-2 rounded-full bg-ink" /> Rocky dice
          </h2>
          <RichText
            className="text-[15px] leading-relaxed lg:text-[17px] [&_strong]:font-semibold"
            text={`Hoy tienes **${today.length} pendientes**${late ? ` y **${late} vencida**` : ''}. El certificado de *.ejemplo.com vence en 12 días: mejor renovarlo hoy. Servidor bien bien bien. ¿Empiezo modo enfoque, pregunta?`}
          />
          {cert && cert.status !== 'done' && (
            <div className="flex items-center gap-3 rounded-lg bg-ink/6 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-cream">
                <ShieldCheck className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold tracking-[0.08em] text-ink/60 uppercase">Lo más importante</span>
                <span className="block truncate text-sm font-medium">{cert.title}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  updateTask(cert.id, { status: 'done' })
                  toast.success('Hecho. Asombroso.', { action: { label: 'Deshacer', onClick: () => updateTask(cert.id, { status: 'todo' }) } })
                }}
                className="inline-flex h-10 shrink-0 items-center rounded-full bg-ink px-4 text-sm font-medium text-cream hover:bg-ink/90"
              >
                Hecho
              </button>
            </div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => go('chat')} className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-medium text-ink transition-colors hover:bg-ink/8">
              Hablar con Rocky <ArrowRight className="size-4" />
            </button>
            <button type="button" onClick={() => go('tasks')} className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-ink/80 hover:bg-ink/8">
              Ver tareas
            </button>
            <IdeaTag id="cta" className="ml-auto border-ink/20 bg-ink/5 text-ink/70" />
          </div>
        </section>

        <Card className="gap-3 p-5 lg:p-6">
          <div className="flex items-center">
            <Eyebrow as="h2">Hoy</Eyebrow>
            <button type="button" onClick={() => go('tasks')} className="ml-auto text-[13px] font-medium text-highlight hover:text-highlight/80">
              Ver todas
            </button>
          </div>
          {list.length === 0 && <p className="text-sm text-muted-foreground">Sin pendientes. Bien bien bien.</p>}
          <ul className="-mx-1 flex flex-col">
            {list.map((t) => {
              const w = when(t.due, now)
              const done = t.status === 'done'
              return (
                <li key={t.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 hover:bg-accent/60">
                    <Checkbox
                      checked={done}
                      onCheckedChange={(v) => {
                        updateTask(t.id, { status: v ? 'done' : 'todo' })
                        if (v) toast.success('Tarea hecha', { action: { label: 'Deshacer', onClick: () => updateTask(t.id, { status: 'todo' }) } })
                      }}
                    />
                    <span className={`min-w-0 flex-1 truncate text-[15px] ${done ? 'text-muted-foreground line-through' : ''}`}>{t.title}</span>
                    {w.text && <span className={`shrink-0 font-mono text-[11px] ${done ? 'text-muted-foreground' : w.late ? 'text-destructive' : w.today ? 'text-highlight' : 'text-muted-foreground'}`}>{w.late && !done ? 'Vencida' : w.text}</span>}
                  </label>
                </li>
              )
            })}
          </ul>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!title.trim()) return
              const d = new Date(now)
              addTask({ title: title.trim(), due: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
              setTitle('')
              toast.success('Agregada a hoy')
            }}
          >
            <InputGroup shape="pill">
              <InputGroupInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nueva tarea para hoy" aria-label="Nueva tarea" enterKeyHint="done" maxLength={300} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton type="submit" size="icon-sm" variant="default" disabled={!title.trim()} aria-label="Agregar tarea">
                  <Plus />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3 lg:gap-5">
        <FocusCard />
        <Card className="gap-3 p-5">
          <div className="flex items-center">
            <Eyebrow as="h2">Notas</Eyebrow>
            <button type="button" onClick={() => go('notes')} className="ml-auto text-[13px] font-medium text-highlight hover:text-highlight/80">
              Ver todas
            </button>
          </div>
          {notes.slice(0, 3).map((n) => (
            <button key={n.id} type="button" onClick={() => go('notes')} className="flex min-w-0 flex-col gap-0.5 rounded-md text-left hover:opacity-80">
              <span className="flex items-center gap-1.5 truncate text-[15px] font-medium">
                {n.pinned && <Pin className="size-3.5 shrink-0 text-highlight" />}
                {n.title}
              </span>
              <span className="line-clamp-1 text-sm text-muted-foreground">{n.body}</span>
              <span className="font-mono text-[10.5px] text-muted-foreground">{relTime(n.updated, now)}</span>
            </button>
          ))}
        </Card>
        <Card className="gap-3 p-5">
          <div className="flex items-center gap-2">
            <Eyebrow as="h2">Servidor</Eyebrow>
            <Badge variant="highlight" className="ml-auto">
              <span className="size-1.5 rounded-full bg-highlight" /> En línea
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-accent text-foreground-2">
              <Server className="size-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">vps-rocky</p>
              <p className="font-mono text-[11px] text-muted-foreground">encendido hace 23 d · 4 núcleos</p>
            </div>
          </div>
          {[
            ['CPU', 23],
            ['RAM', 58],
            ['Disco', 61],
          ].map(([l, v]) => (
            <div key={l} className="grid gap-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{l}</span>
                <span className="font-mono">{v} %</span>
              </div>
              <Progress value={v as number} />
            </div>
          ))}
          <Button variant="ghost" size="sm" className="-ml-2 w-fit" onClick={() => go('monitor')}>
            Ver monitoreo <ArrowRight />
          </Button>
        </Card>
      </div>
    </div>
  )
}

function FocusCard() {
  const { focus, startFocus, stopFocus, now } = useRocky()
  const [mins, setMins] = useState('25')
  if (focus) {
    const left = focus.until - now
    const pct = 100 - (left / (focus.minutes * 60_000)) * 100
    return (
      <Card className="gap-3 border-highlight/40 bg-highlight/8 p-5">
        <Eyebrow as="h2">Modo enfoque</Eyebrow>
        <LiveValue className="text-[40px] leading-none tracking-tight">{clock(left)}</LiveValue>
        <p className="text-[13px] text-muted-foreground">Avisos en silencio. Rocky te avisa al terminar.</p>
        <Progress value={pct} />
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => {
            stopFocus()
            toast('Enfoque terminado')
          }}
        >
          <Square className="fill-current" /> Terminar
        </Button>
      </Card>
    )
  }
  return (
    <Card className="gap-3 p-5">
      <Eyebrow as="h2">Modo enfoque</Eyebrow>
      <p className="text-[13.5px] text-muted-foreground">Silencia los avisos y cuenta el tiempo. Rocky te avisa al terminar.</p>
      <Segmented
        aria-label="Duración"
        value={mins}
        onValueChange={setMins}
        options={[
          { value: '15', label: '15 min' },
          { value: '25', label: '25 min' },
          { value: '50', label: '50 min' },
        ]}
      />
      <Button
        variant="highlight"
        className="mt-auto"
        onClick={() => {
          startFocus(+mins)
          toast.success(`Enfoque de ${mins} minutos`, { description: 'Avisos en silencio.' })
        }}
      >
        <Timer /> Empezar
      </Button>
    </Card>
  )
}

export function projectOf(v?: string) {
  return PROJECTS.find((p) => p.value === v)
}

/** Anillo: tareas hechas del día sobre el total. */
function DayRing({ done, total }: { done: number; total: number }) {
  const c = 2 * Math.PI * 20
  const frac = total ? done / total : 0
  return (
    <div className="relative grid size-14 place-items-center" role="img" aria-label={`${done} de ${total} tareas de hoy hechas`}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--highlight)" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} style={{ transition: 'stroke-dashoffset 600ms ease' }} />
      </svg>
      <span className="font-mono text-[13px] font-medium tabular-nums">
        {done}/{total}
      </span>
    </div>
  )
}

/** Línea del día: 6:00–24:00 con las tareas con hora y el marcador de ahora. */
function DayTimeline({ tasks, now }: { tasks: Task[]; now: number }) {
  const start = 6
  const end = 24
  const n = new Date(now)
  const pos = (d: Date) => ((d.getHours() + d.getMinutes() / 60 - start) / (end - start)) * 100
  const items = tasks
    .map((t) => ({ t, d: parseLocal(t.due) }))
    .filter((x): x is { t: Task; d: Date } => !!x.d && /T\d{2}:\d{2}/.test(x.t.due ?? '') && x.d.toDateString() === n.toDateString())
    .sort((a, b) => a.d.getTime() - b.d.getTime())
  const nowPos = Math.min(100, Math.max(0, pos(n)))
  return (
    <section aria-label="Línea del día" className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Tu día</h2>
        <IdeaTag id="timeline" />
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{items.length} con hora</span>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <div className="relative h-[92px] min-w-[640px] rounded-xl border border-border bg-surface">
          {Array.from({ length: (end - start) / 3 }, (_, i) => start + i * 3).map((h) => (
            <div key={h} className="absolute inset-y-0 border-l border-border/70" style={{ left: `${((h - start) / (end - start)) * 100}%` }}>
              <span className="absolute bottom-1.5 left-1.5 font-mono text-[10px] text-muted-foreground">{String(h % 24).padStart(2, '0')}:00</span>
            </div>
          ))}
          <div className="absolute inset-y-0 w-px bg-highlight" style={{ left: `${nowPos}%` }}>
            <span className="absolute -top-px -left-[3px] size-[7px] rounded-full bg-highlight" />
            <span className="absolute top-1 left-1.5 font-mono text-[10px] text-highlight">ahora</span>
          </div>
          {items.map(({ t, d }, i) => {
            const done = t.status === 'done'
            return (
              <div
                key={t.id}
                className={`absolute flex h-7 max-w-[30%] items-center gap-1.5 rounded-full border px-2.5 text-xs whitespace-nowrap ${done ? 'border-border text-muted-foreground line-through' : d.getTime() < now ? 'border-destructive/50 bg-destructive/10 text-destructive' : 'border-highlight/40 bg-highlight/12 text-foreground'}`}
                style={{ left: `${pos(d)}%`, top: i % 2 ? 46 : 14, transform: 'translateX(-6px)' }}
                title={t.title}
              >
                <span className="font-mono text-[10.5px] opacity-80">{String(d.getHours()).padStart(2, '0')}:{String(d.getMinutes()).padStart(2, '0')}</span>
                <span className="truncate">{t.title}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
