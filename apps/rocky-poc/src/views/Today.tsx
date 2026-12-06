import { useState } from 'react'
import { ArrowRight, Pin, Plus, Server, Square, Timer } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Eyebrow,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  LiveValue,
  Progress,
  Segmented,
  toast,
} from '@rocky/ui'
import { PROJECTS, clock, relTime, useRocky, when } from '../store'
import { RichText } from '../ui'
import type { View } from '../App'

function greeting(d: Date) {
  const h = d.getHours()
  return h < 6 ? 'Buenas noches' : h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches'
}
const longDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })

export function Today({ go }: { go: (v: View) => void }) {
  const { tasks, updateTask, addTask, notes, now, inbox } = useRocky()
  const [title, setTitle] = useState('')
  const today = tasks.filter((t) => t.status !== 'done' && (when(t.due, now).today || when(t.due, now).late))
  const doneToday = tasks.filter((t) => t.status === 'done' && when(t.due, now).today)
  const list = [...today, ...doneToday]
  const late = today.filter((t) => when(t.due, now).late).length
  const unread = inbox.filter((i) => !i.read).length

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-tight font-medium tracking-tight lg:text-[44px]">{greeting(new Date(now))}.</h1>
        <p className="text-sm text-muted-foreground first-letter:uppercase lg:text-base">
          {longDate.format(new Date(now))} · {today.length} pendientes{late ? `, ${late} vencida${late > 1 ? 's' : ''}` : ''} · {unread} en la bandeja
        </p>
      </header>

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
          <div className="mt-1 flex flex-wrap gap-2">
            <button type="button" onClick={() => go('chat')} className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-cream transition-colors hover:bg-ink/90">
              Hablar con Rocky <ArrowRight className="size-4" />
            </button>
            <button type="button" onClick={() => go('tasks')} className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-ink/80 hover:bg-ink/8">
              Ver tareas
            </button>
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
