import { useEffect, useState } from 'react'
import {
  Bell,
  Brain,
  CheckSquare,
  Ellipsis,
  Fingerprint,
  House,
  Inbox as InboxIcon,
  KeyRound,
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
import {
  Badge,
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Eyebrow,
  Group,
  IconTile,
  Kbd,
  Orb,
  Section,
  Segmented,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SettingsRow,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Switch,
  TabBar,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TopNav,
  cn,
  toast,
  useTheme,
  type Theme,
} from '@rocky/ui'
import { clock, relTime, useRocky } from './store'
import { Today } from './views/Today'
import { Chat } from './views/Chat'
import { Tasks } from './views/Tasks'
import { Notes } from './views/Notes'
import { Finance } from './views/Finance'
import { Monitor } from './views/Monitor'

export type View = 'today' | 'chat' | 'tasks' | 'notes' | 'finance' | 'monitor'
const VIEWS: { value: View; label: string; icon: typeof House }[] = [
  { value: 'today', label: 'Hoy', icon: House },
  { value: 'chat', label: 'Conversación', icon: MessageCircle },
  { value: 'tasks', label: 'Tareas', icon: CheckSquare },
  { value: 'notes', label: 'Notas', icon: StickyNote },
  { value: 'finance', label: 'Finanzas', icon: Wallet },
  { value: 'monitor', label: 'Monitoreo', icon: MonitorIcon },
]
const isView = (h: string): h is View => VIEWS.some((v) => v.value === h)

export default function App() {
  const { thinking, focus, stopFocus, now, inbox, tasks } = useRocky()
  const { resolvedTheme } = useTheme()
  const [view, setView] = useState<View>(() => {
    const h = location.hash.slice(1)
    return isView(h) ? h : 'today'
  })
  const [inboxOpen, setInboxOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const unread = inbox.filter((i) => !i.read).length
  const pending = tasks.filter((t) => t.status !== 'done').length

  const go = (v: View) => {
    setView(v)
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

  const status = thinking ? 'pensando' : focus ? 'enfoque' : 'en línea'
  const orb = thinking ? 'busy' : focus ? 'focus' : unread > 2 ? 'warning' : 'ok'
  const mobileTab = view === 'finance' || view === 'monitor' ? 'more' : view

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-background pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <header className="flex shrink-0 items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 lg:h-[72px] lg:gap-6 lg:px-10 lg:py-0">
        <button type="button" onClick={() => go('today')} className="flex items-center gap-3 rounded-full" aria-label="Ir a Hoy">
          <Orb state={orb} label={`Rocky: ${status}`} />
          <span className="text-[17px] font-semibold tracking-tight">Rocky</span>
        </button>
        <span className={cn('font-mono text-[11px] lg:hidden', orb !== 'ok' ? 'text-highlight' : 'text-muted-foreground')} aria-live="polite">
          {status}
        </span>
        <TopNav className="hidden lg:flex" value={view} onValueChange={(v) => go(v as View)} items={VIEWS.map((v) => ({ ...v, badge: v.value === 'tasks' ? pending : undefined }))} />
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
          <button type="button" onClick={() => setCmdOpen(true)} className="hidden h-9 items-center gap-2 rounded-full border border-border bg-field pr-1.5 pl-3 text-[13px] text-muted-foreground transition-colors hover:border-border-strong xl:flex">
            <Search className="size-4" /> Buscar o pedir algo <Kbd className="ml-4">⌘K</Kbd>
          </button>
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
          {view === 'today' && <Today go={go} />}
          {view === 'chat' && <Chat />}
          {view === 'tasks' && <Tasks />}
          {view === 'notes' && <Notes />}
          {view === 'finance' && <Finance />}
          {view === 'monitor' && <Monitor />}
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
      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} go={go} />
      <Toaster theme={resolvedTheme} position="bottom-right" mobileOffset={{ bottom: 'calc(env(safe-area-inset-bottom) + 72px)' }} />
    </div>
  )
}

// ── Bandeja ───────────────────────────────────────────────────────────────────
const KIND = { mail: [Mail, 'blue'], alert: [TriangleAlert, 'warning'], memory: [Brain, 'violet'], reminder: [Bell, 'highlight'] } as const

function InboxSheet({ open, onOpenChange, go }: { open: boolean; onOpenChange: (o: boolean) => void; go: (v: View) => void }) {
  const { inbox, markRead, dismiss, addTask, now } = useRocky()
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
          {items.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">Bandeja vacía. Bien bien bien.</p>}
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
                    {i.kind === 'alert' && (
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
                    <Button size="sm" variant="ghost" onClick={() => dismiss(i.id)}>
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
