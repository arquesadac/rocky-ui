import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowRight, Brain, Check, Cloud, Cpu, Mic, Send, Smartphone, X } from 'lucide-react'
import { Badge, Button, Checkbox, IconTile, InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea, Orb, Progress, Tooltip, TooltipContent, TooltipTrigger } from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import { CATEGORIES, money, useRocky, when, type ChatCard, type Msg } from '../store'
import { IdeaTag } from '../ideas'
import { RichText } from '../ui'
import type { View } from '../App'

const timeFmt = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false })
const SUGGESTIONS = ['¿Qué tengo hoy?', '¿Cómo va el servidor?', '¿Cuánto gasté este mes?', 'Empieza modo enfoque']

function dayLabel(at: number, now: number) {
  const a = new Date(at)
  const n = new Date(now)
  const d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()
  const diff = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() - d0) / 86_400_000)
  if (diff === 0) return a.getHours() < 12 ? 'Esta mañana' : 'Hoy'
  if (diff === -1) return 'Ayer'
  return new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'short' }).format(a)
}

export function Chat({ go }: { go: (v: View) => void }) {
  const { chat, send, thinking, listening, dictate, inbox, dismiss, now } = useRocky()
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const memory = inbox.find((i) => i.kind === 'memory')

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [chat.length, thinking, listening])

  const submit = (v = text) => {
    if (!v.trim() || thinking || listening) return
    send(v.trim())
    setText('')
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pb-4">
        <div className="flex flex-col items-center gap-3 pt-4 pb-2 text-center">
          <Orb state={listening ? 'listening' : thinking ? 'busy' : 'ok'} size={14} label={listening ? 'Rocky escuchando' : thinking ? 'Rocky pensando' : 'Rocky en línea'} />
          <p className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            datos de ejemplo <IdeaTag id="groups" />
          </p>
        </div>
        {chat.map((m, i) => {
          const label = dayLabel(m.at, now)
          const sep = i === 0 || dayLabel(chat[i - 1].at, now) !== label
          return (
            <Fragment key={m.id}>
              {sep && (
                <div className="flex items-center gap-3" role="separator">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase first-letter:uppercase">{label}</span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              )}
              {m.role === 'user' ? (
                <div className="flex flex-col items-end gap-1">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[15px] select-text">{m.text}</div>
                  <span className="font-mono text-[10.5px] text-muted-foreground">{timeFmt.format(m.at)}</span>
                </div>
              ) : (
                <RockyMsg m={m} go={go} />
              )}
            </Fragment>
          )
        })}
        {(thinking || listening) && (
          <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-live="polite">
            <span className="grid size-6 place-items-center">
              <Orb state={listening ? 'listening' : 'busy'} size={9} label="" />
            </span>
            {listening ? 'escuchando… habla ahora' : 'pensando…'}
          </div>
        )}
        {memory && !thinking && (
          <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5">
            <IconTile icon={Brain} tone="violet" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">¿Recordar esto?</p>
              <p className="text-[13px] text-muted-foreground">{memory.body}</p>
            </div>
            <div className="flex gap-1">
              <Button size="icon-sm" variant="ghost" aria-label="Ignorar" onClick={() => (dismiss(memory.id), toast('No lo recordaré'))}>
                <X />
              </Button>
              <Button size="icon-sm" variant="highlight" aria-label="Recordar" onClick={() => (dismiss(memory.id), toast.success('Guardado en la memoria'))}>
                <Check />
              </Button>
            </div>
          </div>
        )}
        <div ref={end} />
      </div>

      <div className="flex shrink-0 flex-col gap-2 pt-2">
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => submit(s)} disabled={thinking || listening} className="h-8 shrink-0 rounded-full border border-border px-3 text-xs text-foreground-2 transition-colors hover:border-highlight/50 hover:text-highlight disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>
        <InputGroup className="rounded-[22px]">
          <InputGroupTextarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder={listening ? 'Escuchando…' : 'Escribe a Rocky…'}
            aria-label="Mensaje"
            rows={1}
            className="max-h-40 min-h-12 px-4 py-3.5"
          />
          <InputGroupAddon align="inline-end" className="self-end pb-1.5">
            <IdeaTag id="dictation" className="mr-1 max-sm:hidden" />
            <InputGroupButton
              size="icon-sm"
              variant={listening ? 'highlight' : 'ghost'}
              className="size-9 rounded-full"
              aria-label={listening ? 'Escuchando' : 'Dictar'}
              aria-pressed={listening}
              disabled={thinking || listening}
              onClick={dictate}
            >
              <Mic />
            </InputGroupButton>
            <InputGroupButton size="icon-sm" variant="default" className="size-9 rounded-full" aria-label="Enviar" disabled={!text.trim() || thinking || listening} onClick={() => submit()}>
              <Send />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}

function RockyMsg({ m, go }: { m: Msg; go: (v: View) => void }) {
  const local = m.engine === 'local'
  return (
    <div className="flex gap-3">
      <span className="mt-1.5 grid size-6 shrink-0 place-items-center">
        <Orb size={9} label="" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <RichText text={m.text} className="text-[15px] leading-relaxed [&_strong]:font-semibold [&_strong]:text-foreground" />
        {m.card && <Card kind={m.card} go={go} />}
        <span className="flex items-center gap-2 font-mono text-[10.5px] text-muted-foreground">
          Rocky · {timeFmt.format(m.at)}
          {m.engine && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0} className="inline-flex items-center gap-1 rounded-full border border-border px-1.5 py-px">
                  {local ? <Smartphone className="size-3" /> : <Cloud className="size-3" />}
                  {local ? 'local' : 'nube'}
                </span>
              </TooltipTrigger>
              <TooltipContent>{local ? 'Respondido en este dispositivo: nada salió de aquí.' : 'Respondido con el modelo en la nube.'}</TooltipContent>
            </Tooltip>
          )}
        </span>
      </div>
    </div>
  )
}

