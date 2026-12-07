import { createContext, useContext, useState, type ReactNode } from 'react'
import { Lightbulb, type LucideIcon } from 'lucide-react'
import { Button, Card, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Skeleton, Tooltip, TooltipContent, TooltipTrigger, cn } from '@rocky/ui'
import type { View } from './App'

// ── Catálogo de ideas mostradas en la PoC ─────────────────────────────────────
export type Idea = { id: string; title: string; detail: string; view: View; group: string; quick?: boolean; big?: boolean }
export const IDEAS: Idea[] = [
  { id: 'orb', group: 'Identidad', title: 'Orbe con más estados', detail: 'Escuchando (al dictar), noche (tenue) y celebrar (destello verde al terminar el día).', view: 'today', big: true },
  { id: 'chime', group: 'Identidad', title: 'Rocky habla con acordes', detail: 'Notas cortas al completar una tarea, al responder y al terminar el enfoque. Se apagan en Ajustes.', view: 'today', big: true },
  { id: 'skeleton', group: 'Carga y vacíos', title: 'Esqueletos en vez de spinners', detail: 'Cada vista muestra su forma mientras carga (la primera vez que entras).', view: 'finance', big: true },
  { id: 'empty', group: 'Carga y vacíos', title: 'Vacíos con la voz de Rocky', detail: 'Icono, frase de Rocky y una acción. Prueba el filtro «Vencidas» en Tareas o vacía la bandeja.', view: 'tasks', big: true },
  { id: 'undo', group: 'Carga y vacíos', title: 'Respuesta optimista con Deshacer', detail: 'Marcar, archivar o mover se ve al instante y el aviso trae Deshacer.', view: 'today', quick: true },
  { id: 'timeline', group: 'Hoy', title: 'Línea del día', detail: 'Franja de 6:00 a 24:00 con las tareas con hora y el marcador de «ahora».', view: 'today', big: true },
  { id: 'ring', group: 'Hoy', title: 'Anillo de progreso', detail: 'Tareas hechas / del día junto al saludo, y minutos de enfoque de la semana.', view: 'today' },
  { id: 'cta', group: 'Hoy', title: '«Rocky dice» con una acción', detail: 'La tarjeta crema propone la acción más importante como botón principal.', view: 'today' },
  { id: 'cards', group: 'Conversación', title: 'Tarjetas dentro del chat', detail: 'Pregunta por tareas, gastos o el servidor: Rocky responde con tarjetas que se tocan.', view: 'chat', big: true },
  { id: 'groups', group: 'Conversación', title: 'Mensajes agrupados y motor visible', detail: 'Separadores «Ayer» / «Hoy» y la etiqueta local / nube en cada respuesta.', view: 'chat', quick: true },
  { id: 'dictation', group: 'Conversación', title: 'Dictado con el orbe', detail: 'Pulsa el micrófono: el orbe pasa a «escuchando».', view: 'chat' },
  { id: 'swipe', group: 'Tareas', title: 'Deslizar para completar o posponer', detail: 'En la vista Lista: a la derecha completa, a la izquierda pasa a mañana (con dedo o ratón).', view: 'tasks', quick: true },
  { id: 'load', group: 'Tareas', title: 'Carga de la semana', detail: 'Cada día muestra cuánto tiene encima con una barra.', view: 'tasks', big: true },
  { id: 'heatmap', group: 'Finanzas', title: 'Mapa de calor de gastos', detail: 'Ocho semanas, un cuadro por día: se ven la quincena y los fines de semana.', view: 'finance' },
  { id: 'breakdown', group: 'Finanzas', title: 'Desglose por categoría', detail: 'Barra apilada del mes con el tono de cada categoría.', view: 'finance', big: true },
  { id: 'glance', group: 'Monitoreo', title: 'Monitoreo de un vistazo', detail: 'Una fila de servicios con su estado arriba de todo.', view: 'monitor', big: true },
  { id: 'thresholds', group: 'Monitoreo', title: 'Umbrales en las gráficas', detail: 'Líneas tenues al 75 % y 90 %: no hace falta leer números.', view: 'monitor', quick: true },
  { id: 'autofix', group: 'Automatización', title: 'Monitoreo que se arregla solo', detail: 'Si un servicio cae, Rocky revisa Coolify, registros y último deploy, explica la causa y propone (o hace) el reinicio. Prueba «Simular caída».', view: 'monitor', big: true },
  { id: 'mail', group: 'Automatización', title: 'Correo por IMAP', detail: 'Rocky lee solo una carpeta, cada 2 min, y sin IA si quieres. Conexión en Ajustes → Correo.', view: 'finance' },
  { id: 'mail-finance', group: 'Automatización', title: 'Finanzas desde el correo', detail: 'Un aviso del banco se vuelve movimiento: comercio, monto, tarjeta y categoría sugerida. Prueba «Simular aviso del banco».', view: 'finance', big: true },
  { id: 'automations', group: 'Automatización', title: 'Automatizaciones propias', detail: 'Reglas «cuando / si / entonces» con plantillas, creadas con una frase y con historial. Se disparan con los avisos del banco, las caídas y las tareas.', view: 'automations', big: true },
  { id: 'transitions', group: 'Movimiento', title: 'Transiciones entre vistas', detail: 'Cambio de vista con un fundido corto (respeta «reducir movimiento»).', view: 'today', quick: true },
  { id: 'haptics', group: 'Movimiento', title: 'Vibración ligera', detail: 'Al completar, archivar o terminar el enfoque (Android).', view: 'today', quick: true },
]

