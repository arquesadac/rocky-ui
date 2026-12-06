import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, CircleDot, Loader2, RotateCcw, ShieldCheck, Stethoscope, Wand2, XCircle, Zap } from 'lucide-react'
import { Badge, Button, Collapsible, CollapsibleContent, CollapsibleTrigger, IconTile, Orb, Segmented, cn } from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import { relTime, useRocky, type Autonomy, type Incident, type StepState } from '../store'
import { IdeaTag } from '../ideas'

const timeFmt = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

export const AUTONOMY: { value: Autonomy; label: string; hint: string }[] = [
  { value: 'confirm', label: 'Propone', hint: 'Rocky diagnostica y te pide permiso con un botón antes de reiniciar.' },
  { value: 'auto', label: 'Reinicia solo', hint: 'Reinicia una vez por su cuenta y te avisa. Si vuelve a caer en 30 min, no insiste y te pide ayuda.' },
  { value: 'diagnose', label: 'Solo diagnóstico', hint: 'No toca nada: junta estado, registros y último deploy y te lo resume.' },
]

/** ¿Hay un incidente abierto de este servicio? (para pintar caído en la pantalla). */
export const isDown = (incidents: Incident[], service: string) => incidents.some((i) => i.service === service && i.status !== 'recovered')

const STEP_ICON: Record<StepState, { icon: typeof CircleDot; cls: string }> = {
  ok: { icon: CheckCircle2, cls: 'text-highlight' },
  warn: { icon: AlertTriangle, cls: 'text-warning' },
  error: { icon: XCircle, cls: 'text-destructive' },
  run: { icon: Loader2, cls: 'animate-spin text-foreground-2' },
}

/** Línea de tiempo del diagnóstico. */
function Steps({ incident, live }: { incident: Incident; live: boolean }) {
  return (
    <ol className="flex flex-col">
      {incident.steps.map((s, i) => {
        const { icon: Icon, cls } = STEP_ICON[s.state]
        const last = i === incident.steps.length - 1
        return (
          <li key={i} className="relative flex gap-3 pb-3 last:pb-0">
            {!last && <span className="absolute top-5 bottom-0 left-[9px] w-px bg-border" />}
            <Icon className={cn('relative mt-0.5 size-[18px] shrink-0 bg-transparent', cls)} />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] leading-snug">{s.text}</p>
              {s.detail && <p className="text-xs text-muted-foreground">{s.detail}</p>}
            </div>
            <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground">{timeFmt.format(s.at)}</span>
          </li>
        )
      })}
      {live && incident.status === 'diagnosing' && (
        <li className="flex items-center gap-3 pt-1 text-[13px] text-muted-foreground">
          <Loader2 className="size-[18px] animate-spin" /> Revisando…
        </li>
      )}
    </ol>
  )
}

/** Incidente en curso: lo que Rocky vio, qué cree que pasó y qué propone. */
export function IncidentCard({ incident }: { incident: Incident }) {
  const { restart, now } = useRocky()
  const st = incident.status
  const tone = st === 'recovered' ? 'highlight' : st === 'restarting' ? 'neutral' : 'destructive'
  const title =
    st === 'diagnosing' ? `${incident.service} está caído · diagnosticando` : st === 'proposed' ? `${incident.service} está caído · propuesta lista` : st === 'diagnosed' ? `${incident.service} está caído · diagnóstico listo` : st === 'restarting' ? `Reiniciando ${incident.service}…` : `${incident.service} volvió`
  return (
    <section
      aria-label="Incidente"
      className={cn(
        'flex flex-col gap-4 rounded-xl border p-4 transition-colors',
        st === 'recovered' ? 'border-highlight/40 bg-highlight/6' : st === 'restarting' ? 'border-border-strong bg-surface' : 'border-destructive/40 bg-destructive/6',
      )}
    >
      <div className="flex items-start gap-3">
        <IconTile icon={st === 'recovered' ? ShieldCheck : st === 'restarting' ? RotateCcw : Stethoscope} tone={tone} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold">{title}</h2>
            <IdeaTag id="autofix" />
          </div>
          <p className="text-[13px] text-muted-foreground">
            Empezó {relTime(incident.startedAt, now)} · {incident.kind}
            {incident.auto ? ' · reinicio automático' : ''}
          </p>
        </div>
        <Orb state={st === 'recovered' ? 'ok' : st === 'diagnosing' || st === 'restarting' ? 'busy' : 'danger'} size={10} label="" className="mt-2" />
      </div>
      <Steps incident={incident} live />
      {incident.cause && st !== 'diagnosing' && (
        <div className="flex gap-3 rounded-lg bg-background/60 p-3">
          <Wand2 className="mt-0.5 size-4 shrink-0 text-highlight" />
          <div className="min-w-0 text-[13.5px]">
            <span className="text-muted-foreground">Rocky cree que: </span>
            {incident.cause}.
          </div>
        </div>
      )}
      {st === 'proposed' && (
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              restart(incident.id)
              toast('Reiniciando blog…')
            }}
          >
            <RotateCcw /> Reiniciar blog
          </Button>
          <Button variant="outline" onClick={() => toast('Lo dejo así. Te aviso si cambia.')}>
            Ahora no
          </Button>
        </div>
      )}
      {st === 'diagnosed' && <p className="text-[13px] text-muted-foreground">Modo «solo diagnóstico»: Rocky no toca nada. Reinícialo desde Coolify o cambia la autonomía.</p>}
    </section>
  )
}

