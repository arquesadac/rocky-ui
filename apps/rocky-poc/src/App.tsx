import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  Bell,
  Brain,
  CheckSquare,
  Ellipsis,
  Fingerprint,
  House,
  Inbox as InboxIcon,
  KeyRound,
  Workflow,
  RotateCcw,
  PlugZap,
  Unplug,
  Lightbulb,
  Music,
  PartyPopper,
  Mail,
  MessageCircle,
  Monitor as MonitorIcon,
  Moon,
  Plus,
  Search,
  Server,
  Settings as SettingsIcon,
  Square,
  StickyNote,
  Sun,
  Sunrise,
  Timer,
  TriangleAlert,
  Wallet,
} from 'lucide-react'
import { Badge, Button, Eyebrow, Group, IconTile, Kbd, Orb, Section, Segmented, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SettingsRow, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, Switch, TabBar, Tooltip, TooltipContent, TooltipTrigger, TopNav, cn, useTheme, type Theme } from '@rocky/ui'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@rocky/ui/command'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@rocky/ui/drawer'
import { Toaster, toast } from '@rocky/ui/sonner'
import { clock, relTime, useRocky } from './store'
import { IDEAS, IdeaTag, RockyEmpty, ViewSkeleton, chime, getSound, setSound, useIdeaTags } from './ideas'
import { AUTONOMY } from './views/Autofix'
import { MailStatus } from './views/MailFinance'
import { Today } from './views/Today'
import { Chat } from './views/Chat'
import { Tasks } from './views/Tasks'
import { Notes } from './views/Notes'
import { Finance } from './views/Finance'
import { Monitor } from './views/Monitor'
import { Automations } from './views/Automations'

export type View = 'today' | 'chat' | 'tasks' | 'notes' | 'finance' | 'monitor' | 'automations'
const VIEWS: { value: View; label: string; icon: typeof House }[] = [
  { value: 'today', label: 'Hoy', icon: House },
  { value: 'chat', label: 'Conversación', icon: MessageCircle },
  { value: 'tasks', label: 'Tareas', icon: CheckSquare },
  { value: 'notes', label: 'Notas', icon: StickyNote },
  { value: 'finance', label: 'Finanzas', icon: Wallet },
  { value: 'monitor', label: 'Monitoreo', icon: MonitorIcon },
  { value: 'automations', label: 'Automatizar', icon: Workflow },
]
const isView = (h: string): h is View => VIEWS.some((v) => v.value === h)

