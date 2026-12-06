import { useEffect, useRef, useState } from 'react'
import { Brain, Check, Mic, Send, X } from 'lucide-react'
import { Button, IconTile, InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea, Orb, toast } from '@rocky/ui'
import { useRocky } from '../store'
import { RichText } from '../ui'

const timeFmt = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false })
const SUGGESTIONS = ['¿Qué tengo hoy?', '¿Cómo va el servidor?', '¿Cuánto gasté este mes?', 'Empieza modo enfoque']

export function Chat() {
  const { chat, send, thinking, inbox, dismiss } = useRocky()
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const memory = inbox.find((i) => i.kind === 'memory')

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [chat.length, thinking])

  const submit = (v = text) => {
    if (!v.trim() || thinking) return
    send(v.trim())
    setText('')
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pb-4">
        <div className="flex flex-col items-center gap-3 pt-4 pb-2 text-center">
          <Orb state={thinking ? 'busy' : 'ok'} size={14} label={thinking ? 'Rocky pensando' : 'Rocky en línea'} />
          <p className="font-mono text-[11px] text-muted-foreground">Conversación de hoy · datos de ejemplo</p>
        </div>
        {chat.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex flex-col items-end gap-1">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[15px] select-text">{m.text}</div>
              <span className="font-mono text-[10.5px] text-muted-foreground">{timeFmt.format(m.at)}</span>
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <span className="mt-1.5 grid size-6 shrink-0 place-items-center">
                <Orb size={9} label="" />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <RichText text={m.text} className="text-[15px] leading-relaxed [&_strong]:font-semibold [&_strong]:text-foreground" />
                <span className="font-mono text-[10.5px] text-muted-foreground">Rocky · {timeFmt.format(m.at)}</span>
              </div>
            </div>
          ),
        )}
        {thinking && (
          <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-live="polite">
            <span className="grid size-6 place-items-center">
              <Orb state="busy" size={9} label="" />
            </span>
            pensando…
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
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label="Ignorar"
                onClick={() => {
                  dismiss(memory.id)
                  toast('No lo recordaré')
                }}
              >
                <X />
              </Button>
              <Button
                size="icon-sm"
                variant="highlight"
                aria-label="Recordar"
                onClick={() => {
                  dismiss(memory.id)
                  toast.success('Guardado en la memoria')
                }}
              >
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
            <button key={s} type="button" onClick={() => submit(s)} disabled={thinking} className="h-8 shrink-0 rounded-full border border-border px-3 text-xs text-foreground-2 transition-colors hover:border-highlight/50 hover:text-highlight disabled:opacity-50">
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
            placeholder="Escribe a Rocky…"
            aria-label="Mensaje"
            rows={1}
            className="max-h-40 min-h-12 px-4 py-3.5"
          />
          <InputGroupAddon align="inline-end" className="self-end pb-1.5">
            <InputGroupButton size="icon-sm" className="group-data-[shape=rounded]/input-group:size-9 group-data-[shape=rounded]/input-group:rounded-full" aria-label="Dictar" onClick={() => toast('El dictado usa el micrófono del dispositivo')}>
              <Mic />
            </InputGroupButton>
            <InputGroupButton
              size="icon-sm"
              variant="default"
              className="group-data-[shape=rounded]/input-group:size-9 group-data-[shape=rounded]/input-group:rounded-full"
              aria-label="Enviar"
              disabled={!text.trim() || thinking}
              onClick={() => submit()}
            >
              <Send />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}