// ── Etiquetas visibles ────────────────────────────────────────────────────────
const TagCtx = createContext<{ show: boolean; set: (v: boolean) => void }>({ show: true, set: () => {} })
export function IdeasTagsProvider({ children }: { children: ReactNode }) {
  const [show, set] = useState(true)
  return <TagCtx.Provider value={{ show, set }}>{children}</TagCtx.Provider>
}
export const useIdeaTags = () => useContext(TagCtx)

/** Etiqueta 💡 junto a un elemento nuevo: al pasar el dedo dice qué idea es. */
export function IdeaTag({ id, className }: { id: string; className?: string }) {
  const { show } = useIdeaTags()
  const idea = IDEAS.find((i) => i.id === id)
  if (!show || !idea) return null
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={cn('inline-flex h-5 shrink-0 cursor-help items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-1.5 text-[10px] font-medium text-warning', className)} tabIndex={0} aria-label={`Idea: ${idea.title}`}>
          <Lightbulb className="size-3" />
          <span className="max-sm:hidden">Idea</span>
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-60">{idea.title}</TooltipContent>
    </Tooltip>
  )
}

// ── Sonido: acordes cortos de Rocky (Web Audio, sin archivos) ─────────────────
let ctx: AudioContext | null = null
let soundOn = true
export const setSound = (v: boolean) => (soundOn = v)
export const getSound = () => soundOn
const CHORDS = {
  done: [523.25, 659.25, 783.99], // do-mi-sol, sube
  reply: [659.25, 587.33], // mi-re, «pregunta»
  focus: [392, 523.25, 659.25, 1046.5],
  notice: [880],
}
/** Toca un acorde arpegiado. El primer sonido debe salir de un toque del usuario (política del navegador). */
export function chime(kind: keyof typeof CHORDS) {
  if (!soundOn || typeof window === 'undefined') return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const t0 = ctx.currentTime
    CHORDS[kind].forEach((f, i) => {
      const o = ctx!.createOscillator()
      const g = ctx!.createGain()
      o.type = 'sine'
      o.frequency.value = f
      const t = t0 + i * 0.09
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.08, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
      o.connect(g).connect(ctx!.destination)
      o.start(t)
      o.stop(t + 0.5)
    })
  } catch {
    /* sin audio */
  }
}

/** Vibración corta (Android; en iOS no hace nada). */
export function haptic(ms = 12) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* sin vibración */
  }
}

// ── Vacíos con la voz de Rocky ────────────────────────────────────────────────
export function RockyEmpty({ icon: Icon, title, line, action, onAction, className }: { icon: LucideIcon; title: string; line: string; action?: string; onAction?: () => void; className?: string }) {
  return (
    <Empty className={cn('border border-dashed border-border-strong py-10', className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle className="flex items-center gap-2">
          {title} <IdeaTag id="empty" />
        </EmptyTitle>
        <EmptyDescription>
          <span className="text-foreground-2">Rocky:</span> «{line}»
        </EmptyDescription>
      </EmptyHeader>
      {action && (
        <EmptyContent>
          <Button variant="secondary" size="sm" onClick={onAction}>
            {action}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}

// ── Esqueletos con la forma de cada vista ─────────────────────────────────────
export function ViewSkeleton({ view }: { view: View }) {
  const head = (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-4 w-64" />
    </div>
  )
  if (view === 'finance' || view === 'monitor')
    return (
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando">
        {head}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="gap-3 p-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-36" />
              <Skeleton className="h-3 w-20" />
            </Card>
          ))}
        </div>
        <Card className="gap-4 p-5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-48 w-full" />
        </Card>
      </div>
    )
  if (view === 'notes')
    return (
      <div className="flex flex-col gap-5" aria-busy="true" aria-label="Cargando">
        {head}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="min-h-36 gap-2.5 p-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </Card>
          ))}
        </div>
      </div>
    )
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Cargando">
      {head}
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-[13px] border border-border px-3 py-3">
            <Skeleton className="size-[18px] rounded-[5px]" />
            <Skeleton className="h-4 flex-1" style={{ maxWidth: `${60 + ((i * 17) % 30)}%` }} />
            <Skeleton className="h-3 w-14" />
          </div>
        ))}
      </div>
    </div>
  )
}
