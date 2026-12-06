import { useMemo, useState } from 'react'
import { CalendarClock, Columns3, List, MoreHorizontal, Plus, Repeat, Search, Trash2 } from 'lucide-react'
import {
  Badge,
  Button,
  Checkbox,
  ChipGroup,
  DatePicker,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  ToneDot,
  toast,
  useConfirm,
  cn,
} from '@rocky/ui'
import { PROJECTS, parseLocal, useRocky, when, type Task, type TaskStatus } from '../store'
import { ViewHeader } from '../ui'

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'todo', label: 'Por hacer' },
  { id: 'doing', label: 'En curso' },
  { id: 'done', label: 'Hecha' },
]
const REPEAT = [
  { value: 'none', label: 'No se repite' },
  { value: 'daily', label: 'Cada día' },
  { value: 'weekdays', label: 'De lunes a viernes' },
  { value: 'weekly', label: 'Cada semana' },
  { value: 'monthly', label: 'Cada mes' },
]
type DueFilter = 'all' | 'today' | 'week' | 'late'

export function Tasks() {
  const { tasks, updateTask, now } = useRocky()
  const [view, setView] = useState<'board' | 'list'>('board')
  const [due, setDue] = useState<DueFilter>('all')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Task | null>(null)
  const [creating, setCreating] = useState(false)

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false
      const w = when(t.due, now)
      const d = parseLocal(t.due)
      if (due === 'today') return w.today
      if (due === 'late') return w.late && t.status !== 'done'
      if (due === 'week') return !!d && d.getTime() - now < 7 * 86_400_000
      return true
    })
  }, [tasks, query, due, now])

  return (
    <div className="flex flex-col gap-5">
      <ViewHeader
        title="Tareas"
        description={`${tasks.filter((t) => t.status !== 'done').length} pendientes · ${tasks.filter((t) => t.status === 'done').length} hechas`}
        actions={
          <>
            <Tabs value={view} onValueChange={(v) => setView(v as 'board' | 'list')}>
              <TabsList>
                <TabsTrigger value="board" aria-label="Tablero">
                  <Columns3 /> <span className="max-sm:sr-only">Tablero</span>
                </TabsTrigger>
                <TabsTrigger value="list" aria-label="Lista">
                  <List /> <span className="max-sm:sr-only">Lista</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button onClick={() => setCreating(true)}>
              <Plus /> Nueva
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <InputGroup className="max-w-xs flex-1 basis-56">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar tarea" aria-label="Buscar tarea" />
        </InputGroup>
        <ChipGroup
          aria-label="Vencimiento"
          value={due}
          onValueChange={setDue}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'today', label: 'Hoy' },
            { value: 'week', label: 'Esta semana' },
            { value: 'late', label: 'Vencidas' },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <Empty className="border border-border-strong">
          <EmptyHeader>
            <EmptyTitle>Nada por aquí</EmptyTitle>
            <EmptyDescription>Ninguna tarea coincide con el filtro.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : view === 'board' ? (
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {COLUMNS.map((c) => {
            const items = shown.filter((t) => t.status === c.id)
            return (
              <section
                key={c.id}
                className="flex w-[82%] shrink-0 snap-start flex-col gap-2 rounded-xl border border-border bg-surface p-2.5 md:w-auto"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const tid = e.dataTransfer.getData('text/task')
                  if (tid) updateTask(tid, { status: c.id })
                }}
              >
                <div className="flex items-center gap-2 px-1.5 pt-1 pb-1">
                  <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">{c.label}</h2>
                  <span className="ml-auto font-mono text-[11.5px] text-muted-foreground">{items.length}</span>
                </div>
                {items.map((t) => (
                  <TaskCard key={t.id} task={t} onOpen={() => setEditing(t)} />
                ))}
                {items.length === 0 && <p className="px-1.5 py-4 text-center text-xs text-muted-foreground">Arrastra una tarea aquí</p>}
              </section>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {shown.map((t) => (
            <TaskCard key={t.id} task={t} onOpen={() => setEditing(t)} wide />
          ))}
        </div>
      )}

      <TaskDialog open={creating} onOpenChange={setCreating} />
      <TaskSheet task={editing} onClose={() => setEditing(null)} />
    </div>
  )
}

function TaskCard({ task, onOpen, wide = false }: { task: Task; onOpen: () => void; wide?: boolean }) {
  const { updateTask, now } = useRocky()
  const w = when(task.due, now)
  const p = PROJECTS.find((x) => x.value === task.project)
  const done = task.status === 'done'
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/task', task.id)}
      className={cn('group flex cursor-pointer items-start gap-3 rounded-[13px] border border-border bg-background px-3 py-2.5 transition-colors hover:border-border-strong', wide && 'items-center')}
      onClick={onOpen}
    >
      <Checkbox className="mt-0.5" checked={done} onClick={(e) => e.stopPropagation()} onCheckedChange={(v) => updateTask(task.id, { status: v ? 'done' : 'todo' })} aria-label={`Marcar «${task.title}»`} />
      <div className={cn('flex min-w-0 flex-1 gap-1', wide ? 'flex-row items-center gap-3' : 'flex-col')}>
        <span className={cn('min-w-0 text-[14.5px] leading-snug', wide && 'flex-1 truncate', done && 'text-muted-foreground line-through')}>{task.title}</span>
        <span className="flex flex-wrap items-center gap-2">
          {p && (
            <Badge tone={p.tone}>
              {p.label}
            </Badge>
          )}
          {task.repeat && <Repeat className="size-3.5 text-muted-foreground" aria-label="Se repite" />}
          {w.text && <span className={cn('font-mono text-[11px]', done ? 'text-muted-foreground' : w.late ? 'text-destructive' : w.today ? 'text-highlight' : 'text-muted-foreground')}>{w.late && !done ? `Vencida · ${w.text}` : w.text}</span>}
        </span>
      </div>
    </div>
  )
}

