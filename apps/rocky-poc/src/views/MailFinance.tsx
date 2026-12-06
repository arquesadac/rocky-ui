import { useState } from 'react'
import { Check, Inbox, Mail, MailPlus, RefreshCw, ScanText, ShieldCheck, Undo2, X } from 'lucide-react'
import { Badge, Button, ChipGroup, IconTile, Segmented, Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, cn } from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import { CATEGORIES, money, relTime, titleCase, useRocky, type BankMail, type Detection } from '../store'
import { IdeaTag } from '../ideas'

const dateFmt = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

/** Estado de la conexión de correo en una línea. */
export function MailStatus({ className }: { className?: string }) {
  const { mail, now, syncMail } = useRocky()
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted-foreground', className)}>
      <span className={cn('size-2 rounded-full', mail.connected ? 'bg-highlight' : 'bg-muted-foreground')} />
      {mail.connected ? (
        <>
          {mail.provider} · <span className="font-mono">{mail.folder}</span> · leído {relTime(mail.lastSync, now)}
          <button type="button" onClick={() => (syncMail(), toast('Correo revisado: nada nuevo'))} className="inline-flex items-center gap-1 text-highlight hover:underline">
            <RefreshCw className="size-3" /> Revisar
          </button>
        </>
      ) : (
        'Correo sin conectar'
      )}
    </span>
  )
}

export function MailFinance() {
  const { detections, financeMailMode, setFinanceMailMode, simulateBankMail, mail } = useRocky()
  const [open, setOpen] = useState<Detection | null>(null)
  const list = detections.filter((d) => d.status !== 'dismissed').slice(0, 6)
  const pending = detections.filter((d) => d.status === 'pending').length
  return (
    <section aria-label="Desde el correo" className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Mail className="size-4 text-highlight" />
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Desde el correo</h2>
        <IdeaTag id="mail-finance" />
        {pending > 0 && <Badge variant="warning">{pending} por confirmar</Badge>}
        <Button
          size="sm"
          variant="secondary"
          className="ml-auto"
          disabled={!mail.connected}
          onClick={() => {
            simulateBankMail()
            toast(financeMailMode === 'auto' ? 'Llegó un aviso del banco: gasto anotado' : 'Llegó un aviso del banco: por confirmar')
          }}
        >
          <MailPlus /> Simular aviso del banco
        </Button>
      </div>
      <MailStatus />
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          aria-label="Qué hacer con un aviso de compra"
          value={financeMailMode}
          onValueChange={setFinanceMailMode}
          className="w-full sm:w-auto"
          options={[
            { value: 'auto', label: 'Anotar solo' },
            { value: 'confirm', label: 'Preguntarme' },
          ]}
        />
        <span className="text-xs text-muted-foreground">{financeMailMode === 'auto' ? 'Entra a Finanzas al momento; puedes deshacer.' : 'Queda aquí hasta que lo confirmes.'}</span>
      </div>
      {list.length === 0 ? (
        <p className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
          <Inbox className="size-4" /> Rocky: «Sin avisos del banco todavía. Bien bien bien.»
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((d) => (
            <DetectionRow key={d.id} d={d} onOpen={() => setOpen(d)} />
          ))}
        </ul>
      )}
      <MailSheet detection={open ? (detections.find((x) => x.id === open.id) ?? open) : null} onClose={() => setOpen(null)} />
    </section>
  )
}