/** Ajuste de autonomía + simulador para la prueba. */
export function AutofixPanel() {
  const { autonomy, setAutonomy, simulateOutage, incidents } = useRocky()
  const busy = incidents.some((i) => i.status !== 'recovered')
  const hint = AUTONOMY.find((a) => a.value === autonomy)?.hint
  return (
    <section aria-label="Autoarreglo" className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Zap className="size-4 text-highlight" />
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Autoarreglo</h2>
        <IdeaTag id="autofix" />
        <Button size="sm" variant="secondary" className="ml-auto" disabled={busy} onClick={simulateOutage}>
          <XCircle /> Simular caída de «blog»
        </Button>
      </div>
      <Segmented aria-label="Autonomía" value={autonomy} onValueChange={setAutonomy} options={AUTONOMY.map((a) => ({ value: a.value, label: a.label }))} />
      <p className="text-[13px] text-muted-foreground">{hint}</p>
      {autonomy !== 'diagnose' && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/8 p-2.5 text-xs text-foreground-2">
          <AlertTriangle className="mt-px size-3.5 shrink-0 text-warning" />
          Reiniciar necesita una llave de Coolify con permiso de deploy. Hoy Rocky usa una de solo lectura.
        </p>
      )}
    </section>
  )
}

/** Incidentes cerrados, plegables con su diagnóstico. */
export function IncidentHistory() {
  const { incidents, now } = useRocky()
  const closed = incidents.filter((i) => i.status === 'recovered')
  if (!closed.length) return null
  return (
    <section aria-label="Historial de incidentes" className="flex flex-col gap-2">
      <div className="flex items-center gap-2 px-0.5">
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Incidentes recientes</h2>
        <span className="ml-auto font-mono text-[11.5px] text-muted-foreground">{closed.length}</span>
      </div>
      {closed.map((i) => (
        <HistoryRow key={i.id} incident={i} now={now} />
      ))}
    </section>
  )
}

function HistoryRow({ incident, now }: { incident: Incident; now: number }) {
  const [open, setOpen] = useState(false)
  const secs = incident.resolvedAt ? Math.round((incident.resolvedAt - incident.startedAt) / 1000) : 0
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-xl border border-border bg-surface">
      <CollapsibleTrigger className="flex w-full items-center gap-3 px-3.5 py-3 text-left">
        <CheckCircle2 className="size-[18px] shrink-0 text-highlight" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {incident.service} · {incident.cause ?? 'caída'}
          </span>
          <span className="block font-mono text-[11px] text-muted-foreground">
            {relTime(incident.startedAt, now)} · fuera {secs < 120 ? `${secs} s` : `${Math.round(secs / 60)} min`} · {incident.auto ? 'reinicio automático' : 'reinicio confirmado'}
          </span>
        </span>
        <Badge variant={incident.auto ? 'highlight' : 'secondary'}>{incident.auto ? 'Solo' : 'Contigo'}</Badge>
        <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border px-3.5 py-3">
        <Steps incident={incident} live={false} />
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Actualiza el reloj relativo mientras hay incidente abierto (el store ya tiene `now` cada segundo). */
export function useOpenIncident() {
  const { incidents } = useRocky()
  const open = incidents.find((i) => i.status !== 'recovered')
  const [recent, setRecent] = useState<string | null>(null)
  // Mantiene visible la tarjeta 8 s después de recuperarse, para que se vea el final feliz.
  useEffect(() => {
    const last = incidents[0]
    if (last?.status === 'recovered' && last.resolvedAt && Date.now() - last.resolvedAt < 8000) {
      setRecent(last.id)
      const t = window.setTimeout(() => setRecent(null), 8000 - (Date.now() - last.resolvedAt))
      return () => window.clearTimeout(t)
    }
  }, [incidents])
  return open ?? incidents.find((i) => i.id === recent)
}
