// Motor de automatizaciones de la PoC: «Cuando pasa X, si se cumple Y, haz Z».
// Todo es local y simulado; la forma de los datos es la que tendría el backend.

export type TriggerType = 'bank' | 'mail' | 'task_done' | 'monitor' | 'schedule' | 'focus_end'
export type Op = 'contains' | 'equals' | 'gt' | 'lt' | 'is'
export type Condition = { field: string; op: Op; value: string }
export type ActionType = 'notify' | 'inbox' | 'task' | 'category' | 'note' | 'summarize' | 'focus' | 'restart'
export type Action = { type: ActionType; text?: string; when?: 'hoy' | 'mañana' | 'sin fecha'; project?: string; category?: string; note?: string; minutes?: number; sound?: boolean }
export type Rule = {
  id: string
  name: string
  enabled: boolean
  trigger: { type: TriggerType; time?: string; days?: number[] }
  conditions: Condition[]
  actions: Action[]
  runs: number
  lastRun?: number
  createdBy?: 'tú' | 'Rocky' | 'plantilla'
}
export type Run = { id: string; ruleId: string; ruleName: string; at: number; event: string; results: string[]; ok: boolean; test?: boolean }

/** Evento que llega al motor (lo emiten el correo, el banco, Monitoreo, Tareas…). */
export type AutoEvent =
  | { kind: 'bank'; merchant: string; amount: number; category: string; card: string; detectionId?: string; txId?: string }
  | { kind: 'mail'; from: string; subject: string }
  | { kind: 'task_done'; title: string; project?: string }
  | { kind: 'monitor'; service: string; hour: number }
  | { kind: 'schedule'; time: string; day: number }
  | { kind: 'focus_end'; minutes: number }

// ── Catálogos ─────────────────────────────────────────────────────────────────
export const TRIGGERS: { value: TriggerType; label: string; phrase: string; hint: string }[] = [
  { value: 'bank', label: 'Aviso del banco', phrase: 'llegue un aviso de compra del banco', hint: 'Desde el correo, ya leído.' },
  { value: 'mail', label: 'Correo nuevo', phrase: 'llegue un correo', hint: 'De la carpeta que Rocky lee.' },
  { value: 'task_done', label: 'Tarea completada', phrase: 'completes una tarea', hint: 'Cualquier tarea o de un proyecto.' },
  { value: 'monitor', label: 'Servicio caído', phrase: 'un servicio se caiga', hint: 'Apps, bases y sitios de Monitoreo.' },
  { value: 'schedule', label: 'A una hora', phrase: 'sea la hora', hint: 'Días de la semana y hora.' },
  { value: 'focus_end', label: 'Fin del enfoque', phrase: 'termine un enfoque', hint: 'Al acabar el temporizador.' },
]

type FieldDef = { value: string; label: string; kind: 'text' | 'number' | 'choice' | 'bool'; choices?: { value: string; label: string }[]; unit?: string }
export const CATEGORY_CHOICES = [
  { value: 'super', label: 'Súper' },
  { value: 'casa', label: 'Casa' },
  { value: 'transporte', label: 'Transporte' },
  { value: 'servicios', label: 'Servicios' },
  { value: 'ocio', label: 'Ocio' },
  { value: 'salud', label: 'Salud' },
]
export const PROJECT_CHOICES = [
  { value: 'casa', label: 'Casa' },
  { value: 'trabajo', label: 'Trabajo' },
  { value: 'rocky', label: 'Rocky' },
  { value: 'finanzas', label: 'Finanzas' },
]
export const FIELDS: Record<TriggerType, FieldDef[]> = {
  bank: [
    { value: 'amount', label: 'el monto', kind: 'number', unit: '₡' },
    { value: 'merchant', label: 'el comercio', kind: 'text' },
    { value: 'category', label: 'la categoría', kind: 'choice', choices: CATEGORY_CHOICES },
  ],
  mail: [
    { value: 'from', label: 'el remitente', kind: 'text' },
    { value: 'subject', label: 'el asunto', kind: 'text' },
  ],
  task_done: [
    { value: 'project', label: 'el proyecto', kind: 'choice', choices: PROJECT_CHOICES },
    { value: 'title', label: 'el título', kind: 'text' },
  ],
  monitor: [
    { value: 'service', label: 'el servicio', kind: 'text' },
    { value: 'night', label: 'es de noche (22–6 h)', kind: 'bool' },
  ],
  schedule: [],
  focus_end: [{ value: 'minutes', label: 'los minutos', kind: 'number', unit: 'min' }],
}
export const OPS: Record<FieldDef['kind'], { value: Op; label: string }[]> = {
  text: [
    { value: 'contains', label: 'contiene' },
    { value: 'equals', label: 'es' },
  ],
  number: [
    { value: 'gt', label: 'es mayor que' },
    { value: 'lt', label: 'es menor que' },
  ],
  choice: [{ value: 'equals', label: 'es' }],
  bool: [{ value: 'is', label: 'sí' }],
}

