import { useState } from 'react'
import { Bell, CalendarClock, CheckCircle2, CircleSlash, FlaskConical, MessageSquareText, Pencil, Play, Plus, Sparkles, Trash2, Wand2, Workflow, X, Zap } from 'lucide-react'
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  IconTile,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  TimePicker,
  ToggleGroup,
  ToggleGroupItem,
  ChipGroup,
  cn,
  useConfirm,
} from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import {
  ACTIONS,
  FIELDS,
  OPS,
  TEMPLATES,
  TRIGGERS,
  VARS,
  CATEGORY_CHOICES,
  PROJECT_CHOICES,
  describe,
  fromText,
  type Action,
  type ActionType,
  type AutoEvent,
  type Condition,
  type Rule,
  type TriggerType,
} from '../automations'
import { relTime, useRocky } from '../store'
import { IdeaTag } from '../ideas'
import { ViewHeader } from '../ui'

type Draft = Omit<Rule, 'id' | 'runs'> & { id?: string }
const EMPTY: Draft = { name: '', enabled: true, trigger: { type: 'bank' }, conditions: [], actions: [{ type: 'notify', text: '' }] }
const DAY_LABELS = ['D', 'L', 'K', 'M', 'J', 'V', 'S']

const TRIGGER_ICON: Record<TriggerType, typeof Bell> = { bank: Zap, mail: MessageSquareText, task_done: CheckCircle2, monitor: CircleSlash, schedule: CalendarClock, focus_end: Sparkles }

/** Eventos de ejemplo para probar sin esperar a que pasen. */
const SAMPLE_EVENTS: { label: string; ev: AutoEvent }[] = [
  { label: 'Correo del jefe: «URGENTE: reporte de cierre»', ev: { kind: 'mail', from: 'jefe@empresa.ejemplo', subject: 'URGENTE: reporte de cierre' } },
  { label: 'Aviso del banco: PriceSmart ₡86 400', ev: { kind: 'bank', merchant: 'PriceSmart Escazú', amount: 86400, category: 'super', card: 'VISA ****4821' } },
  { label: 'Aviso del banco: Uber ₡3 900', ev: { kind: 'bank', merchant: 'Uber *Trip', amount: 3900, category: 'super', card: 'VISA ****4821' } },
  { label: '«blog» se cae a las 23:10', ev: { kind: 'monitor', service: 'blog', hour: 23 } },
  { label: 'Viernes a las 17:00', ev: { kind: 'schedule', time: '17:00', day: 5 } },
  { label: 'Termina un enfoque de 50 min', ev: { kind: 'focus_end', minutes: 50 } },
]

/** Construye un evento que cumple las condiciones de la regla (para «Probar»). */
function sampleFor(r: Rule): AutoEvent {
  const c = (f: string) => r.conditions.find((x) => x.field === f)
  const n = (f: string, def: number) => {
    const x = c(f)
    return x ? (x.op === 'gt' ? Number(x.value) + 1000 : Math.max(1, Number(x.value) - 1)) : def
  }
  switch (r.trigger.type) {
    case 'bank':
      return { kind: 'bank', merchant: c('merchant')?.value ? `${c('merchant')!.value.toUpperCase()} SAN JOSE` : 'Auto Mercado Escazú', amount: n('amount', 18350), category: c('category')?.value ?? 'super', card: 'VISA ****4821' }
    case 'mail':
      return { kind: 'mail', from: c('from')?.value ? `${c('from')!.value}@empresa.ejemplo` : 'jefe@empresa.ejemplo', subject: c('subject')?.value ? `${c('subject')!.value.toUpperCase()}: revisar hoy` : 'Reunión del lunes' }
    case 'task_done':
      return { kind: 'task_done', title: c('title')?.value ? `${c('title')!.value} (ejemplo)` : 'Llamar al contador', project: c('project')?.value ?? 'finanzas' }
    case 'monitor':
      return { kind: 'monitor', service: c('service')?.value ?? 'blog', hour: c('night') ? 23 : 14 }
    case 'schedule':
      return { kind: 'schedule', time: r.trigger.time ?? '09:00', day: r.trigger.days?.[0] ?? 1 }
    case 'focus_end':
      return { kind: 'focus_end', minutes: n('minutes', 25) }
  }
}

