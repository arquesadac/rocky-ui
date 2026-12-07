import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Tone } from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import { SAMPLE_RULES, describeEvent, fill, matches, type AutoEvent, type Rule, type Run } from './automations'
import { chime, haptic } from './ideas'

// ── Tipos ─────────────────────────────────────────────────────────────────────
export type TaskStatus = 'todo' | 'doing' | 'done'
export type Task = { id: string; title: string; status: TaskStatus; due?: string; project?: string; repeat?: string; notes?: string }
export type Note = { id: string; title: string; body: string; updated: number; pinned?: boolean }
export type InboxItem = { id: string; kind: 'mail' | 'alert' | 'memory' | 'reminder'; title: string; body: string; at: number; read: boolean; source?: string }
export type ChatCard = 'tasks' | 'spend' | 'server'
export type Msg = { id: string; role: 'user' | 'rocky'; text: string; at: number; card?: ChatCard; engine?: 'local' | 'nube' }
export type Focus = { until: number; minutes: number } | null
export type Tx = { id: string; date: string; desc: string; category: string; amount: number; source?: 'correo' }

// Autoarreglo del monitoreo
export type Autonomy = 'confirm' | 'auto' | 'diagnose'
export type StepState = 'ok' | 'warn' | 'error' | 'run'
export type IncidentStep = { at: number; text: string; detail?: string; state: StepState }
export type Incident = {
  id: string
  service: string
  kind: 'app' | 'sitio'
  startedAt: number
  status: 'diagnosing' | 'proposed' | 'restarting' | 'recovered' | 'failed' | 'diagnosed'
  cause?: string
  steps: IncidentStep[]
  resolvedAt?: number
  auto?: boolean
}

// Correo y avisos del banco
export type MailState = { connected: boolean; provider: 'Gmail' | 'Outlook' | 'IMAP'; account: string; folder: string; lastSync: number; noAi: boolean; read: number }
export type BankMail = { id: string; from: string; subject: string; at: number; merchant: string; amount: number; card: string; auth: string; city: string }
export type FinanceMailMode = 'auto' | 'confirm'
export type Detection = { id: string; mail: BankMail; category: string; status: 'pending' | 'added' | 'dismissed'; txId?: string }

/** Comercio → categoría sugerida (reglas locales, sin IA). */
export function suggestCategory(merchant: string) {
  const m = merchant.toLowerCase()
  if (/mercado|super|walmart|masxmenos|pricesmart|fresh/.test(m)) return 'super'
  if (/uber|gasolin|delta|total|parqueo|peaje|didi/.test(m)) return 'transporte'
  if (/cine|netflix|spotify|steam|bar|restaurante|pizza/.test(m)) return 'ocio'
  if (/farmacia|fischel|clinica|laborator/.test(m)) return 'salud'
  if (/kolbi|ice|aya|cnfl|internet|tigo|liberty/.test(m)) return 'servicios'
  if (/ferreter|epa|cemaco|hogar/.test(m)) return 'casa'
  return 'super'
}

const SAMPLE_MAILS: Omit<BankMail, 'id' | 'at'>[] = [
  { from: 'notificaciones@banco.ejemplo', subject: 'Notificación de transacción', merchant: 'AUTO MERCADO ESCAZU', amount: 18350, card: 'VISA ****4821', auth: '702913', city: 'San José, CR' },
  { from: 'notificaciones@banco.ejemplo', subject: 'Notificación de transacción', merchant: 'UBER *TRIP', amount: 4200, card: 'VISA ****4821', auth: '118204', city: 'San José, CR' },
  { from: 'notificaciones@banco.ejemplo', subject: 'Notificación de transacción', merchant: 'FARMACIA FISCHEL', amount: 9650, card: 'MC ****0077', auth: '550381', city: 'Heredia, CR' },
  { from: 'notificaciones@banco.ejemplo', subject: 'Notificación de transacción', merchant: 'CINE NOVA CINEMAS', amount: 7400, card: 'VISA ****4821', auth: '331920', city: 'San José, CR' },
]