export const ACTIONS: { value: ActionType; label: string; for?: TriggerType[] }[] = [
  { value: 'notify', label: 'Avisarme con sonido' },
  { value: 'inbox', label: 'Dejarlo en la bandeja, sin sonido' },
  { value: 'task', label: 'Crear una tarea' },
  { value: 'category', label: 'Poner categoría al gasto', for: ['bank'] },
  { value: 'note', label: 'Añadir a una nota' },
  { value: 'summarize', label: 'Que Rocky me lo resuma en el chat' },
  { value: 'focus', label: 'Empezar un enfoque' },
  { value: 'restart', label: 'Reiniciar el servicio (según tu autonomía)', for: ['monitor'] },
]

/** Variables que se pueden usar en los textos, por disparador. */
export const VARS: Record<TriggerType, string[]> = {
  bank: ['{comercio}', '{monto}', '{tarjeta}'],
  mail: ['{de}', '{asunto}'],
  task_done: ['{tarea}', '{proyecto}'],
  monitor: ['{servicio}'],
  schedule: ['{hora}'],
  focus_end: ['{minutos}'],
}

const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const money = (n: number) => n.toLocaleString('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 })

// ── Evaluación ────────────────────────────────────────────────────────────────
function fieldValue(ev: AutoEvent, field: string): string | number | boolean | undefined {
  switch (ev.kind) {
    case 'bank':
      return field === 'amount' ? ev.amount : field === 'merchant' ? ev.merchant : field === 'category' ? ev.category : undefined
    case 'mail':
      return field === 'from' ? ev.from : field === 'subject' ? ev.subject : undefined
    case 'task_done':
      return field === 'project' ? (ev.project ?? '') : field === 'title' ? ev.title : undefined
    case 'monitor':
      return field === 'service' ? ev.service : field === 'night' ? ev.hour >= 22 || ev.hour < 6 : undefined
    case 'focus_end':
      return field === 'minutes' ? ev.minutes : undefined
    default:
      return undefined
  }
}

export function matches(rule: Rule, ev: AutoEvent): boolean {
  if (!rule.enabled || rule.trigger.type !== ev.kind) return false
  if (ev.kind === 'schedule') {
    const t = rule.trigger
    return (!t.time || t.time === ev.time) && (!t.days?.length || t.days.includes(ev.day))
  }
  return rule.conditions.every((c) => {
    const v = fieldValue(ev, c.field)
    if (v === undefined) return false
    const want = c.value.trim().toLowerCase()
    switch (c.op) {
      case 'contains':
        return String(v).toLowerCase().includes(want)
      case 'equals':
        return String(v).toLowerCase() === want
      case 'gt':
        return Number(v) > Number(c.value)
      case 'lt':
        return Number(v) < Number(c.value)
      case 'is':
        return v === true
    }
  })
}

/** Sustituye {variables} con los datos del evento. */
export function fill(text: string, ev: AutoEvent): string {
  const map: Record<string, string> = {}
  if (ev.kind === 'bank') Object.assign(map, { comercio: ev.merchant, monto: money(ev.amount), tarjeta: ev.card })
  if (ev.kind === 'mail') Object.assign(map, { de: ev.from, asunto: ev.subject })
  if (ev.kind === 'task_done') Object.assign(map, { tarea: ev.title, proyecto: ev.project ?? 'sin proyecto' })
  if (ev.kind === 'monitor') Object.assign(map, { servicio: ev.service })
  if (ev.kind === 'schedule') Object.assign(map, { hora: ev.time })
  if (ev.kind === 'focus_end') Object.assign(map, { minutos: String(ev.minutes) })
  return text.replace(/\{(\w+)\}/g, (m, k) => map[k] ?? m)
}

export function describeEvent(ev: AutoEvent): string {
  switch (ev.kind) {
    case 'bank':
      return `Aviso del banco: ${ev.merchant} · ${money(ev.amount)}`
    case 'mail':
      return `Correo de ${ev.from}: «${ev.subject}»`
    case 'task_done':
      return `Tarea completada: ${ev.title}`
    case 'monitor':
      return `${ev.service} se cayó`
    case 'schedule':
      return `${DAYS[ev.day]} ${ev.time}`
    case 'focus_end':
      return `Terminó un enfoque de ${ev.minutes} min`
  }
}

// ── Descripción en lenguaje natural ───────────────────────────────────────────
function describeCondition(type: TriggerType, c: Condition) {
  const f = FIELDS[type].find((x) => x.value === c.field)
  if (!f) return ''
  if (f.kind === 'bool') return f.label
  const op = OPS[f.kind].find((o) => o.value === c.op)?.label ?? ''
  const val = f.kind === 'choice' ? (f.choices?.find((x) => x.value === c.value)?.label ?? c.value) : f.kind === 'number' && f.unit === '₡' ? money(Number(c.value) || 0) : f.kind === 'number' ? `${c.value} ${f.unit ?? ''}`.trim() : `«${c.value}»`
  return `${f.label} ${op} ${val}`
}

export function describeAction(a: Action): string {
  switch (a.type) {
    case 'notify':
      return `avísame${a.text ? `: «${a.text}»` : ''}`
    case 'inbox':
      return `déjalo en la bandeja${a.text ? `: «${a.text}»` : ''}`
    case 'task':
      return `crea la tarea «${a.text || 'sin título'}»${a.when && a.when !== 'sin fecha' ? ` para ${a.when}` : ''}`
    case 'category':
      return `ponle categoría ${CATEGORY_CHOICES.find((c) => c.value === a.category)?.label ?? '—'}`
    case 'note':
      return `añádelo a la nota «${a.note || 'Registro'}»`
    case 'summarize':
      return 'resúmemelo en el chat'
    case 'focus':
      return `empieza un enfoque de ${a.minutes ?? 25} min`
    case 'restart':
      return 'reinicia el servicio (según tu autonomía)'
  }
}

export function describe(rule: Rule): string {
  const t = TRIGGERS.find((x) => x.value === rule.trigger.type)!
  let when = `Cuando ${t.phrase}`
  if (rule.trigger.type === 'schedule') {
    const d = rule.trigger.days ?? []
    const days = d.length === 7 || d.length === 0 ? 'todos los días' : d.length === 5 && [1, 2, 3, 4, 5].every((x) => d.includes(x)) ? 'de lunes a viernes' : `los ${d.map((x) => DAYS[x]).join(', ')}`
    when = `${days.charAt(0).toUpperCase()}${days.slice(1)} a las ${rule.trigger.time ?? '09:00'}`
  }
  const cond = rule.conditions.map((c) => describeCondition(rule.trigger.type, c)).filter(Boolean)
  const acts = rule.actions.map(describeAction)
  const join = (l: string[]) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`)
  return `${when}${cond.length ? ` y ${join(cond)}` : ''}: ${acts.length ? join(acts) : 'no hagas nada (falta una acción)'}.`
}

// ── Plantillas ────────────────────────────────────────────────────────────────
export type Template = { id: string; title: string; blurb: string; rule: Omit<Rule, 'id' | 'runs' | 'enabled'> }
export const TEMPLATES: Template[] = [
  {
    id: 'big-spend',
    title: 'Gasto grande',
    blurb: 'Te avisa si una compra pasa de ₡50 000.',
    rule: { name: 'Gasto grande', trigger: { type: 'bank' }, conditions: [{ field: 'amount', op: 'gt', value: '50000' }], actions: [{ type: 'notify', text: 'Compra grande: {comercio} por {monto}' }] },
  },
  {
    id: 'uber',
    title: 'Uber es Transporte',
    blurb: 'Categoriza solos los viajes de Uber y DiDi.',
    rule: { name: 'Uber → Transporte', trigger: { type: 'bank' }, conditions: [{ field: 'merchant', op: 'contains', value: 'uber' }], actions: [{ type: 'category', category: 'transporte' }] },
  },
  {
    id: 'urgent',
    title: 'Correo urgente',
    blurb: 'Si el asunto dice «urgente», tarea para hoy.',
    rule: { name: 'Correo urgente → tarea', trigger: { type: 'mail' }, conditions: [{ field: 'subject', op: 'contains', value: 'urgente' }], actions: [{ type: 'task', text: 'Responder: {asunto}', when: 'hoy', project: 'trabajo' }, { type: 'notify', text: 'Correo urgente de {de}' }] },
  },
  {
    id: 'night-down',
    title: 'Caída de noche, sin despertarme',
    blurb: 'De noche, solo a la bandeja y Rocky intenta arreglarlo.',
    rule: { name: 'Caída nocturna', trigger: { type: 'monitor' }, conditions: [{ field: 'night', op: 'is', value: 'true' }], actions: [{ type: 'inbox', text: '{servicio} se cayó de noche' }, { type: 'restart' }] },
  },
  {
    id: 'friday',
    title: 'Revisión del viernes',
    blurb: 'Viernes 17:00: Rocky te resume la semana.',
    rule: { name: 'Revisión semanal', trigger: { type: 'schedule', time: '17:00', days: [5] }, conditions: [], actions: [{ type: 'summarize' }, { type: 'task', text: 'Planear la semana que viene', when: 'hoy' }] },
  },
  {
    id: 'focus-log',
    title: 'Registro de enfoque',
    blurb: 'Anota cada enfoque terminado en una nota.',
    rule: { name: 'Registro de enfoque', trigger: { type: 'focus_end' }, conditions: [], actions: [{ type: 'note', note: 'Registro de enfoque', text: 'Enfoque de {minutos} min' }] },
  },
]

/** «Crear con Rocky»: arma una regla a partir de una frase (simulado con reglas de palabras). */
export function fromText(text: string): Omit<Rule, 'id' | 'runs' | 'enabled'> | null {
  const q = text.toLowerCase()
  const num = (() => {
    const m = q.replace(/[.,](?=\d{3})/g, '').match(/(\d+)\s*(mil|k)?/)
    if (!m) return null
    return Number(m[1]) * (m[2] ? 1000 : 1)
  })()
  const cat = CATEGORY_CHOICES.find((c) => q.includes(c.label.toLowerCase()) || q.includes(c.value))
  if (/(gast|compra|banco|cobro|pago con tarjeta)/.test(q)) {
    const conditions: Condition[] = []
    const merchant = q.match(/(?:de|en)\s+(uber|didi|netflix|spotify|amazon|auto ?mercado|walmart|cine|farmacia)/)
    if (merchant) conditions.push({ field: 'merchant', op: 'contains', value: merchant[1] })
    if (num && /(m[aá]s de|mayor|pase|supere|arriba)/.test(q)) conditions.push({ field: 'amount', op: 'gt', value: String(num) })
    else if (num && /(menos de|menor)/.test(q)) conditions.push({ field: 'amount', op: 'lt', value: String(num) })
    const actions: Action[] = []
    if (cat && /(categor|ponl|es de|como)/.test(q)) actions.push({ type: 'category', category: cat.value })
    if (/(av[ií]s|notific|dime)/.test(q) || !actions.length) actions.push({ type: 'notify', text: '{comercio} por {monto}' })
    return { name: merchant ? `${merchant[1]} → regla` : 'Regla de gastos', trigger: { type: 'bank' }, conditions, actions, createdBy: 'Rocky' }
  }
  if (/(correo|email|mail)/.test(q)) {
    const word = q.match(/(?:diga|dice|contenga|con)\s+[«"']?([a-záéíóúñ]+)/)
    const from = q.match(/de\s+(mi jefe|[a-z0-9._-]+@[a-z0-9.-]+|[a-záéíóúñ]+)/)
    const conditions: Condition[] = []
    if (word) conditions.push({ field: 'subject', op: 'contains', value: word[1] })
    else if (from) conditions.push({ field: 'from', op: 'contains', value: from[1] === 'mi jefe' ? 'jefe' : from[1] })
    const actions: Action[] = /(tarea|pendiente)/.test(q) ? [{ type: 'task', text: 'Responder: {asunto}', when: /mañana/.test(q) ? 'mañana' : 'hoy' }] : [{ type: 'notify', text: 'Correo de {de}: {asunto}' }]
    return { name: 'Regla de correo', trigger: { type: 'mail' }, conditions, actions, createdBy: 'Rocky' }
  }
  if (/(ca[ií]d|servidor|sitio|se cae|caiga)/.test(q)) {
    const night = /noche/.test(q)
    return {
      name: night ? 'Caída nocturna' : 'Caída de servicio',
      trigger: { type: 'monitor' },
      conditions: night ? [{ field: 'night', op: 'is', value: 'true' }] : [],
      actions: [/(reinic|arregl)/.test(q) ? { type: 'restart' } : { type: night ? 'inbox' : 'notify', text: '{servicio} se cayó' }],
      createdBy: 'Rocky',
    }
  }
  if (/(cada|todos los|viernes|lunes|martes|miércoles|jueves|sábado|domingo|a las)/.test(q)) {
    const time = q.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|h)?/)
    let hh = time ? Number(time[1]) : 9
    if (time?.[3] === 'pm' && hh < 12) hh += 12
    const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'].map((d, i) => (q.includes(d) ? i : -1)).filter((i) => i >= 0)
    return {
      name: 'Recordatorio programado',
      trigger: { type: 'schedule', time: `${String(hh).padStart(2, '0')}:${time?.[2] ?? '00'}`, days: days.length ? days : [1, 2, 3, 4, 5] },
      conditions: [],
      actions: [/resum/.test(q) ? { type: 'summarize' } : { type: 'notify', text: text.replace(/^.*?(recu[eé]rdame|av[ií]same)\s*/i, '') || 'Recordatorio' }],
      createdBy: 'Rocky',
    }
  }
  if (/(termin|complet).*(tarea)/.test(q)) {
    const p = PROJECT_CHOICES.find((x) => q.includes(x.label.toLowerCase()))
    return { name: 'Al completar tareas', trigger: { type: 'task_done' }, conditions: p ? [{ field: 'project', op: 'equals', value: p.value }] : [], actions: [{ type: 'note', note: 'Logros', text: '{tarea}' }], createdBy: 'Rocky' }
  }
  return null
}

export const SAMPLE_RULES: Rule[] = [
  { id: 'r1', ...TEMPLATES[1].rule, enabled: true, runs: 6, lastRun: Date.now() - 3 * 3600_000, createdBy: 'plantilla' },
  { id: 'r2', ...TEMPLATES[0].rule, enabled: true, runs: 2, lastRun: Date.now() - 2 * 86_400_000, createdBy: 'tú' },
  { id: 'r3', ...TEMPLATES[3].rule, enabled: false, runs: 1, lastRun: Date.now() - 26 * 3600_000, createdBy: 'plantilla' },
]
