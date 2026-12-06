import { useState } from 'react'
import { NotebookPen, Pin, Plus, Search, Trash2 } from 'lucide-react'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Switch,
  Label,
  Textarea,
  toast,
  useConfirm,
} from '@rocky/ui'
import { relTime, useRocky, type Note } from '../store'
import { ViewHeader } from '../ui'

export function Notes() {
  const { notes, now } = useRocky()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Partial<Note> | null>(null)
  const shown = notes
    .filter((n) => (n.title + n.body).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updated - a.updated)
  return (
    <div className="flex flex-col gap-5">
      <ViewHeader
        title="Notas"
        description={`${notes.length} notas`}
        actions={
          <Button onClick={() => setOpen({ title: '', body: '' })}>
            <Plus /> Nueva
          </Button>
        }
      />
      <InputGroup className="max-w-md">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en notas" aria-label="Buscar en notas" />
      </InputGroup>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((n) => (
          <button key={n.id} type="button" onClick={() => setOpen(n)} className="flex min-h-36 flex-col gap-2 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-border-strong hover:bg-accent/40">
            <span className="flex items-center gap-2 font-medium">
              {n.pinned && <Pin className="size-3.5 shrink-0 text-highlight" />}
              <span className="truncate">{n.title}</span>
            </span>
            <span className="line-clamp-4 text-[13.5px] leading-relaxed text-muted-foreground">{n.body}</span>
            <span className="mt-auto font-mono text-[10.5px] text-muted-foreground">{relTime(n.updated, now)}</span>
          </button>
        ))}
      </div>
      <NoteDialog note={open} onClose={() => setOpen(null)} />
    </div>
  )
}

function NoteDialog({ note, onClose }: { note: Partial<Note> | null; onClose: () => void }) {
  const { saveNote, removeNote } = useRocky()
  const confirm = useConfirm()
  const [draft, setDraft] = useState<Partial<Note>>({})
  const cur = note ? { ...note, ...draft } : null
  const close = () => {
    setDraft({})
    onClose()
  }
  return (
    <Dialog open={!!note} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader icon={NotebookPen}>
          <DialogTitle>{note?.id ? 'Editar nota' : 'Nueva nota'}</DialogTitle>
          <DialogDescription>Rocky puede leer tus notas para responderte.</DialogDescription>
        </DialogHeader>
        {cur && (
          <div className="grid gap-4">
            <Field>
              <FieldLabel htmlFor="nt-title">Título</FieldLabel>
              <Input id="nt-title" value={cur.title ?? ''} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="nt-body">Contenido</FieldLabel>
              <Textarea id="nt-body" value={cur.body ?? ''} onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))} className="min-h-40 keyboard:min-h-20" />
            </Field>
            <Label className="gap-2.5 text-sm text-foreground">
              <Switch checked={!!cur.pinned} onCheckedChange={(v) => setDraft((d) => ({ ...d, pinned: v }))} /> Fijar arriba
            </Label>
          </div>
        )}
        <DialogFooter sticky>
          {note?.id && (
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive sm:mr-auto"
              onClick={async () => {
                if (await confirm({ title: 'Eliminar nota', description: `«${note.title}» se borrará.`, danger: true, icon: Trash2, confirmLabel: 'Eliminar' })) {
                  removeNote(note.id!)
                  toast('Nota eliminada')
                  close()
                }
              }}
            >
              <Trash2 /> Eliminar
            </Button>
          )}
          <Button variant="outline" onClick={close}>
            Cancelar
          </Button>
          <Button
            disabled={!cur?.title?.trim()}
            onClick={() => {
              if (!cur?.title?.trim()) return
              saveNote({ ...cur, title: cur.title.trim(), body: cur.body ?? '' })
              toast.success('Nota guardada')
              close()
            }}
          >
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