export const PROJECTS: { value: string; label: string; tone: Tone }[] = [
  { value: 'casa', label: 'Casa', tone: 'teal' },
  { value: 'trabajo', label: 'Trabajo', tone: 'blue' },
  { value: 'rocky', label: 'Rocky', tone: 'violet' },
  { value: 'finanzas', label: 'Finanzas', tone: 'amber' },
]
export const CATEGORIES: { value: string; label: string; tone: Tone }[] = [
  { value: 'super', label: 'Súper', tone: 'olive' },
  { value: 'casa', label: 'Casa', tone: 'teal' },
  { value: 'transporte', label: 'Transporte', tone: 'blue' },
  { value: 'servicios', label: 'Servicios', tone: 'amber' },
  { value: 'ocio', label: 'Ocio', tone: 'rose' },
  { value: 'salud', label: 'Salud', tone: 'coral' },
]

const pad = (n: number) => String(n).padStart(2, '0')
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const dayAt = (offset: number, hm: string) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${ymd(d)}T${hm}`
}
const ago = (min: number) => Date.now() - min * 60_000

// ── Datos de ejemplo ──────────────────────────────────────────────────────────
const TASKS: Task[] = [
  { id: 't1', title: 'Renovar certificado de *.ejemplo.com', status: 'todo', due: dayAt(0, '12:00'), project: 'trabajo' },
  { id: 't2', title: 'Revisar respaldo de la VPS', status: 'done', due: dayAt(0, '09:00'), project: 'rocky' },
  { id: 't3', title: 'Llamar al contador', status: 'todo', due: dayAt(0, '16:00'), project: 'finanzas' },
  { id: 't4', title: 'Pagar internet', status: 'todo', due: dayAt(-1, '18:00'), project: 'casa', repeat: 'monthly' },
  { id: 't5', title: 'Migrar SecureVault a @rocky/ui', status: 'doing', due: dayAt(2, '10:00'), project: 'rocky' },
  { id: 't6', title: 'Preparar demo del lunes', status: 'doing', due: dayAt(1, '09:30'), project: 'trabajo' },
  { id: 't7', title: 'Comprar filtros de agua', status: 'todo', project: 'casa' },
  { id: 't8', title: 'Actualizar Coolify', status: 'done', project: 'rocky' },
  { id: 't9', title: 'Revisar presupuesto de diciembre', status: 'todo', due: dayAt(3, '20:00'), project: 'finanzas' },
]
const NOTES: Note[] = [
  { id: 'n1', title: 'Ideas para Rocky', body: 'Briefing de voz por la mañana. Resumen semanal de gastos. Avisar cuando un certificado esté a 15 días.', updated: ago(40), pinned: true },
  { id: 'n2', title: 'Despliegue Coolify', body: 'Imagen en GHCR, autodeploy con webhook. Revisar que el healthcheck espere 20 s antes de reiniciar.', updated: ago(60 * 26) },
  { id: 'n3', title: 'Compras', body: 'Café, avena, filtros de agua, pilas AA.', updated: ago(60 * 50) },
  { id: 'n4', title: 'Lecturas', body: 'Project Hail Mary (otra vez). Designing Data-Intensive Applications, cap. 7.', updated: ago(60 * 24 * 5) },
]
const INBOX: InboxItem[] = [
  { id: 'i1', kind: 'alert', title: 'Certificado por vencer', body: '*.ejemplo.com vence en 12 días. ¿Creo una tarea para renovarlo, pregunta?', at: ago(15), read: false, source: 'Monitoreo' },
  { id: 'i2', kind: 'mail', title: 'Factura de Hostinger', body: 'Tu factura de diciembre está disponible: ₡6 900. Vence el 15.', at: ago(95), read: false, source: 'Correo' },
  { id: 'i3', kind: 'memory', title: '¿Recordar esto?', body: 'Prefieres las reuniones después de las 10:00.', at: ago(60 * 5), read: false, source: 'Memoria' },
  { id: 'i4', kind: 'reminder', title: 'Revisión de la tarde', body: 'Quedan 2 tareas de hoy. ¿Las movemos a mañana?', at: ago(60 * 20), read: true, source: 'Rocky' },
]
const CHAT: Msg[] = [
  { id: 'm0a', role: 'user', text: 'Recuérdame pagar el internet mañana', at: ago(60 * 22) },
  { id: 'm0b', role: 'rocky', text: 'Listo. Tarea **Pagar internet** para mañana a las 18:00. Cada mes, ¿sí, pregunta?', at: ago(60 * 22 - 1), engine: 'local' },
  { id: 'm1', role: 'user', text: '¿Qué tengo hoy?', at: ago(32) },
  {
    id: 'm2',
    role: 'rocky',
    text: 'Tres tareas, una ya hecha. **Renovar certificado** a las 12:00 y **llamar al contador** a las 16:00. Internet vencido desde ayer. ¿Empiezo modo enfoque, pregunta?',
    at: ago(31),
    card: 'tasks',
    engine: 'nube',
  },
]
const TXS: Tx[] = [
  { id: 'x1', date: dayAt(0, '10:12'), desc: 'Supermercado', category: 'super', amount: -28450 },
  { id: 'x2', date: dayAt(-1, '19:40'), desc: 'Cine', category: 'ocio', amount: -9800 },
  { id: 'x3', date: dayAt(-2, '08:05'), desc: 'Gasolina', category: 'transporte', amount: -25000 },
  { id: 'x4', date: dayAt(-3, '12:00'), desc: 'Pago de cliente', category: 'ingreso', amount: 650000 },
  { id: 'x5', date: dayAt(-4, '09:30'), desc: 'Farmacia', category: 'salud', amount: -12300 },
  { id: 'x6', date: dayAt(-5, '18:20'), desc: 'Internet', category: 'servicios', amount: -19900 },
  { id: 'x7', date: dayAt(-6, '13:15'), desc: 'Ferretería', category: 'casa', amount: -14500 },
  { id: 'x8', date: dayAt(-8, '11:00'), desc: 'Supermercado', category: 'super', amount: -41200 },
]

const INCIDENTS: Incident[] = [
  {
    id: 'inc0',
    service: 'securevault',
    kind: 'app',
    startedAt: ago(60 * 26),
    resolvedAt: ago(60 * 26 - 3),
    status: 'recovered',
    cause: 'Sin memoria (OOM) tras un pico de uso',
    auto: false,
    steps: [
      { at: ago(60 * 26), text: 'securevault no responde', detail: '3 chequeos seguidos con 502', state: 'error' },
      { at: ago(60 * 26 - 1), text: 'Coolify: exited (137)', detail: 'El contenedor se detuvo por falta de memoria', state: 'warn' },
      { at: ago(60 * 26 - 2), text: 'Reinicio confirmado por ti', state: 'ok' },
      { at: ago(60 * 26 - 3), text: 'De vuelta en 41 s', state: 'ok' },
    ],
  },
]
const DETECTIONS: Detection[] = [
  {
    id: 'd0',
    mail: { id: 'mail0', from: 'notificaciones@banco.ejemplo', subject: 'Notificación de transacción', at: ago(60 * 3), merchant: 'DELTA SANTA ANA', amount: 25000, card: 'VISA ****4821', auth: '440128', city: 'San José, CR' },
    category: 'transporte',
    status: 'added',
    txId: 'x3',
  },
]

const SAMPLE_RUNS: Run[] = [
  { id: 'run0', ruleId: 'r1', ruleName: 'Uber → Transporte', at: ago(180), event: 'Aviso del banco: Uber *Trip · ₡3 900', results: ['Categoría cambiada a transporte'], ok: true },
  { id: 'run1', ruleId: 'r3', ruleName: 'Caída nocturna', at: ago(60 * 26), event: 'securevault se cayó', results: ['Dejado en la bandeja, sin sonido', 'Rocky reiniciará el servicio al terminar el diagnóstico'], ok: true },
]

// ── Contexto ──────────────────────────────────────────────────────────────────
type Store = {
  tasks: Task[]
  addTask: (t: Omit<Task, 'id' | 'status'> & { status?: TaskStatus }) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  removeTask: (id: string) => void
  notes: Note[]
  saveNote: (n: Partial<Note> & { title: string; body: string }) => void
  removeNote: (id: string) => void
  inbox: InboxItem[]
  markRead: (id: string, read?: boolean) => void
  dismiss: (id: string) => void
  chat: Msg[]
  send: (text: string) => void
  thinking: boolean
  listening: boolean
  dictate: () => void
  celebrating: boolean
  focusWeek: number
  focus: Focus
  startFocus: (minutes: number) => void
  stopFocus: () => void
  txs: Tx[]
  addTx: (t: Omit<Tx, 'id'>) => void
  removeTx: (id: string) => void
  // Autoarreglo
  autonomy: Autonomy
  setAutonomy: (a: Autonomy) => void
  incidents: Incident[]
  simulateOutage: () => void
  restart: (incidentId: string) => void
  // Correo
  mail: MailState
  setMail: (p: Partial<MailState>) => void
  syncMail: () => void
  financeMailMode: FinanceMailMode
  setFinanceMailMode: (m: FinanceMailMode) => void
  detections: Detection[]
  simulateBankMail: () => void
  confirmDetection: (id: string, category?: string) => void
  dismissDetection: (id: string) => void
  undoDetection: (id: string) => void
  setDetectionCategory: (id: string, category: string) => void
  // Automatizaciones
  rules: Rule[]
  runs: Run[]
  saveRule: (r: Omit<Rule, 'id' | 'runs'> & { id?: string }) => string
  removeRule: (id: string) => void
  toggleRule: (id: string, enabled: boolean) => void
  fireEvent: (ev: AutoEvent, opts?: { onlyRule?: string; test?: boolean }) => number
  now: number
}
const Ctx = createContext<Store | null>(null)

let seq = 100
const id = (p: string) => `${p}${++seq}`

/** Respuestas de ejemplo de Rocky (sin IA real en la prueba de concepto). */
function reply(text: string, tasks: Task[]): Pick<Msg, 'text' | 'card' | 'engine'> {
  const q = text.toLowerCase()
  const pending = tasks.filter((t) => t.status !== 'done')
  if (/tarea|pendiente|hoy|hacer|mañana/.test(q))
    return { text: `Quedan **${pending.length} pendientes**. Aquí las de hoy, márcalas desde aquí. ¿Te recuerdo 15 min antes, pregunta?`, card: 'tasks', engine: 'local' }
  if (/gast|dinero|finanz|presupuesto/.test(q)) return { text: 'Este mes llevas **₡151 150** de **₡300 000**. Súper es lo más alto. Bien, no mal.', card: 'spend', engine: 'local' }
  if (/servidor|vps|cpu|disco/.test(q)) return { text: 'Servidor bien bien bien. 6 de 7 contenedores arriba; el respaldo terminó a las 03:00.', card: 'server', engine: 'local' }
  if (/enfoque|concentr/.test(q)) return { text: 'Puedo empezar modo enfoque. Silencio los avisos y te aviso al terminar. ¿25 minutos, pregunta?', engine: 'local' }
  if (/hola|buen/.test(q)) return { text: '¡Hola! Rocky listo. ¿Qué construimos hoy, pregunta?', engine: 'local' }
  return { text: 'Entendido. Lo anoto. Asombroso, asombroso. ¿Algo más, pregunta?', engine: 'nube' }
}

const isTodayPending = (t: Task, now: number) => t.status !== 'done' && (when(t.due, now).today || when(t.due, now).late)

export function RockyProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState(TASKS)
  const [notes, setNotes] = useState(NOTES)
  const [inbox, setInbox] = useState(INBOX)
  const [chat, setChat] = useState(CHAT)
  const [thinking, setThinking] = useState(false)
  const [focus, setFocus] = useState<Focus>(null)
  const [txs, setTxs] = useState(TXS)
  const [now, setNow] = useState(Date.now())
  const [listening, setListening] = useState(false)
  const [celebrateUntil, setCelebrateUntil] = useState(0)
  const [focusWeek, setFocusWeek] = useState(95)
  const [autonomy, setAutonomy] = useState<Autonomy>('confirm')
  const [incidents, setIncidents] = useState<Incident[]>(INCIDENTS)
  const [mail, setMailState] = useState<MailState>({ connected: true, provider: 'Gmail', account: 'yo@ejemplo.com', folder: 'Rocky/Bancos', lastSync: ago(1), noAi: true, read: 37 })
  const [financeMailMode, setFinanceMailMode] = useState<FinanceMailMode>('auto')
  const [detections, setDetections] = useState<Detection[]>(DETECTIONS)
  const [rules, setRules] = useState<Rule[]>(SAMPLE_RULES)
  const [runs, setRuns] = useState<Run[]>(SAMPLE_RUNS)
  const rulesRef = useRef(rules)
  rulesRef.current = rules
  const notesRef = useRef(notes)
  notesRef.current = notes
  /** Una regla con «reiniciar» coincidió con la caída en curso: el autoarreglo actúa sin preguntar. */
  const ruleRestart = useRef(false)
  const mailSeq = useRef(0)
  // Valores actuales para los temporizadores y acciones (sin efectos dentro de actualizadores de estado).
  const autonomyRef = useRef(autonomy)
  autonomyRef.current = autonomy
  const mailModeRef = useRef(financeMailMode)
  mailModeRef.current = financeMailMode
  const detectionsRef = useRef(detections)
  detectionsRef.current = detections
  const tasksRef = useRef(tasks)
  tasksRef.current = tasks

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (focus && now >= focus.until) {
      setFocusWeek((m) => m + focus.minutes)
      setFocus(null)
      fireEvent({ kind: 'focus_end', minutes: focus.minutes })
      chime('focus')
      haptic(30)
      setCelebrateUntil(Date.now() + 2400)
    }
  }, [focus, now])

  /** Ejecuta las reglas que coinciden con un evento. Devuelve cuántas se dispararon. */
  const fireEvent = (ev: AutoEvent, opts: { onlyRule?: string; test?: boolean } = {}) => {
    const list = rulesRef.current.filter((r) => (opts.onlyRule ? r.id === opts.onlyRule && matches({ ...r, enabled: true }, ev) : matches(r, ev)))
    const today = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const dayStr = (off: number) => {
      const d = new Date(today)
      d.setDate(d.getDate() + off)
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    }
    for (const r of list) {
      const results: string[] = []
      const tag = opts.test ? ' (prueba)' : ''
      for (const a of r.actions) {
        const text = a.text ? fill(a.text, ev) : ''
        switch (a.type) {
          case 'notify':
            chime('notice')
            toast(text || r.name, { description: `Automatización «${r.name}»${tag}` })
            setInbox((l) => [{ id: id('i'), kind: 'reminder', title: text || r.name, body: `${describeEvent(ev)}.`, at: Date.now(), read: false, source: `Automatización${tag}` }, ...l])
            results.push('Aviso con sonido enviado')
            break
          case 'inbox':
            setInbox((l) => [{ id: id('i'), kind: 'reminder', title: text || r.name, body: `${describeEvent(ev)}.`, at: Date.now(), read: false, source: `Automatización${tag}` }, ...l])
            results.push('Dejado en la bandeja, sin sonido')
            break
          case 'task': {
            const title = text || 'Tarea de automatización'
            const due = a.when === 'hoy' ? `${dayStr(0)}T18:00` : a.when === 'mañana' ? `${dayStr(1)}T09:00` : undefined
            setTasks((l) => [{ id: id('t'), status: 'todo', title, due, project: a.project }, ...l])
            results.push(`Tarea creada: «${title}»`)
            break
          }
          case 'category':
            if (ev.kind === 'bank' && a.category) {
              if (ev.txId) setTxs((t) => t.map((x) => (x.id === ev.txId ? { ...x, category: a.category! } : x)))
              if (ev.detectionId) setDetections((l) => l.map((d) => (d.id === ev.detectionId ? { ...d, category: a.category! } : d)))
              results.push(`Categoría cambiada a ${a.category}`)
            }
            break
          case 'note': {
            const title = a.note || 'Registro'
            const line = `• ${new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(Date.now())} — ${text || describeEvent(ev)}`
            const existing = notesRef.current.find((n) => n.title.toLowerCase() === title.toLowerCase())
            setNotes((l) => (existing ? l.map((n) => (n.id === existing.id ? { ...n, body: `${n.body}\n${line}`.trim(), updated: Date.now() } : n)) : [{ id: id('n'), title, body: line, updated: Date.now() }, ...l]))
            results.push(`Añadido a la nota «${title}»`)
            break
          }
          case 'summarize':
            setChat((c) => [...c, { id: id('m'), role: 'rocky', at: Date.now(), engine: 'local', text: `Por la automatización «${r.name}»: ${describeEvent(ev)}. ${ev.kind === 'schedule' ? 'Esta semana: **9 tareas hechas**, **₡151 150** gastados y **4 h 10 min** de enfoque. ¿Planeamos la próxima, pregunta?' : 'Te lo dejo aquí para que no se pierda.'}` }])
            results.push('Resumen enviado al chat')
            break
          case 'focus':
            setFocus({ until: Date.now() + (a.minutes ?? 25) * 60_000, minutes: a.minutes ?? 25 })
            results.push(`Enfoque de ${a.minutes ?? 25} min iniciado`)
            break
          case 'restart':
            if (ev.kind === 'monitor') {
              if (autonomyRef.current === 'diagnose') results.push('No reinicia: tu autonomía es «solo diagnóstico»')
              else {
                ruleRestart.current = !opts.test
                results.push(opts.test ? 'Reiniciaría el servicio (en prueba no se toca)' : 'Rocky reiniciará el servicio al terminar el diagnóstico')
              }
            }
            break
        }
      }
      const run: Run = { id: id('run'), ruleId: r.id, ruleName: r.name, at: Date.now(), event: describeEvent(ev), results, ok: results.length > 0, test: opts.test }
      setRuns((l) => [run, ...l].slice(0, 40))
      if (!opts.test) setRules((l) => l.map((x) => (x.id === r.id ? { ...x, runs: x.runs + 1, lastRun: Date.now() } : x)))
    }
    return list.length
  }

  /** Simula el reinicio: Coolify reinicia, Rocky espera a que el sitio responda y avisa. */
  const finishRestart = (iid: string, auto: boolean) => {
    window.setTimeout(() => {
      setIncidents((l) =>
        l.map((x) =>
          x.id === iid
            ? { ...x, status: 'recovered', auto, resolvedAt: Date.now(), steps: [...x.steps, { at: Date.now(), text: 'Coolify: running · el sitio responde 200', state: 'ok' }, { at: Date.now(), text: `De vuelta en ${Math.round((Date.now() - x.startedAt) / 1000)} s`, state: 'ok' }] }
            : x,
        ),
      )
      setInbox((l) => [{ id: `i${Date.now()}`, kind: 'reminder', title: 'blog volvió', body: auto ? 'Lo reinicié solo, como pediste. Te dejo el diagnóstico en Monitoreo.' : 'Reinicio hecho. Te dejo el diagnóstico en Monitoreo.', at: Date.now(), read: false, source: 'Autoarreglo' }, ...l])
      chime('done')
    }, 2600)
  }

  const send = useCallback(
    (text: string) => {
      setChat((c) => [...c, { id: id('m'), role: 'user', text, at: Date.now() }])
      setThinking(true)
      window.setTimeout(() => {
        setChat((c) => [...c, { id: id('m'), role: 'rocky', at: Date.now(), ...reply(text, tasks) }])
        setThinking(false)
        chime('reply')
      }, 1300)
    },
    [tasks],
  )

  const value = useMemo<Store>(
    () => ({
      tasks,
      addTask: (t) => setTasks((l) => [{ id: id('t'), status: 'todo', ...t }, ...l]),
      updateTask: (tid, patch) => {
        const l = tasksRef.current
        const next = l.map((t) => (t.id === tid ? { ...t, ...patch } : t))
        if (patch.status === 'done') {
          const done = l.find((t) => t.id === tid)
          if (done && done.status !== 'done') window.setTimeout(() => fireEvent({ kind: 'task_done', title: done.title, project: done.project }), 0)
          haptic()
          // Última tarea del día: celebración (destello del orbe y acorde completo).
          const wasPending = l.some((t) => isTodayPending(t, Date.now()))
          if (wasPending && !next.some((t) => isTodayPending(t, Date.now()))) {
            chime('focus')
            setCelebrateUntil(Date.now() + 2400)
          } else chime('done')
        }
        tasksRef.current = next
        setTasks(next)
      },
      removeTask: (tid) => setTasks((l) => l.filter((t) => t.id !== tid)),
      notes,
      saveNote: (n) =>
        setNotes((l) => (n.id ? l.map((x) => (x.id === n.id ? { ...x, ...n, updated: Date.now() } : x)) : [{ id: id('n'), updated: Date.now(), ...n }, ...l])),
      removeNote: (nid) => setNotes((l) => l.filter((n) => n.id !== nid)),
      inbox,
      markRead: (iid, read = true) => setInbox((l) => l.map((i) => (i.id === iid ? { ...i, read } : i))),
      dismiss: (iid) => setInbox((l) => l.filter((i) => i.id !== iid)),
      chat,
      send,
      thinking,
      listening,
      dictate: () => {
        setListening(true)
        window.setTimeout(() => {
          setListening(false)
          setChat((c) => [...c, { id: id('m'), role: 'user', text: '¿Qué tengo mañana?', at: Date.now() }])
          setThinking(true)
          window.setTimeout(() => {
            setChat((c) => [...c, { id: id('m'), role: 'rocky', at: Date.now(), ...reply('mañana', tasks) }])
            setThinking(false)
            chime('reply')
          }, 1100)
        }, 2200)
      },
      celebrating: now < celebrateUntil,
      focusWeek,
      focus,
      startFocus: (minutes) => setFocus({ until: Date.now() + minutes * 60_000, minutes }),
      stopFocus: () => {
        if (focus) setFocusWeek((m) => m + Math.round((focus.minutes * 60_000 - (focus.until - Date.now())) / 60_000))
        setFocus(null)
        haptic()
      },
      txs,
      addTx: (t) => setTxs((l) => [{ id: id('x'), ...t }, ...l]),
      removeTx: (xid) => setTxs((l) => l.filter((t) => t.id !== xid)),
      autonomy,
      setAutonomy,
      incidents,
      simulateOutage: () => {
        const iid = id('inc')
        const t0 = Date.now()
        const step = (text: string, state: StepState, detail?: string): IncidentStep => ({ at: Date.now(), text, state, detail })
        const patch = (fn: (i: Incident) => Incident) => setIncidents((l) => l.map((x) => (x.id === iid ? fn(x) : x)))
        setIncidents((l) => [{ id: iid, service: 'blog', kind: 'sitio', startedAt: t0, status: 'diagnosing', steps: [step('blog.ejemplo.com no responde', 'error', '3 chequeos seguidos con 503')] }, ...l])
        setInbox((l) => [{ id: id('i'), kind: 'alert', title: 'blog está caído', body: 'Rocky está revisando qué pasó.', at: Date.now(), read: false, source: 'Monitoreo' }, ...l])
        ruleRestart.current = false
        fireEvent({ kind: 'monitor', service: 'blog', hour: new Date().getHours() })
        chime('notice')
        const plan: [number, IncidentStep][] = [
          [1100, step('Coolify: el contenedor «blog» está exited (1)', 'warn', 'Se detuvo hace 2 min; sin deploys en curso')],
          [2200, step('Registros: «Error: connect ECONNREFUSED redis:6379»', 'warn', 'Últimas 50 líneas leídas')],
          [3100, step('Redis está en marcha y el último deploy (a3f91c2) fue correcto', 'ok', 'Probable caída transitoria al reiniciar Redis')],
        ]
        plan.forEach(([ms, st]) => window.setTimeout(() => patch((i) => ({ ...i, steps: [...i.steps, { ...st, at: Date.now() }] })), ms))
        window.setTimeout(() => {
          {
            // Una automatización con «reiniciar» que coincidió hace que actúe sin preguntar (si la autonomía lo permite).
            const mode = ruleRestart.current && autonomyRef.current !== 'diagnose' ? 'auto' : autonomyRef.current
            ruleRestart.current = false
            patch((i) => ({ ...i, cause: 'Arrancó antes que Redis y no reintentó', status: mode === 'diagnose' ? 'diagnosed' : mode === 'auto' ? 'restarting' : 'proposed', steps: [...i.steps, step(mode === 'diagnose' ? 'Diagnóstico listo: reiniciar «blog» debería bastar' : mode === 'auto' ? 'Reiniciando «blog» (autonomía: reinicia solo)' : 'Propuesta: reiniciar «blog»', mode === 'auto' ? 'run' : 'ok')] }))
            if (mode === 'auto') finishRestart(iid, true)
            else setInbox((l) => [{ id: id('i'), kind: 'alert', title: mode === 'diagnose' ? 'Diagnóstico de blog' : '¿Reinicio blog?', body: 'Arrancó antes que Redis y no reintentó. Reiniciar el contenedor debería bastar.', at: Date.now(), read: false, source: 'Autoarreglo' }, ...l])
          }
        }, 3900)
      },
      restart: (iid) => {
        setIncidents((l) => l.map((x) => (x.id === iid ? { ...x, status: 'restarting', steps: [...x.steps, { at: Date.now(), text: 'Reinicio confirmado por ti', state: 'run' }] } : x)))
        finishRestart(iid, false)
      },
      mail,
      setMail: (p) => setMailState((m) => ({ ...m, ...p })),
      syncMail: () => setMailState((m) => ({ ...m, lastSync: Date.now() })),
      financeMailMode,
      setFinanceMailMode,
      detections,
      simulateBankMail: () => {
        const base = SAMPLE_MAILS[mailSeq.current++ % SAMPLE_MAILS.length]
        const m: BankMail = { ...base, id: id('mail'), at: Date.now(), auth: String(100000 + Math.floor(Math.random() * 899999)) }
        const cat = suggestCategory(m.merchant)
        const did = id('d')
        setMailState((x) => ({ ...x, lastSync: Date.now(), read: x.read + 1 }))
        chime('notice')
        {
          const mode = mailModeRef.current
          let xid: string | undefined
          if (mode === 'auto') {
            xid = id('x')
            const tx = xid
            setTxs((l) => [{ id: tx, date: localNow(), desc: titleCase(m.merchant), category: cat, amount: -m.amount, source: 'correo' }, ...l])
            setDetections((l) => [{ id: did, mail: m, category: cat, status: 'added', txId: tx }, ...l])
          } else setDetections((l) => [{ id: did, mail: m, category: cat, status: 'pending' }, ...l])
          fireEvent({ kind: 'bank', merchant: titleCase(m.merchant), amount: m.amount, category: cat, card: m.card, detectionId: did, txId: xid })
          setInbox((l) => [{ id: id('i'), kind: 'mail', title: mode === 'auto' ? `Gasto anotado: ${titleCase(m.merchant)}` : `¿Anoto ${titleCase(m.merchant)}?`, body: `${money(m.amount)} con ${m.card}. Llegó por correo del banco.`, at: Date.now(), read: false, source: 'Correo → Finanzas' }, ...l])
        }
      },
      confirmDetection: (did, category) => {
        const d = detectionsRef.current.find((x) => x.id === did)
        if (!d || d.status !== 'pending') return
        const xid = id('x')
        const cat = category ?? d.category
        setTxs((t) => [{ id: xid, date: localNow(), desc: titleCase(d.mail.merchant), category: cat, amount: -d.mail.amount, source: 'correo' }, ...t])
        setDetections((l) => l.map((x) => (x.id === did ? { ...x, category: cat, status: 'added', txId: xid } : x)))
      },
      dismissDetection: (did) => setDetections((l) => l.map((d) => (d.id === did ? { ...d, status: 'dismissed' } : d))),
      undoDetection: (did) => {
        const d = detectionsRef.current.find((x) => x.id === did)
        if (d?.txId) setTxs((t) => t.filter((x) => x.id !== d.txId))
        setDetections((l) => l.map((x) => (x.id === did ? { ...x, status: 'pending', txId: undefined } : x)))
      },
      rules,
      runs,
      saveRule: (r) => {
        const rid = r.id ?? id('r')
        setRules((l) => (r.id ? l.map((x) => (x.id === r.id ? { ...x, ...r, id: rid } : x)) : [{ ...r, id: rid, runs: 0 }, ...l]))
        return rid
      },
      removeRule: (rid) => setRules((l) => l.filter((r) => r.id !== rid)),
      toggleRule: (rid, enabled) => setRules((l) => l.map((r) => (r.id === rid ? { ...r, enabled } : r))),
      fireEvent,
      setDetectionCategory: (did, category) => {
        const d = detectionsRef.current.find((x) => x.id === did)
        if (d?.txId) setTxs((t) => t.map((x) => (x.id === d.txId ? { ...x, category } : x)))
        setDetections((l) => l.map((x) => (x.id === did ? { ...x, category } : x)))
      },
      now,
    }),
    [tasks, notes, inbox, chat, send, thinking, listening, celebrateUntil, focusWeek, focus, txs, now, autonomy, incidents, mail, financeMailMode, detections, rules, runs],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useRocky() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useRocky necesita <RockyProvider>')
  return c
}

// ── Utilidades de fecha ───────────────────────────────────────────────────────
const timeFmt = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false })
const dayFmt = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' })

export function parseLocal(v?: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v ?? '')
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)) : null
}

/** «Hoy 16:00», «Mañana 09:30», «Ayer», «vie 12 dic». */
export function when(due: string | undefined, now: number): { text: string; late: boolean; today: boolean } {
  const d = parseLocal(due)
  if (!d) return { text: '', late: false, today: false }
  const n = new Date(now)
  const start = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()
  const diff = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - start) / 86_400_000)
  const hasTime = /T\d{2}:\d{2}/.test(due ?? '')
  const t = hasTime ? ` ${timeFmt.format(d)}` : ''
  const late = hasTime ? d.getTime() < now && diff <= 0 : diff < 0
  if (diff === 0) return { text: `Hoy${t}`, late, today: true }
  if (diff === 1) return { text: `Mañana${t}`, late: false, today: false }
  if (diff === -1) return { text: 'Ayer', late: true, today: false }
  return { text: dayFmt.format(d).replace('.', ''), late: diff < 0, today: false }
}

export function relTime(at: number, now: number) {
  const m = Math.round((now - at) / 60_000)
  if (m < 1) return 'ahora'
  if (m < 60) return `hace ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `hace ${h} h`
  return `hace ${Math.round(h / 24)} d`
}

export const money = (n: number) => n.toLocaleString('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 })

export function clock(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const localNow = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
/** «AUTO MERCADO ESCAZU» → «Auto Mercado Escazu». */
export const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s*])\p{L}/gu, (c) => c.toUpperCase())