export default function App() {
  const { thinking, focus, stopFocus, now, inbox, tasks, listening, celebrating, incidents } = useRocky()
  const incidentOpen = incidents.some((i) => i.status !== 'recovered')
  const { resolvedTheme } = useTheme()
  const [view, setView] = useState<View>(() => {
    const h = location.hash.slice(1)
    return isView(h) ? h : 'today'
  })
  const [inboxOpen, setInboxOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [ideasOpen, setIdeasOpen] = useState(false)
  // Idea: esqueleto la primera vez que se entra a cada vista (simula la carga desde el servidor).
  const seen = useRef(new Set<View>([view]))
  const [loading, setLoading] = useState(false)
  const unread = inbox.filter((i) => !i.read).length
  const pending = tasks.filter((t) => t.status !== 'done').length

  const go = (v: View) => {
    const first = !seen.current.has(v)
    seen.current.add(v)
    const apply = () => {
      setView(v)
      if (first) setLoading(true)
    }
    // Idea: transición corta entre vistas (View Transitions API), salvo con «reducir movimiento».
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(() => flushSync(apply))
    else apply()
    if (first) window.setTimeout(() => setLoading(false), 700)
    try {
      history.replaceState(null, '', `#${v}`)
    } catch {
      /* marco sin historial */
    }
    document.getElementById('main')?.scrollTo({ top: 0 })
  }

  useEffect(() => {
    const onHash = () => {
      const h = location.hash.slice(1)
      if (isView(h)) setView(h)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCmdOpen((o) => !o)
      }
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const hour = new Date(now).getHours()
  const night = hour >= 22 || hour < 6
  const status = celebrating ? '¡asombroso!' : listening ? 'escuchando' : thinking ? 'pensando' : incidentOpen ? 'incidente' : focus ? 'enfoque' : night ? 'descansando' : 'en línea'
  const orb = celebrating ? 'celebrate' : listening ? 'listening' : thinking ? 'busy' : incidentOpen ? 'danger' : focus ? 'focus' : night ? 'night' : unread > 2 ? 'warning' : 'ok'
  const mobileTab = view === 'finance' || view === 'monitor' || view === 'automations' ? 'more' : view

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-background pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <header className="flex shrink-0 items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 lg:h-[72px] lg:gap-6 lg:px-10 lg:py-0">
        <button type="button" onClick={() => go('today')} className="flex items-center gap-3 rounded-full" aria-label="Ir a Hoy">
          <Orb state={orb} label={`Rocky: ${status}`} />
          <span className="text-[17px] font-semibold tracking-tight">Rocky</span>
        </button>
        <IdeaTag id="orb" className="-ml-3 max-xl:hidden" />
        <span className={cn('font-mono text-[11px] lg:hidden', orb !== 'ok' ? 'text-highlight' : 'text-muted-foreground')} aria-live="polite">
          {status}
        </span>
        <TopNav className="hidden min-w-0 lg:flex lg:gap-0.5 lg:[&>button]:px-3 lg:[&>button>svg]:hidden xl:gap-1 xl:[&>button]:px-4 xl:[&>button>svg]:block" value={view} onValueChange={(v) => go(v as View)} items={VIEWS.map((v) => ({ ...v, badge: v.value === 'tasks' ? pending : undefined }))} />
        <div className="ml-auto flex items-center gap-1.5">
          {focus && (
            <span className="flex h-9 items-center gap-1.5 rounded-full border border-highlight/40 bg-highlight/10 pr-1 pl-3 text-highlight">
              <Timer className="size-3.5" />
              <span className="font-mono text-xs tabular-nums">{clock(focus.until - now)}</span>
              <button
                type="button"
                onClick={() => {
                  stopFocus()
                  toast('Enfoque terminado')
                }}
                className="grid size-7 place-items-center rounded-full hover:bg-highlight/15"
                aria-label="Terminar enfoque"
              >
                <Square className="size-3 fill-current" />
              </button>
            </span>
          )}
          <button type="button" onClick={() => setCmdOpen(true)} className="hidden h-9 items-center gap-2 rounded-full border border-border bg-field pr-1.5 pl-3 text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:border-border-strong 2xl:flex">
            <Search className="size-4" /> Buscar o pedir algo <Kbd className="ml-4">⌘K</Kbd>
          </button>
          <Button variant="outline" size="sm" shape="pill" className="border-warning/40 text-warning hover:bg-warning/10 hover:text-warning" onClick={() => setIdeasOpen(true)}>
            <Lightbulb /> <span className="max-sm:sr-only">Ideas</span> <span className="font-mono text-[11px]">{IDEAS.length}</span>
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" shape="pill" className="relative" onClick={() => setInboxOpen(true)} aria-label={`Bandeja, ${unread} sin leer`}>
                <InboxIcon />
                {unread > 0 && <span className="absolute top-1.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-highlight px-1 font-mono text-[9.5px] font-semibold text-highlight-foreground">{unread}</span>}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Bandeja</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" shape="pill" className="max-lg:hidden" onClick={() => setSettingsOpen(true)} aria-label="Ajustes">
                <SettingsIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ajustes</TooltipContent>
          </Tooltip>
        </div>
      </header>

      <main id="main" className={cn('relative min-h-0 flex-1 overflow-x-hidden', view === 'chat' ? 'flex flex-col overflow-y-hidden' : 'overflow-y-auto overscroll-contain')}>
        <div className={cn('mx-auto w-full max-w-6xl px-4 pt-2 lg:px-10 lg:pt-6', view === 'chat' ? 'flex min-h-0 flex-1 flex-col pb-3' : 'pb-10')}>
          {loading && view !== 'chat' ? (
            <ViewSkeleton view={view} />
          ) : (
            <>
          {view === 'today' && <Today go={go} />}
          {view === 'chat' && <Chat go={go} />}
          {view === 'tasks' && <Tasks />}
          {view === 'notes' && <Notes />}
          {view === 'finance' && <Finance />}
          {view === 'monitor' && <Monitor />}
          {view === 'automations' && <Automations />}
            </>
          )}
        </div>
      </main>

      <TabBar
        className="lg:hidden"
        value={mobileTab}
        onValueChange={(v) => (v === 'more' ? setMoreOpen(true) : go(v as View))}
        items={[
          { value: 'today', label: 'Hoy', icon: House },
          { value: 'chat', label: 'Rocky', icon: MessageCircle },
          { value: 'tasks', label: 'Tareas', icon: CheckSquare, badge: pending },
          { value: 'notes', label: 'Notas', icon: StickyNote },
          { value: 'more', label: 'Más', icon: Ellipsis },
        ]}
      />

      <Drawer open={moreOpen} onOpenChange={setMoreOpen}>
        <DrawerContent>
          <DrawerHeader className="sr-only">
            <DrawerTitle>Más</DrawerTitle>
            <DrawerDescription>Otras secciones y ajustes.</DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-1 px-3 pt-1 pb-4">
            <Eyebrow className="px-2.5 pb-1">Secciones</Eyebrow>
            {[
              ['finance', 'Finanzas', Wallet],
              ['monitor', 'Monitoreo', MonitorIcon],
              ['automations', 'Automatizaciones', Workflow],
            ].map(([v, l, I]) => {
              const Icon = I as typeof Wallet
              return (
                <button
                  key={v as string}
                  type="button"
                  onClick={() => {
                    go(v as View)
                    setMoreOpen(false)
                  }}
                  className={cn('flex h-12 items-center gap-3 rounded-lg px-2.5 text-left text-[15px] transition-colors hover:bg-accent', view === v ? 'bg-accent text-foreground' : 'text-foreground-2')}
                >
                  <Icon className="size-[18px]" /> {l as string}
                </button>
              )
            })}
            <Eyebrow className="px-2.5 pt-3 pb-1">App</Eyebrow>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false)
                setSettingsOpen(true)
              }}
              className="flex h-12 items-center gap-3 rounded-lg px-2.5 text-left text-[15px] text-foreground-2 hover:bg-accent"
            >
              <SettingsIcon className="size-[18px]" /> Ajustes
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false)
                setCmdOpen(true)
              }}
              className="flex h-12 items-center gap-3 rounded-lg px-2.5 text-left text-[15px] text-foreground-2 hover:bg-accent"
            >
              <Search className="size-[18px]" /> Buscar o pedir algo
            </button>
          </div>
        </DrawerContent>
      </Drawer>

      <InboxSheet open={inboxOpen} onOpenChange={setInboxOpen} go={go} />
      <IdeasSheet open={ideasOpen} onOpenChange={setIdeasOpen} go={go} />
      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} go={go} />
      <Toaster theme={resolvedTheme} position="bottom-right" mobileOffset={{ bottom: 'calc(env(safe-area-inset-bottom) + 72px)' }} />
    </div>
  )
}