function DetectionRow({ d, onOpen }: { d: Detection; onOpen: () => void }) {
  const { confirmDetection, dismissDetection, undoDetection, setDetectionCategory, now } = useRocky()
  const cat = CATEGORIES.find((c) => c.value === d.category)
  const pending = d.status === 'pending'
  return (
    <li className={cn('flex flex-col gap-2.5 rounded-[13px] border p-3 transition-colors', pending ? 'border-warning/40 bg-warning/6' : 'border-border bg-background')}>
      <div className="flex items-center gap-3">
        <IconTile icon={pending ? ScanText : Check} tone={pending ? 'warning' : 'highlight'} size="sm" />
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-medium">{titleCase(d.mail.merchant)}</span>
          <span className="block truncate font-mono text-[11px] text-muted-foreground">
            {d.mail.card} · {relTime(d.mail.at, now)} · aut. {d.mail.auth}
          </span>
        </button>
        <span className="font-mono text-sm tabular-nums">−{money(d.mail.amount)}</span>
      </div>
      {pending ? (
        <div className="flex flex-col gap-2 pl-10">
          <ChipGroup aria-label="Categoría" value={d.category} onValueChange={(v) => setDetectionCategory(d.id, v)} options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} />
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                confirmDetection(d.id)
                toast.success(`Anotado en ${CATEGORIES.find((c) => c.value === d.category)?.label}`)
              }}
            >
              <Check /> Anotar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => (dismissDetection(d.id), toast('Descartado: no era un gasto tuyo'))}>
              <X /> Descartar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 pl-10">
          {cat && (
            <Badge tone={cat.tone}>
              {cat.label}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">anotado desde el correo</span>
          <button type="button" onClick={onOpen} className="text-xs font-medium text-highlight hover:underline">
            Ver correo
          </button>
          <Button size="sm" variant="ghost" className="ml-auto h-7" onClick={() => (undoDetection(d.id), toast('Quitado de Finanzas; queda por confirmar'))}>
            <Undo2 /> Deshacer
          </Button>
        </div>
      )}
    </li>
  )
}

/** El correo original con lo que Rocky extrajo resaltado. */
function MailSheet({ detection, onClose }: { detection: Detection | null; onClose: () => void }) {
  const { mail } = useRocky()
  const m = detection?.mail
  return (
    <Sheet open={!!detection} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Aviso del banco</SheetTitle>
          <SheetDescription>Lo que Rocky leyó y lo que extrajo. {mail.noAi ? 'Leído con reglas en el servidor: el correo no fue al modelo.' : 'Si las reglas no lo reconocen, lo lee el modelo.'}</SheetDescription>
        </SheetHeader>
        {m && detection && (
          <div className="flex flex-col gap-4 px-[18px]">
            <div className="flex flex-wrap gap-2">
              <Badge variant={mail.noAi ? 'highlight' : 'secondary'}>
                <ShieldCheck /> {mail.noAi ? 'Sin IA' : 'Con IA si hace falta'}
              </Badge>
              <Badge variant="outline">Coincidencia: 6 de 6 campos</Badge>
            </div>
            <EmailPreview m={m} />
            <div className="overflow-hidden rounded-xl border border-border">
              {[
                ['Comercio', titleCase(m.merchant)],
                ['Monto', money(m.amount)],
                ['Fecha', dateFmt.format(m.at)],
                ['Tarjeta', m.card],
                ['Autorización', m.auth],
                ['Categoría sugerida', CATEGORIES.find((c) => c.value === detection.category)?.label ?? '—'],
              ].map(([k, v], i) => (
                <div key={k} className={cn('flex items-center gap-3 px-3.5 py-2.5 text-sm', i > 0 && 'border-t border-border')}>
                  <span className="w-36 shrink-0 text-[12.5px] text-muted-foreground">{k}</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <SheetFooter>
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/** Vista del correo tal como llega (banco de ejemplo) con los campos extraídos marcados. */
function EmailPreview({ m }: { m: BankMail }) {
  const mark = (s: string) => <mark className="rounded bg-highlight/20 px-1 font-medium text-foreground">{s}</mark>
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background text-[13px]">
      <div className="flex flex-col gap-0.5 border-b border-border px-3.5 py-2.5 text-xs text-muted-foreground">
        <span>
          De: <span className="font-mono text-foreground-2">{m.from}</span>
        </span>
        <span>Asunto: {m.subject}</span>
      </div>
      <div className="flex flex-col gap-1.5 p-3.5 leading-relaxed text-foreground-2 select-text">
        <p>Estimado cliente, le informamos que se realizó la siguiente transacción con su tarjeta:</p>
        <p>
          Comercio: {mark(m.merchant)}
          <br />
          Ciudad y país: {m.city}
          <br />
          Fecha: {mark(dateFmt.format(m.at))}
          <br />
          Tarjeta: {mark(m.card)}
          <br />
          Autorización: {mark(m.auth)}
          <br />
          Tipo de transacción: COMPRA
          <br />
          Monto: {mark(`CRC ${m.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`)}
        </p>
        <p className="text-xs text-muted-foreground">Banco Ejemplo · correo de muestra para la prueba de concepto.</p>
      </div>
    </div>
  )
}