/** Tarjetas que Rocky adjunta a sus respuestas: se tocan, no solo se leen. */
function Card({ kind, go }: { kind: ChatCard; go: (v: View) => void }) {
  const { tasks, updateTask, txs, now } = useRocky()
  const wrap = 'flex flex-col gap-2 rounded-xl border border-border bg-surface p-3'
  const head = (title: string, view: View, cta: string) => (
    <div className="flex items-center gap-2 px-0.5">
      <span className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">{title}</span>
      <IdeaTag id="cards" />
      <button type="button" onClick={() => go(view)} className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-highlight hover:underline">
        {cta} <ArrowRight className="size-3" />
      </button>
    </div>
  )
  if (kind === 'tasks') {
    const list = tasks.filter((t) => when(t.due, now).today || (when(t.due, now).late && t.status !== 'done')).slice(0, 4)
    return (
      <div className={wrap}>
        {head('Tareas de hoy', 'tasks', 'Abrir')}
        {list.map((t) => {
          const w = when(t.due, now)
          const done = t.status === 'done'
          return (
            <label key={t.id} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-1.5 hover:bg-accent/60">
              <Checkbox checked={done} onCheckedChange={(v) => updateTask(t.id, { status: v ? 'done' : 'todo' })} />
              <span className={`min-w-0 flex-1 truncate text-sm ${done ? 'text-muted-foreground line-through' : ''}`}>{t.title}</span>
              <span className={`font-mono text-[11px] ${done ? 'text-muted-foreground' : w.late ? 'text-destructive' : 'text-highlight'}`}>{w.late && !done ? 'Vencida' : w.text}</span>
            </label>
          )
        })}
      </div>
    )
  }
  if (kind === 'spend') {
    const spent = -txs.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)
    const top = CATEGORIES.map((c) => ({ c, v: -txs.filter((t) => t.category === c.value && t.amount < 0).reduce((s, t) => s + t.amount, 0) }))
      .filter((x) => x.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3)
    return (
      <div className={wrap}>
        {head('Diciembre', 'finance', 'Finanzas')}
        <div className="flex items-baseline gap-2 px-0.5">
          <span className="font-mono text-[22px] font-medium tabular-nums">{money(spent)}</span>
          <span className="text-xs text-muted-foreground">de {money(300000)}</span>
        </div>
        <Progress value={(spent / 300000) * 100} />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {top.map(({ c, v }) => (
            <Badge key={c.value} tone={c.tone} className="font-mono">
              {c.label} {money(v)}
            </Badge>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className={wrap}>
      {head('vps-rocky', 'monitor', 'Monitoreo')}
      <div className="grid grid-cols-3 gap-3 px-0.5">
        {[
          ['CPU', 23],
          ['RAM', 58],
          ['Disco', 61],
        ].map(([l, v]) => (
          <div key={l} className="grid gap-1">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              {l === 'CPU' && <Cpu className="size-3" />}
              {l}
            </span>
            <span className="font-mono text-sm tabular-nums">{v} %</span>
            <Progress value={v as number} />
          </div>
        ))}
      </div>
    </div>
  )
}