export function Automations() {
  const { rules, runs, toggleRule, removeRule, fireEvent, now } = useRocky()
  const confirm = useConfirm()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [sample, setSample] = useState('0')
  const active = rules.filter((r) => r.enabled).length

  return (
    <div className="flex flex-col gap-7">
      <ViewHeader
        title="Automatizaciones"
        description={`${active} activas de ${rules.length} · ${runs.filter((r) => !r.test).length} ejecuciones recientes`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setAskOpen(true)}>
              <Wand2 /> Crear con Rocky
            </Button>
            <Button onClick={() => setDraft({ ...EMPTY })}>
              <Plus /> Nueva
            </Button>
          </>
        }
      />

      <section aria-label="Probar con un evento" className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center gap-2">
          <FlaskConical className="size-4 text-highlight" />
          <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Simular un evento</h2>
          <IdeaTag id="automations" />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={sample} onValueChange={setSample}>
            <SelectTrigger className="w-full sm:flex-1" aria-label="Evento de ejemplo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SAMPLE_EVENTS.map((e, i) => (
                <SelectItem key={i} value={String(i)}>
                  {e.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="highlight"
            onClick={() => {
              const n = fireEvent(SAMPLE_EVENTS[+sample].ev)
              if (!n) toast('Ninguna regla activa coincide con ese evento')
            }}
          >
            <Play /> Lanzar evento
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">También se disparan solas al simular un aviso del banco (Finanzas), una caída (Monitoreo) o al completar una tarea.</p>
      </section>

      <section aria-label="Tus automatizaciones" className="flex flex-col gap-2">
        <div className="flex items-center px-0.5">
          <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Tus automatizaciones</h2>
          <span className="ml-auto font-mono text-[11.5px] text-muted-foreground">{rules.length}</span>
        </div>
        {rules.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong px-6 py-10 text-center">
            <IconTile icon={Workflow} tone="neutral" size="lg" />
            <p className="font-medium">Sin automatizaciones</p>
            <p className="max-w-sm text-[13px] text-muted-foreground">Rocky: «Dime qué repites cada semana y lo hago yo, pregunta.»</p>
          </div>
        )}
        {rules.map((r) => {
          const Icon = TRIGGER_ICON[r.trigger.type]
          return (
            <article key={r.id} className={cn('flex flex-col gap-3 rounded-[13px] border p-3.5 transition-colors', r.enabled ? 'border-border bg-surface' : 'border-border bg-transparent opacity-70')}>
              <div className="flex items-start gap-3">
                <IconTile icon={Icon} tone={r.enabled ? 'highlight' : 'neutral'} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium">{r.name || 'Sin nombre'}</h3>
                    <Badge variant="outline">{TRIGGERS.find((t) => t.value === r.trigger.type)?.label}</Badge>
                    {r.createdBy === 'Rocky' && (
                      <Badge variant="highlight">
                        <Wand2 /> por Rocky
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-foreground-2">{describe(r)}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                    {r.runs} ejecuciones{r.lastRun ? ` · última ${relTime(r.lastRun, now)}` : ''}
                  </p>
                </div>
                <Switch checked={r.enabled} onCheckedChange={(v) => (toggleRule(r.id, v), toast(v ? `«${r.name}» activada` : `«${r.name}» en pausa`))} aria-label={`Activar ${r.name}`} />
              </div>
              <div className="flex flex-wrap gap-1.5 pl-12">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    fireEvent(sampleFor(r), { onlyRule: r.id, test: true })
                  }}
                >
                  <Play /> Probar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDraft(structuredClone(r))}>
                  <Pencil /> Editar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={async () => {
                    if (await confirm({ title: `Eliminar «${r.name}»`, description: 'Deja de ejecutarse; el historial se conserva.', danger: true, icon: Trash2, confirmLabel: 'Eliminar' })) {
                      removeRule(r.id)
                      toast('Automatización eliminada')
                    }
                  }}
                >
                  <Trash2 /> Eliminar
                </Button>
              </div>
            </article>
          )
        })}
      </section>

      <section aria-label="Plantillas" className="flex flex-col gap-2">
        <h2 className="px-0.5 text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Plantillas</h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => {
            const Icon = TRIGGER_ICON[t.rule.trigger.type]
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setDraft({ ...structuredClone(t.rule), enabled: true, createdBy: 'plantilla' })}
                className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 text-left transition-colors hover:border-border-strong hover:bg-accent/40"
              >
                <IconTile icon={Icon} tone="neutral" size="sm" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t.title}</span>
                  <span className="block text-[12.5px] text-muted-foreground">{t.blurb}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-label="Historial" className="flex flex-col gap-2">
        <div className="flex items-center px-0.5">
          <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Historial</h2>
          <span className="ml-auto font-mono text-[11.5px] text-muted-foreground">{runs.length}</span>
        </div>
        <ol className="flex flex-col gap-2">
          {runs.slice(0, 12).map((run) => (
            <li key={run.id} className="flex gap-3 rounded-[13px] border border-border p-3">
              <CheckCircle2 className={cn('mt-0.5 size-[18px] shrink-0', run.test ? 'text-muted-foreground' : 'text-highlight')} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{run.ruleName}</span>
                  {run.test && <Badge variant="outline">prueba</Badge>}
                  <span className="ml-auto font-mono text-[11px] text-muted-foreground">{relTime(run.at, now)}</span>
                </div>
                <p className="text-[12.5px] text-muted-foreground">{run.event}</p>
                <ul className="mt-1 flex flex-col gap-0.5">
                  {run.results.map((x, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-[12.5px] text-foreground-2">
                      <span className="size-1 rounded-full bg-highlight" /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <AskRocky open={askOpen} onOpenChange={setAskOpen} onDraft={(d) => setDraft(d)} />
      <Builder draft={draft} onClose={() => setDraft(null)} />
    </div>
  )
}

// ── Crear con Rocky ───────────────────────────────────────────────────────────
const EXAMPLES = ['Avísame si un gasto pasa de 50 mil', 'Los gastos de Uber ponlos en Transporte', 'Si llega un correo que diga urgente, créame una tarea', 'Si un sitio se cae de noche, reinícialo sin despertarme', 'Cada viernes a las 5 pm resúmeme la semana']

function AskRocky({ open, onOpenChange, onDraft }: { open: boolean; onOpenChange: (o: boolean) => void; onDraft: (d: Draft) => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const run = (t = text) => {
    if (!t.trim()) return
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      const r = fromText(t)
      if (!r) {
        toast('No lo entendí del todo', { description: 'Prueba con «cuando…», un monto o «cada viernes a las 5».' })
        return
      }
      onOpenChange(false)
      setText('')
      onDraft({ ...r, enabled: true, name: r.name })
      toast.success('Rocky armó la regla', { description: 'Revísala y guárdala.' })
    }, 900)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader icon={Wand2}>
          <DialogTitle>Crear con Rocky</DialogTitle>
          <DialogDescription>Descríbela como se la dirías a alguien. Rocky arma la regla y tú la revisas.</DialogDescription>
        </DialogHeader>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Avísame si un gasto pasa de 50 mil…" className="min-h-24" onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && run()} />
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((x) => (
            <button key={x} type="button" onClick={() => setText(x)} className="rounded-full border border-border px-3 py-1.5 text-xs text-foreground-2 transition-colors hover:border-highlight/50 hover:text-highlight">
              {x}
            </button>
          ))}
        </div>
        <DialogFooter sticky>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button loading={busy} disabled={!text.trim()} onClick={() => run()}>
            <Wand2 /> Armar regla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Constructor Cuando / Si / Entonces ────────────────────────────────────────
function Builder({ draft, onClose }: { draft: Draft | null; onClose: () => void }) {
  const { saveRule } = useRocky()
  const [d, setD] = useState<Draft | null>(draft)
  const [last, setLast] = useState<Draft | null>(draft)
  if (draft !== last) {
    setLast(draft)
    setD(draft)
  }
  if (!d) return <Dialog open={false} />
  const type = d.trigger.type
  const fields = FIELDS[type]
  const set = (p: Partial<Draft>) => setD({ ...d, ...p })
  const setCond = (i: number, p: Partial<Condition>) => set({ conditions: d.conditions.map((c, j) => (j === i ? { ...c, ...p } : c)) })
  const setAct = (i: number, p: Partial<Action>) => set({ actions: d.actions.map((a, j) => (j === i ? { ...a, ...p } : a)) })
  const actionsFor = ACTIONS.filter((a) => !a.for || a.for.includes(type))
  const valid = d.actions.length > 0 && d.conditions.every((c) => c.value.trim() || FIELDS[type].find((f) => f.value === c.field)?.kind === 'bool')

  return (
    <Dialog open={!!draft} onOpenChange={(o) => !o && onClose()}>
      {/* Sin foco automático: en el teléfono el teclado taparía el constructor nada más abrirlo. */}
      <DialogContent className="sm:max-w-2xl" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader icon={Workflow}>
          <DialogTitle>{d.id ? 'Editar automatización' : 'Nueva automatización'}</DialogTitle>
          <DialogDescription>Cuando pasa algo, si se cumple lo que pides, Rocky hace lo que digas.</DialogDescription>
        </DialogHeader>

        <Field>
          <FieldLabel htmlFor="au-name">Nombre</FieldLabel>
          <Input id="au-name" value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="Gasto grande" />
        </Field>

        {/* CUANDO */}
        <Block label="Cuando" n={1}>
          <Select
            value={type}
            onValueChange={(v) => {
              const t = v as TriggerType
              set({ trigger: t === 'schedule' ? { type: t, time: '09:00', days: [1, 2, 3, 4, 5] } : { type: t }, conditions: [], actions: d.actions.filter((a) => !ACTIONS.find((x) => x.value === a.type)?.for || ACTIONS.find((x) => x.value === a.type)!.for!.includes(t)) })
            }}
          >
            <SelectTrigger className="w-full" aria-label="Disparador">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRIGGERS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{TRIGGERS.find((t) => t.value === type)?.hint}</p>
          {type === 'schedule' && (
            <div className="flex flex-wrap items-center gap-3">
              <TimePicker value={d.trigger.time ?? '09:00'} onValueChange={(v) => set({ trigger: { ...d.trigger, time: v } })} />
              <ToggleGroup
                type="multiple"
                variant="outline"
                size="sm"
                value={(d.trigger.days ?? []).map(String)}
                onValueChange={(v) => set({ trigger: { ...d.trigger, days: v.map(Number).sort() } })}
                aria-label="Días"
              >
                {DAY_LABELS.map((l, i) => (
                  <ToggleGroupItem key={i} value={String(i)} aria-label={['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][i]} className="w-9 data-[state=on]:bg-highlight/14 data-[state=on]:text-highlight">
                    {l}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          )}
        </Block>

        {/* SI */}
        {fields.length > 0 && (
          <Block label="Si" n={2} hint="Opcional: sin condiciones, se ejecuta siempre.">
            {d.conditions.map((c, i) => {
              const f = fields.find((x) => x.value === c.field) ?? fields[0]
              return (
                <div key={i} className="flex flex-wrap items-center gap-2">
                  <Select value={c.field} onValueChange={(v) => setCond(i, { field: v, op: OPS[fields.find((x) => x.value === v)!.kind][0].value, value: fields.find((x) => x.value === v)!.kind === 'bool' ? 'true' : '' })}>
                    <SelectTrigger size="sm" className="min-w-36" aria-label="Campo">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fields.map((x) => (
                        <SelectItem key={x.value} value={x.value}>
                          {x.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {f.kind !== 'bool' && (
                    <>
                      <Select value={c.op} onValueChange={(v) => setCond(i, { op: v as Condition['op'] })}>
                        <SelectTrigger size="sm" className="min-w-32" aria-label="Comparación">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {OPS[f.kind].map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {f.kind === 'choice' ? (
                        <Select value={c.value || undefined} onValueChange={(v) => setCond(i, { value: v })}>
                          <SelectTrigger size="sm" className="min-w-32" aria-label="Valor">
                            <SelectValue placeholder="Elegir…" />
                          </SelectTrigger>
                          <SelectContent>
                            {f.choices!.map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input size="sm" className="w-36 flex-1" inputMode={f.kind === 'number' ? 'numeric' : undefined} value={c.value} onChange={(e) => setCond(i, { value: f.kind === 'number' ? e.target.value.replace(/[^\d]/g, '') : e.target.value })} placeholder={f.kind === 'number' ? (f.unit === '₡' ? '50000' : '25') : 'texto'} aria-label="Valor" />
                      )}
                    </>
                  )}
                  <Button size="icon-sm" variant="ghost" aria-label="Quitar condición" onClick={() => set({ conditions: d.conditions.filter((_, j) => j !== i) })}>
                    <X />
                  </Button>
                </div>
              )
            })}
            <Button size="sm" variant="outline" className="w-fit" onClick={() => set({ conditions: [...d.conditions, { field: fields[0].value, op: OPS[fields[0].kind][0].value, value: fields[0].kind === 'bool' ? 'true' : '' }] })}>
              <Plus /> Añadir condición
            </Button>
          </Block>
        )}

        {/* ENTONCES */}
        <Block label="Entonces" n={fields.length > 0 ? 3 : 2}>
          {d.actions.map((a, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-lg border border-border bg-background/50 p-2.5">
              <div className="flex items-center gap-2">
                <Select value={a.type} onValueChange={(v) => setAct(i, { type: v as ActionType, text: '', when: v === 'task' ? 'hoy' : undefined, minutes: v === 'focus' ? 25 : undefined, category: v === 'category' ? 'transporte' : undefined })}>
                  <SelectTrigger size="sm" className="flex-1" aria-label="Acción">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actionsFor.map((x) => (
                      <SelectItem key={x.value} value={x.value}>
                        {x.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button size="icon-sm" variant="ghost" aria-label="Quitar acción" onClick={() => set({ actions: d.actions.filter((_, j) => j !== i) })}>
                  <X />
                </Button>
              </div>
              {['notify', 'inbox', 'task', 'note'].includes(a.type) && (
                <div className="flex flex-col gap-1.5">
                  <Input size="sm" value={a.text ?? ''} onChange={(e) => setAct(i, { text: e.target.value })} placeholder={a.type === 'task' ? 'Título de la tarea' : 'Texto (opcional)'} aria-label="Texto" />
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[11px] text-muted-foreground">Insertar:</span>
                    {VARS[type].map((v) => (
                      <button key={v} type="button" onClick={() => setAct(i, { text: `${a.text ?? ''}${a.text ? ' ' : ''}${v}` })} className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[11px] text-foreground-2 hover:border-highlight/50 hover:text-highlight">
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {a.type === 'task' && (
                <div className="flex flex-wrap items-center gap-2">
                  <ChipGroup
                    aria-label="Para cuándo"
                    value={a.when ?? 'hoy'}
                    onValueChange={(v) => setAct(i, { when: v as Action['when'] })}
                    options={[
                      { value: 'hoy', label: 'Hoy' },
                      { value: 'mañana', label: 'Mañana' },
                      { value: 'sin fecha', label: 'Sin fecha' },
                    ]}
                  />
                  <Select value={a.project ?? 'none'} onValueChange={(v) => setAct(i, { project: v === 'none' ? undefined : v })}>
                    <SelectTrigger size="sm" aria-label="Proyecto">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sin proyecto</SelectItem>
                      {PROJECT_CHOICES.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {a.type === 'category' && <ChipGroup aria-label="Categoría" value={a.category ?? null} onValueChange={(v) => setAct(i, { category: v })} options={CATEGORY_CHOICES} />}
              {a.type === 'note' && <Input size="sm" value={a.note ?? ''} onChange={(e) => setAct(i, { note: e.target.value })} placeholder="Nombre de la nota (se crea si no existe)" aria-label="Nota" />}
              {a.type === 'focus' && (
                <ChipGroup
                  aria-label="Minutos"
                  value={String(a.minutes ?? 25)}
                  onValueChange={(v) => setAct(i, { minutes: +v })}
                  options={['15', '25', '50'].map((m) => ({ value: m, label: `${m} min` }))}
                />
              )}
            </div>
          ))}
          <Button size="sm" variant="outline" className="w-fit" onClick={() => set({ actions: [...d.actions, { type: 'notify', text: '' }] })}>
            <Plus /> Añadir acción
          </Button>
        </Block>

        {/* Vista previa */}
        <div className="flex gap-3 rounded-xl bg-cream p-3.5 text-ink">
          <Wand2 className="mt-0.5 size-4 shrink-0" />
          <p className="text-[13.5px] leading-relaxed">
            <span className="font-semibold">En palabras de Rocky: </span>
            {describe({ ...d, id: 'x', runs: 0 })}
          </p>
        </div>

        <DialogFooter sticky>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              saveRule({ ...d, name: d.name.trim() || TRIGGERS.find((t) => t.value === type)!.label, createdBy: d.createdBy ?? 'tú' })
              toast.success(d.id ? 'Automatización guardada' : 'Automatización creada', { description: d.name || undefined })
              onClose()
            }}
          >
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Block({ label, n, hint, children }: { label: string; n: number; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5 rounded-xl border border-border p-3.5">
      <legend className="flex items-center gap-2 px-1 text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">
        <span className="grid size-5 place-items-center rounded-full bg-highlight/14 font-mono text-[10px]">{n}</span>
        {label}
      </legend>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </fieldset>
  )
}