function TaskFields({ value, onChange }: { value: Partial<Task>; onChange: (p: Partial<Task>) => void }) {
  return (
    <FieldGroup className="gap-4">
      <Field>
        <FieldLabel htmlFor="tk-title">Título</FieldLabel>
        <Input id="tk-title" value={value.title ?? ''} onChange={(e) => onChange({ title: e.target.value })} placeholder="¿Qué hay que hacer?" autoComplete="off" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel>Vencimiento</FieldLabel>
          <DatePicker value={value.due ?? ''} onValueChange={(v) => onChange({ due: v || undefined })} withTime label="Vencimiento" />
        </Field>
        <Field>
          <FieldLabel>Proyecto</FieldLabel>
          <Select value={value.project ?? 'none'} onValueChange={(v) => onChange({ project: v === 'none' ? undefined : v })}>
            <SelectTrigger className="w-full" aria-label="Proyecto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sin proyecto</SelectItem>
              {PROJECTS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  <ToneDot tone={p.tone} /> {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field>
        <FieldLabel>Repetir</FieldLabel>
        <Select value={value.repeat ?? 'none'} onValueChange={(v) => onChange({ repeat: v === 'none' ? undefined : v })}>
          <SelectTrigger className="w-full" aria-label="Repetir">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REPEAT.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel htmlFor="tk-notes">
          Notas <span className="font-normal text-muted-foreground">(opcional)</span>
        </FieldLabel>
        <Textarea id="tk-notes" value={value.notes ?? ''} onChange={(e) => onChange({ notes: e.target.value })} placeholder="Detalles, enlaces…" />
      </Field>
    </FieldGroup>
  )
}

function TaskDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { addTask } = useRocky()
  const [draft, setDraft] = useState<Partial<Task>>({})
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) setDraft({})
      }}
    >
      <DialogContent>
        <DialogHeader icon={CalendarClock}>
          <DialogTitle>Nueva tarea</DialogTitle>
          <DialogDescription>Rocky te avisa antes del vencimiento.</DialogDescription>
        </DialogHeader>
        <form
          id="new-task"
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.title?.trim()) return
            addTask({ ...draft, title: draft.title.trim() } as Task)
            toast.success('Tarea creada', { description: draft.title })
            onOpenChange(false)
            setDraft({})
          }}
        >
          <TaskFields value={draft} onChange={(p) => setDraft((d) => ({ ...d, ...p }))} />
        </form>
        <DialogFooter sticky>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit" form="new-task" disabled={!draft.title?.trim()}>
            Crear tarea
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function TaskSheet({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const { updateTask, removeTask } = useRocky()
  const confirm = useConfirm()
  const [draft, setDraft] = useState<Partial<Task>>({})
  const current = task ? { ...task, ...draft } : null
  return (
    <Sheet
      open={!!task}
      onOpenChange={(o) => {
        if (!o) {
          onClose()
          setDraft({})
        }
      }}
    >
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Detalle de la tarea</SheetTitle>
          <SheetDescription>Los cambios se guardan al pulsar Guardar.</SheetDescription>
        </SheetHeader>
        {current && (
          <div className="flex flex-col gap-5 px-[18px]">
            <Tabs value={current.status} onValueChange={(v) => setDraft((d) => ({ ...d, status: v as TaskStatus }))}>
              <TabsList className="w-full">
                {COLUMNS.map((c) => (
                  <TabsTrigger key={c.id} value={c.id}>
                    {c.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <TaskFields value={current} onChange={(p) => setDraft((d) => ({ ...d, ...p }))} />
          </div>
        )}
        <SheetFooter className="flex-row">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Más acciones">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Tarea</DropdownMenuLabel>
              <DropdownMenuItem
                onSelect={() => {
                  if (!task) return
                  const d = new Date()
                  d.setDate(d.getDate() + 1)
                  updateTask(task.id, { due: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T09:00` })
                  toast('Movida a mañana 09:00')
                  onClose()
                }}
              >
                <CalendarClock /> Pasar a mañana
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={async () => {
                  if (!task) return
                  if (await confirm({ title: `Eliminar «${task.title}»`, description: 'No se puede deshacer.', danger: true, icon: Trash2, confirmLabel: 'Eliminar' })) {
                    removeTask(task.id)
                    onClose()
                    toast('Tarea eliminada')
                  }
                }}
              >
                <Trash2 /> Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            className="flex-1"
            onClick={() => {
              if (task) updateTask(task.id, draft)
              toast.success('Tarea guardada')
              setDraft({})
              onClose()
            }}
          >
            Guardar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