// ── Bandeja ───────────────────────────────────────────────────────────────────
const KIND = { mail: [Mail, 'blue'], alert: [TriangleAlert, 'warning'], memory: [Brain, 'violet'], reminder: [Bell, 'highlight'] } as const

function InboxSheet({ open, onOpenChange, go }: { open: boolean; onOpenChange: (o: boolean) => void; go: (v: View) => void }) {
  const { inbox, markRead, dismiss, addTask, now, incidents, restart } = useRocky()
  const openIncident = incidents.find((x) => x.status !== 'recovered')
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const items = inbox.filter((i) => filter === 'all' || !i.read)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Bandeja</SheetTitle>
          <SheetDescription>Lo que Rocky vio por ti.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-3 px-[18px] pb-[18px]">
          <Segmented
            aria-label="Filtro"
            value={filter}
            onValueChange={setFilter}
            options={[
              { value: 'all', label: `Todo (${inbox.length})` },
              { value: 'unread', label: `Sin leer (${inbox.filter((i) => !i.read).length})` },
            ]}
          />
          {items.length === 0 && (
            <RockyEmpty icon={PartyPopper} title="Bandeja al día" line="Nada nuevo. Bien bien bien. Te aviso si algo cambia." action={filter === 'unread' ? 'Ver todo' : undefined} onAction={() => setFilter('all')} />
          )}
          {items.map((i) => {
            const [Icon, tone] = KIND[i.kind]
            return (
              <div key={i.id} className={cn('flex gap-3 rounded-xl border p-3.5 transition-colors', i.read ? 'border-border' : 'border-border-strong bg-accent/50')}>
                <IconTile icon={Icon} tone={tone} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium">{i.title}</p>
                    {!i.read && <span className="size-2 shrink-0 rounded-full bg-highlight" aria-label="Sin leer" />}
                  </div>
                  <p className="text-[13px] leading-relaxed text-muted-foreground">{i.body}</p>
                  <p className="font-mono text-[10.5px] text-muted-foreground">
                    {i.source} · {relTime(i.at, now)}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {i.kind === 'alert' && i.source === 'Autoarreglo' && openIncident?.status === 'proposed' && (
                      <Button
                        size="sm"
                        variant="highlight"
                        onClick={() => {
                          restart(openIncident.id)
                          markRead(i.id)
                          toast('Reiniciando blog…')
                        }}
                      >
                        <RotateCcw /> Reiniciar blog
                      </Button>
                    )}
                    {(i.source === 'Autoarreglo' || i.source === 'Monitoreo') && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          onOpenChange(false)
                          go('monitor')
                        }}
                      >
                        Ver diagnóstico
                      </Button>
                    )}
                    {i.source === 'Correo → Finanzas' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          markRead(i.id)
                          onOpenChange(false)
                          go('finance')
                        }}
                      >
                        <Wallet /> Ver en Finanzas
                      </Button>
                    )}
                    {i.kind === 'alert' && !i.source?.startsWith('Auto') && i.source !== 'Monitoreo' && (
                      <Button
                        size="sm"
                        variant="highlight"
                        onClick={() => {
                          addTask({ title: 'Renovar certificado de *.ejemplo.com', project: 'trabajo' })
                          dismiss(i.id)
                          toast.success('Tarea creada')
                        }}
                      >
                        <Plus /> Crear tarea
                      </Button>
                    )}
                    {i.kind === 'reminder' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          onOpenChange(false)
                          go('tasks')
                        }}
                      >
                        Ver tareas
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => markRead(i.id, !i.read)}>
                      {i.read ? 'Marcar sin leer' : 'Marcar leído'}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        dismiss(i.id)
                        chime('notice')
                      }}
                    >
                      Archivar
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── Ajustes ───────────────────────────────────────────────────────────────────
function SettingsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { theme, setTheme } = useTheme()
  const [briefing, setBriefing] = useState(true)
  const [lead, setLead] = useState('15')
  const [sound, setSoundState] = useState(getSound())
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Ajustes</SheetTitle>
          <SheetDescription>Cómo se ve y cómo te avisa Rocky.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-[18px] pb-[18px]">
          <Section title="Apariencia">
            <Segmented
              aria-label="Tema"
              value={theme}
              onValueChange={(v: Theme) => setTheme(v)}
              options={[
                { value: 'dark', label: 'Tinta', icon: Moon },
                { value: 'light', label: 'Papel', icon: Sun },
                { value: 'system', label: 'Sistema', icon: MonitorIcon },
              ]}
            />
          </Section>
          <Section title="Proactividad">
            <Group>
              <div className="flex items-center gap-3 px-3.5 py-[11px]">
                <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-highlight/14 text-highlight">
                  <Sunrise className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span id="st-brief" className="block text-sm font-medium">
                    Briefing de la mañana
                  </span>
                  <span className="block text-xs text-muted-foreground">Todos los días a las 07:30</span>
                </span>
                <Switch checked={briefing} onCheckedChange={setBriefing} aria-labelledby="st-brief" />
              </div>
              <div className="flex items-center gap-3 px-3.5 py-[11px]">
                <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-highlight/14 text-highlight">
                  <Bell className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">Aviso previo</span>
                  <span className="block text-xs text-muted-foreground">Antes de cada tarea</span>
                </span>
                <Select value={lead} onValueChange={setLead}>
                  <SelectTrigger size="sm" aria-label="Aviso previo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {[
                      ['0', 'A la hora'],
                      ['10', '10 min antes'],
                      ['15', '15 min antes'],
                      ['30', '30 min antes'],
                      ['60', '1 hora antes'],
                    ].map(([v, l]) => (
                      <SelectItem key={v} value={v}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </Group>
          </Section>
          <Section title="Correo" action={<IdeaTag id="mail" />}>
            <MailSettings />
          </Section>
          <Section title="Autoarreglo" action={<IdeaTag id="autofix" />}>
            <AutofixSettings />
          </Section>
          <Section title="Sonido" action={<IdeaTag id="chime" />}>
            <Group>
              <div className="flex items-center gap-3 px-3.5 py-[11px]">
                <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-highlight/14 text-highlight">
                  <Music className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span id="st-sound" className="block text-sm font-medium">
                    Acordes de Rocky
                  </span>
                  <span className="block text-xs text-muted-foreground">Al completar, responder y terminar el enfoque</span>
                </span>
                <Switch
                  checked={sound}
                  onCheckedChange={(v) => {
                    setSound(v)
                    setSoundState(v)
                    if (v) chime('done')
                  }}
                  aria-labelledby="st-sound"
                />
              </div>
            </Group>
          </Section>
          <Section title="Seguridad">
            <Group>
              <SettingsRow icon={Fingerprint} title="Llaves de acceso" description="2 dispositivos registrados" value={<Badge variant="highlight">Activas</Badge>} chevron />
              <SettingsRow icon={KeyRound} title="Códigos de recuperación" description="8 de 10 disponibles" chevron />
              <SettingsRow icon={Server} title="Servidor" description="rocky.ejemplo.com · cifrado en reposo" chevron />
            </Group>
          </Section>
          <p className="text-center font-mono text-[10.5px] text-muted-foreground">Prueba de concepto · @rocky/ui v0.2</p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── ⌘K ────────────────────────────────────────────────────────────────────────
function CommandPalette({ open, onOpenChange, go }: { open: boolean; onOpenChange: (o: boolean) => void; go: (v: View) => void }) {
  const { send, startFocus, tasks } = useRocky()
  const [q, setQ] = useState('')
  const run = (fn: () => void) => {
    onOpenChange(false)
    setQ('')
    fn()
  }
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Buscar o pedir algo">
      <CommandInput value={q} onValueChange={setQ} placeholder="Busca una vista, una tarea o pregúntale a Rocky…" />
      <CommandList>
        <CommandEmpty>
          {q.trim() ? (
            <button type="button" className="mx-auto flex items-center gap-2 text-highlight hover:underline" onClick={() => run(() => (go('chat'), send(q.trim())))}>
              <MessageCircle className="size-4" /> Preguntar a Rocky: «{q.trim()}»
            </button>
          ) : (
            'Sin resultados.'
          )}
        </CommandEmpty>
        <CommandGroup heading="Ir a">
          {VIEWS.map((v) => (
            <CommandItem key={v.value} onSelect={() => run(() => go(v.value))}>
              <v.icon /> {v.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Acciones">
          <CommandItem onSelect={() => run(() => (startFocus(25), toast.success('Enfoque de 25 minutos')))}>
            <Timer /> Empezar enfoque de 25 min <CommandShortcut>F</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => (go('chat'), send('¿Qué tengo hoy?')))}>
            <Sunrise /> Briefing de hoy
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Tareas">
          {tasks
            .filter((t) => t.status !== 'done')
            .slice(0, 6)
            .map((t) => (
              <CommandItem key={t.id} value={`tarea ${t.title}`} onSelect={() => run(() => go('tasks'))}>
                <CheckSquare /> {t.title}
              </CommandItem>
            ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}

// ── Ideas ─────────────────────────────────────────────────────────────────────
function IdeasSheet({ open, onOpenChange, go }: { open: boolean; onOpenChange: (o: boolean) => void; go: (v: View) => void }) {
  const { show, set } = useIdeaTags()
  const groups = [...new Set(IDEAS.map((i) => i.group))]
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Lightbulb className="size-[18px] text-warning" /> Ideas para Rocky
          </SheetTitle>
          <SheetDescription>{IDEAS.length} mejoras visuales funcionando en esta prueba. Toca «Ver» para ir a cada una.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-5 px-[18px] pb-[18px]">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-3">
            <span className="min-w-0 flex-1">
              <span id="st-tags" className="block text-sm font-medium">
                Marcar las ideas en la app
              </span>
              <span className="block text-xs text-muted-foreground">Etiqueta «Idea» junto a cada elemento nuevo</span>
            </span>
            <Switch checked={show} onCheckedChange={set} aria-labelledby="st-tags" />
          </div>
          <p className="flex gap-3 text-xs text-muted-foreground">
            <span>★ más impacto</span>
            <span>⚡ rápida de hacer</span>
          </p>
          {groups.map((g) => (
            <Section key={g} title={g}>
              <div className="flex flex-col gap-2">
                {IDEAS.filter((i) => i.group === g).map((i) => (
                  <div key={i.id} className="flex items-start gap-3 rounded-xl border border-border p-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {i.big && <span className="text-warning">★ </span>}
                        {i.quick && <span className="text-highlight">⚡ </span>}
                        {i.title}
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">{i.detail}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        onOpenChange(false)
                        go(i.view)
                      }}
                    >
                      Ver
                    </Button>
                  </div>
                ))}
              </div>
            </Section>
          ))}
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            No se ven aquí: el ícono teñido de iOS 18 y la pantalla de arranque de la PWA (necesitan la app instalada), y la migración de Rocky a @rocky/ui.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── Ajustes: correo y autoarreglo ─────────────────────────────────────────────
function MailSettings() {
  const { mail, setMail, syncMail, financeMailMode, setFinanceMailMode } = useRocky()
  const [testing, setTesting] = useState(false)
  if (!mail.connected)
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border-strong p-4">
        <p className="text-sm text-foreground-2">Conecta una cuenta por IMAP para que Rocky lea los avisos del banco de una carpeta.</p>
        <Button variant="highlight" onClick={() => (setMail({ connected: true, lastSync: Date.now() }), toast.success('Correo conectado'))}>
          <PlugZap /> Conectar correo
        </Button>
      </div>
    )
  return (
    <Group>
      <div className="flex flex-col gap-3 px-3.5 py-3">
        <div className="flex items-center gap-3">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-highlight/14 text-highlight">
            <Mail className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{mail.account}</span>
            <MailStatus />
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[12.5px]">
          <div className="rounded-lg bg-background/60 px-3 py-2">
            <span className="block text-muted-foreground">Proveedor</span>
            <span className="font-medium">{mail.provider} · IMAP</span>
          </div>
          <div className="rounded-lg bg-background/60 px-3 py-2">
            <span className="block text-muted-foreground">Carpeta</span>
            <span className="font-mono font-medium">{mail.folder}</span>
          </div>
          <div className="rounded-lg bg-background/60 px-3 py-2">
            <span className="block text-muted-foreground">Leídos</span>
            <span className="font-mono font-medium">{mail.read}</span>
          </div>
          <div className="rounded-lg bg-background/60 px-3 py-2">
            <span className="block text-muted-foreground">Cada</span>
            <span className="font-mono font-medium">2 min</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            loading={testing}
            onClick={() => {
              setTesting(true)
              window.setTimeout(() => {
                setTesting(false)
                syncMail()
                toast.success('Conexión correcta', { description: 'imap.gmail.com:993 · TLS · carpeta encontrada' })
              }, 1200)
            }}
          >
            Probar conexión
          </Button>
          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => (setMail({ connected: false }), toast('Correo desconectado'))}>
            <Unplug /> Desconectar
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-3 px-3.5 py-[11px]">
        <span className="min-w-0 flex-1">
          <span id="st-noai" className="block text-sm font-medium">
            Leer sin IA
          </span>
          <span className="block text-xs text-muted-foreground">{mail.noAi ? 'Solo reglas en el servidor: el correo no va al modelo.' : 'Si las reglas no lo reconocen, lo lee Haiku.'}</span>
        </span>
        <Switch checked={mail.noAi} onCheckedChange={(v) => setMail({ noAi: v })} aria-labelledby="st-noai" />
      </div>
      <div className="flex flex-col gap-2 px-3.5 py-3">
        <span className="text-sm font-medium">Avisos de compra</span>
        <Segmented
          aria-label="Avisos de compra"
          value={financeMailMode}
          onValueChange={setFinanceMailMode}
          options={[
            { value: 'auto', label: 'Anotar solo' },
            { value: 'confirm', label: 'Preguntarme' },
          ]}
        />
      </div>
    </Group>
  )
}

function AutofixSettings() {
  const { autonomy, setAutonomy } = useRocky()
  return (
    <div className="flex flex-col gap-2">
      <Segmented aria-label="Autonomía" value={autonomy} onValueChange={setAutonomy} options={AUTONOMY.map((a) => ({ value: a.value, label: a.label }))} />
      <p className="text-xs text-muted-foreground">{AUTONOMY.find((a) => a.value === autonomy)?.hint}</p>
    </div>
  )
}
