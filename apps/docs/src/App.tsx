import { useEffect, useState, type ReactNode } from 'react'
import {
  Bell,
  CalendarClock,
  Clock,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileKey,
  Globe,
  Inbox,
  KeyRound,
  Layers,
  Lock,
  LockOpen,
  LogOut,
  MessageSquare,
  Monitor,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Send,
  Server,
  Settings,
  ShieldCheck,
  Sun,
  Sunrise,
  Terminal,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  ChipGroup,
  Combobox,
  CountdownRing,
  Dialog,
  DialogActions,
  Divider,
  Empty,
  Eyebrow,
  Field,
  Group,
  IconTile,
  Input,
  InputGroup,
  InputGroupButton,
  InputGroupInput,
  Kbd,
  ListItem,
  Menu,
  Meter,
  NavItem,
  Notice,
  Orb,
  Pager,
  Section,
  Segmented,
  Select,
  SettingsRow,
  Slider,
  Spinner,
  Steps,
  Switch,
  TabBar,
  Textarea,
  ToneDot,
  TopNav,
  useAnchor,
  useConfirm,
  useToast,
  type Tone,
} from '@rocky/ui'

type Theme = 'dark' | 'light' | 'system'

const SECTIONS = [
  ['principios', 'Principios'],
  ['color', 'Color'],
  ['tipografia', 'Tipografía'],
  ['botones', 'Botones'],
  ['campos', 'Campos'],
  ['seleccion', 'Selección'],
  ['superficies', 'Superficies'],
  ['listas', 'Listas y navegación'],
  ['capas', 'Diálogos y capas'],
  ['estado', 'Estado y progreso'],
  ['pantallas', 'Pantallas'],
] as const

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return (localStorage.getItem('rk-theme') as Theme) || 'dark'
    } catch {
      return 'dark'
    }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('rk-theme', theme)
    } catch {
      /* sin almacenamiento */
    }
  }, [theme])

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 lg:px-10">
          <a href="#principios" className="flex items-center gap-3">
            <Orb state="ok" label="Rocky UI" />
            <span className="text-[17px] font-semibold tracking-tight">Rocky UI</span>
            <Badge variant="outline" className="font-mono">v0.1</Badge>
          </a>
          <Segmented
            look="pill"
            aria-label="Tema"
            className="ml-auto"
            value={theme}
            onValueChange={setTheme}
            options={[
              { value: 'dark', label: <span className="max-sm:sr-only">Tinta</span>, icon: Moon },
              { value: 'light', label: <span className="max-sm:sr-only">Papel</span>, icon: Sun },
              { value: 'system', label: <span className="max-sm:sr-only">Sistema</span>, icon: Monitor },
            ]}
          />
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:px-10">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 flex flex-col gap-0.5" aria-label="Secciones">
            <Eyebrow className="px-2.5 pb-2">Guía</Eyebrow>
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="rounded-[9px] px-2.5 py-[7px] text-[13.5px] text-foreground-2 transition-colors hover:bg-hover hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="flex min-w-0 flex-col gap-20">
          <Intro />
          <Principles />
          <Colors />
          <Typography />
          <Buttons />
          <Fields />
          <Selection />
          <Surfaces />
          <Lists />
          <Layers_ />
          <Status />
          <Screens />
          <footer className="border-t border-border pt-6 text-xs text-muted-foreground">
            Rocky UI · lenguaje visual compartido por Rocky y SecureVault. React 19 · Tailwind CSS v4 · Lucide.
          </footer>
        </main>
      </div>
    </div>
  )
}

// ── Piezas de la guía ─────────────────────────────────────────────────────────
function Block({ id, eyebrow, title, description, children }: { id: string; eyebrow: string; title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-[22px] font-semibold tracking-[-0.01em]">{title}</h2>
        {description && <p className="max-w-[72ch] text-[14.5px] text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function Demo({ label, className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <p className="text-[12.5px] text-muted-foreground">{label}</p>}
      <Card className={`p-5 ${className ?? ''}`}>{children}</Card>
    </div>
  )
}

function Code({ children }: { children: string }) {
  return (
    <pre className="select-text overflow-x-auto rounded-card border border-border bg-input p-4 font-mono text-[12.5px] leading-relaxed text-foreground-2">
      <code>{children.trim()}</code>
    </pre>
  )
}

// ── Secciones ─────────────────────────────────────────────────────────────────
function Intro() {
  return (
    <div className="flex flex-col gap-5 pt-2">
      <Eyebrow>Framework de UI</Eyebrow>
      <h1 className="max-w-3xl text-[36px] font-medium leading-[1.1] tracking-tight lg:text-[48px]">Tinta, crema y un solo resalte.</h1>
      <p className="max-w-[62ch] text-base text-muted-foreground">
        El lenguaje visual de Rocky y SecureVault empaquetado como librería: tokens para Tailwind v4, componentes React accesibles y las reglas que hacen que todo se vea de la misma familia, en
        oscuro (tinta) y claro (papel).
      </p>
      <Code>{`pnpm add @rocky/ui lucide-react

/* src/index.css */
@import 'tailwindcss';
@import '@fontsource-variable/inter';
@import '@fontsource-variable/jetbrains-mono';
@import '@rocky/ui/theme.css';

<html data-theme="dark">   <!-- "light" o "system" -->`}</Code>
    </div>
  )
}

function Principles() {
  const rules: [string, string][] = [
    ['Dos colores y un resalte.', 'Tinta y crema para todo. El verde solo marca estados vivos: vista activa, datos en vivo, paso completado, enlaces de acción.'],
    ['Un botón principal por pantalla.', 'Crema sobre tinta en oscuro, tinta sobre papel en claro. Los demás son contorno, superficie o texto.'],
    ['Etiquetas de sección en verde.', 'Mayúsculas de 10.5 px con tracking amplio. Las etiquetas de campo van en minúscula, 12.5 px.'],
    ['Superficies casi invisibles.', 'Crema al 4 % (blanco al 55 % en papel) con borde de 1 px. Sin sombras, salvo diálogos y menús.'],
    ['Radios fijos.', '10 px controles, 13–14 px tarjetas y filas, 18 px paneles y diálogos. Cápsulas redondas para campos de enviar y navegación.'],
    ['El color de categoría es local.', 'Cada tono solo aparece en su icono, su etiqueta y su punto de filtro. La fila seleccionada se marca con fondo, no con color.'],
    ['El foco es neutro.', 'Anillo crema/tinta al 55 %, nunca verde: el verde ya significa “estado”.'],
    ['Se siente como app.', 'Controles de 44 px en el teléfono, hojas desde abajo, áreas seguras respetadas y 16 px en campos para evitar el zoom de iOS.'],
  ]
  return (
    <Block id="principios" eyebrow="Reglas del sistema" title="Lo que hace que todo sea de la misma familia">
      <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {rules.map(([b, t]) => (
          <li key={b} className="relative pl-4 text-sm text-muted-foreground before:absolute before:left-0 before:top-[0.55em] before:size-1.5 before:rounded-[2px] before:bg-accent">
            <b className="font-medium text-foreground">{b}</b> {t}
          </li>
        ))}
      </ul>
    </Block>
  )
}

function Swatch({ name, token, className }: { name: string; token: string; className: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`size-10 shrink-0 rounded-control border border-border-strong ${className}`} />
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{name}</p>
        <p className="truncate font-mono text-[11px] text-muted-foreground">{token}</p>
      </div>
    </div>
  )
}

function Colors() {
  const tones: Tone[] = ['blue', 'amber', 'violet', 'teal', 'coral', 'olive', 'rose']
  return (
    <Block id="color" eyebrow="Color" title="Paleta “tinta y papel”" description="Los tokens cambian solos con data-theme. Usa siempre el nombre semántico (bg-surface, text-foreground-2…), nunca el hex.">
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="Base">
          <div className="grid gap-4 sm:grid-cols-2">
            <Swatch name="Fondo" token="bg-background" className="bg-background" />
            <Swatch name="Texto" token="text-foreground" className="bg-foreground" />
            <Swatch name="Texto 2" token="text-foreground-2" className="bg-foreground-2" />
            <Swatch name="Apagado" token="text-muted-foreground" className="bg-muted-foreground" />
            <Swatch name="Superficie" token="bg-surface" className="bg-surface" />
            <Swatch name="Hover / selección" token="bg-hover" className="bg-hover" />
            <Swatch name="Campo" token="bg-input" className="bg-input" />
            <Swatch name="Flotante" token="bg-popover" className="bg-popover" />
          </div>
        </Demo>
        <Demo label="Acción y estado">
          <div className="grid gap-4 sm:grid-cols-2">
            <Swatch name="Principal" token="bg-primary" className="bg-primary" />
            <Swatch name="Resalte" token="bg-accent" className="bg-accent" />
            <Swatch name="Resalte suave" token="bg-accent/14" className="bg-accent/14" />
            <Swatch name="Peligro" token="bg-destructive" className="bg-destructive" />
            <Swatch name="Aviso" token="bg-warning" className="bg-warning" />
            <Swatch name="Borde" token="border-border" className="bg-border" />
            <Swatch name="Borde fuerte" token="border-border-strong" className="bg-border-strong" />
            <Swatch name="Foco" token="ring-ring" className="bg-ring" />
          </div>
        </Demo>
      </div>
      <Demo label="Tonos de categoría · toneStyle('blue') o tone=&quot;blue&quot;">
        <div className="flex flex-wrap gap-3">
          {tones.map((t) => (
            <div key={t} className="flex items-center gap-2 rounded-control border border-border px-2.5 py-1.5">
              <ToneDot tone={t} />
              <Badge tone={t}>{t}</Badge>
            </div>
          ))}
        </div>
      </Demo>
    </Block>
  )
}

function Typography() {
  return (
    <Block id="tipografia" eyebrow="Tipografía" title="Inter para leer, JetBrains Mono para datos" description="Números, códigos, contadores y claves van en monoespaciada con tabular-nums.">
      <Demo>
        <div className="flex flex-col gap-4">
          <p className="text-[36px] font-medium leading-tight tracking-tight">Título de vista · 36/28</p>
          <p className="text-[22px] font-semibold tracking-[-0.01em]">Título de sección · 22</p>
          <p className="text-[17px] font-semibold">Título de diálogo · 17</p>
          <p className="text-[15px]">Texto de interfaz · 14–15. La interfaz se lee tranquila y sin adornos.</p>
          <p className="text-[13px] text-muted-foreground">Texto secundario · 12.5–13.5</p>
          <Eyebrow>Etiqueta de sección · 10.5</Eyebrow>
          <p className="font-mono text-[15px] tracking-[0.12em] text-accent">482 913</p>
          <p className="font-mono text-xs text-muted-foreground">sk_live · api.stripe.com · 51–75 de 312</p>
        </div>
      </Demo>
    </Block>
  )
}

function Buttons() {
  const [busy, setBusy] = useState(false)
  return (
    <Block id="botones" eyebrow="Botones" title="Uno principal; el resto, discretos">
      <Demo label="Variantes">
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <Plus /> Nueva
          </Button>
          <Button variant="secondary">
            <Pencil /> Editar
          </Button>
          <Button variant="outline">Cancelar</Button>
          <Button variant="ghost">Omitir</Button>
          <Button variant="accent">
            <ShieldCheck /> Activar 2FA
          </Button>
          <Button variant="destructive">
            <Trash2 /> Eliminar
          </Button>
          <Button variant="link">
            <KeyRound /> Usar clave de recuperación
          </Button>
        </div>
      </Demo>
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="Tamaños">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Pequeño</Button>
            <Button size="md">Mediano</Button>
            <Button size="lg">Grande</Button>
            <Button size="icon-sm" variant="ghost" aria-label="Copiar">
              <Copy />
            </Button>
            <Button size="icon" variant="secondary" aria-label="Más">
              <MoreHorizontal />
            </Button>
            <Button size="icon-lg" shape="pill" aria-label="Enviar">
              <Send />
            </Button>
          </div>
        </Demo>
        <Demo label="Cápsula y carga">
          <div className="flex flex-wrap items-center gap-2">
            <Button shape="pill" variant="secondary">
              <Sunrise /> Briefing
            </Button>
            <Button
              loading={busy}
              onClick={() => {
                setBusy(true)
                setTimeout(() => setBusy(false), 1500)
              }}
            >
              {busy ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button disabled variant="secondary">
              Desactivado
            </Button>
          </div>
        </Demo>
      </div>
      <Demo label="Pantalla centrada: botón ancho (xl)" className="max-w-md">
        <Button size="xl">
          <LockOpen /> Desbloquear
        </Button>
      </Demo>
      <Code>{`<Button>Guardar</Button>
<Button variant="outline">Cancelar</Button>
<Button variant="accent" size="sm"><ShieldCheck /> Activar</Button>
<Button size="icon" shape="pill" aria-label="Enviar"><Send /></Button>
<Button loading={saving}>Guardar</Button>`}</Code>
    </Block>
  )
}

function Fields() {
  const [q, setQ] = useState('')
  const [svc, setSvc] = useState('Git')
  const [env, setEnv] = useState<string | null>('prod')
  return (
    <Block id="campos" eyebrow="Campos" title="Etiqueta en minúscula, campo hundido, foco neutro">
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="Field + Input / Select / Combobox">
          <div className="flex flex-col gap-4">
            <Field label="Usuario / Email">{(id, a) => <Input id={id} placeholder="dev@ejemplo.com" {...a} />}</Field>
            <Field label="Contraseña" error="Debe tener al menos 12 caracteres">
              {(id, a) => <Input id={id} type="password" defaultValue="corta" className="font-mono" {...a} />}
            </Field>
            <Field label="Entorno">{(id, a) => <Select id={id} {...a} value={env} onValueChange={setEnv} options={[{ value: 'dev', label: 'Desarrollo' }, { value: 'staging', label: 'Pruebas' }, { value: 'prod', label: 'Producción', hint: 'Con aprobación' }]} />}</Field>
            <Field label="Servicio" hint="Escribe uno nuevo o elige una sugerencia">
              {(id) => <Combobox id={id} value={svc} onValueChange={setSvc} options={['GitHub', 'GitLab', 'Gitea', 'Google', 'Grafana']} />}
            </Field>
            <Field label="Notas" optional>
              {(id, a) => <Textarea id={id} placeholder="Algo que recordar…" {...a} />}
            </Field>
          </div>
        </Demo>
        <div className="flex flex-col gap-6">
          <Demo label="InputGroup: escribir y enviar en una línea">
            <div className="flex flex-col gap-3">
              <InputGroup icon={Search}>
                <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en la bóveda" aria-label="Buscar" />
                {q && (
                  <InputGroupButton variant="ghost" onClick={() => setQ('')} aria-label="Limpiar">
                    ✕
                  </InputGroupButton>
                )}
              </InputGroup>
              <InputGroup size="sm" onSubmit={(e) => e.preventDefault()}>
                <InputGroupInput placeholder="Nueva tarea…" aria-label="Nueva tarea" />
                <InputGroupButton type="submit" aria-label="Agregar">
                  <Plus />
                </InputGroupButton>
              </InputGroup>
            </div>
          </Demo>
          <Code>{`<Field label="Correo" hint="Opcional">
  {(id, aria) => <Input id={id} {...aria} />}
</Field>

<InputGroup icon={Search} onSubmit={send}>
  <InputGroupInput placeholder="Buscar" />
  <InputGroupButton type="submit"><Send /></InputGroupButton>
</InputGroup>`}</Code>
        </div>
      </div>
    </Block>
  )
}

function Selection() {
  const [on, setOn] = useState(true)
  const [sys, setSys] = useState('linux')
  const [view, setView] = useState('chat')
  const [exp, setExp] = useState<string | null>('90')
  const [vol, setVol] = useState(60)
  return (
    <Block id="seleccion" eyebrow="Selección" title="Interruptores, segmentos y atajos">
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="Segmented (inset) · formularios">
          <Segmented
            aria-label="Tipo de sistema"
            value={sys}
            onValueChange={setSys}
            options={[
              { value: 'web', label: 'Web', icon: Globe },
              { value: 'win', label: 'Windows', icon: Monitor },
              { value: 'linux', label: 'Linux', icon: Terminal },
              { value: 'db', label: 'Base de datos', icon: Database },
              { value: 'api', label: 'API', icon: Server },
            ]}
          />
        </Demo>
        <Demo label="Segmented (pill) · cambiar de vista">
          <Segmented
            look="pill"
            aria-label="Sección"
            className="w-fit"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'chat', label: 'Chat', icon: MessageSquare },
              { value: 'inbox', label: 'Bandeja', icon: Inbox },
            ]}
          />
        </Demo>
        <Demo label="ChipGroup · atajos">
          <ChipGroup
            aria-label="Vencimiento"
            value={exp}
            onValueChange={setExp}
            options={[
              { value: 'none', label: 'Sin fecha' },
              { value: '30', label: '30 días' },
              { value: '90', label: '90 días' },
              { value: '180', label: '180 días' },
              { value: 'pick', label: 'Elegir…', icon: CalendarClock },
            ]}
          />
        </Demo>
        <Demo label="Switch, Checkbox y Slider">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p id="sw-2fa" className="text-sm font-medium">
                  Autenticación de dos factores
                </p>
                <p className="text-xs text-muted-foreground">Muestra el código en la lista.</p>
              </div>
              <Switch checked={on} onCheckedChange={setOn} aria-labelledby="sw-2fa" />
            </div>
            <Checkbox label="Entiendo que sin esta clave no podré recuperar la bóveda." defaultChecked />
            <div className="flex items-center gap-3">
              <Slider min={0} max={100} value={vol} onChange={(e) => setVol(+e.target.value)} aria-label="Volumen" />
              <span className="w-8 text-right font-mono text-xs tabular-nums text-muted-foreground">{vol}</span>
            </div>
          </div>
        </Demo>
      </div>
    </Block>
  )
}

function Surfaces() {
  return (
    <Block id="superficies" eyebrow="Superficies" title="Tarjetas, grupos y vacíos">
      <div className="grid gap-6 md:grid-cols-2">
        <Card size="lg">
          <CardHeader icon={KeyRound} eyebrow="Paso 1 de 2" title="Guarda tu clave de recuperación" description="Sirve para entrar si olvidas tu clave maestra. Solo se muestra completa ahora." />
          <Steps total={2} current={1} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-1.5">
            {['K7Q2M9XA', 'P4WR8T1Z', 'C6HN3VJE', 'Y2LF5DQB', 'R8TK1MWP'].map((g, i) => (
              <span key={g} className="rounded-[9px] border border-border bg-background px-1 py-2 text-center font-mono text-[13px] tracking-[0.06em]">
                <em className="mb-px block text-[10px] not-italic tracking-normal text-muted-foreground">{i + 1}</em>
                {g}
              </span>
            ))}
          </div>
          <Notice tone="warning">Guárdala fuera de este dispositivo, por ejemplo en papel o en otro gestor.</Notice>
          <Button size="xl">Continuar</Button>
        </Card>
        <div className="flex flex-col gap-6">
          <Section title="Seguridad">
            <Group>
              <SettingsRow icon={Lock} title="Cambiar clave maestra" description="Actualiza la clave con la que abres la bóveda" chevron />
              <SettingsRow icon={KeyRound} title="Clave de recuperación" description="Configurada · rotada el 2 abr" value={<Badge variant="accent">Activa</Badge>} chevron />
              <SettingsRow icon={Clock} title="Bloqueo automático" description="Tras inactividad" value="3 min" />
            </Group>
          </Section>
          <Section title="Zona de peligro">
            <Group>
              <SettingsRow icon={Trash2} danger title="Eliminar clave de recuperación" description="Sin ella no podrás entrar si olvidas la clave maestra" chevron />
            </Group>
          </Section>
          <Empty icon={Inbox} title="Bandeja vacía" description="Lo que Rocky te proponga aparecerá aquí." action={<Button variant="secondary" size="sm">Revisar ahora</Button>} />
        </div>
      </div>
    </Block>
  )
}

const ITEMS: { tone: Tone; icon: typeof KeyRound; title: string; sub: string; mono?: boolean; meta?: ReactNode; otp?: string }[] = [
  { tone: 'blue', icon: KeyRound, title: 'GitHub', sub: 'dev@ejemplo.com', otp: '482 913' },
  { tone: 'coral', icon: FileKey, title: '*.ejemplo.com', sub: 'CN=*.ejemplo.com', meta: <Badge variant="warning">Vence en 12 d</Badge> },
  { tone: 'teal', icon: Terminal, title: 'Servidor de despliegue', sub: 'deploy@srv-01.ejemplo.com:22', mono: true },
  { tone: 'olive', icon: Database, title: 'Postgres principal', sub: 'PostgreSQL · facturacion_prod' },
]

function Lists() {
  const [sel, setSel] = useState(0)
  const [nav, setNav] = useState('all')
  const [tab, setTab] = useState('today')
  const [top, setTop] = useState('chat')
  return (
    <Block id="listas" eyebrow="Listas y navegación" title="Filas con un solo color: el de su categoría">
      <Card className="overflow-hidden">
        <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden flex-col gap-0.5 border-r border-border p-2.5 md:flex">
            <Eyebrow className="px-2.5 pb-1.5 pt-2">Vista</Eyebrow>
            <NavItem icon={Layers} count={7} active={nav === 'all'} onClick={() => setNav('all')}>
              Todas
            </NavItem>
            <NavItem icon={Clock} count={2} active={nav === 'soon'} onClick={() => setNav('soon')}>
              Por vencer
            </NavItem>
            <NavItem icon={ShieldCheck} count={1} active={nav === '2fa'} onClick={() => setNav('2fa')}>
              Con 2FA
            </NavItem>
            <Eyebrow className="px-2.5 pb-1.5 pt-3">Tipos</Eyebrow>
            {(['blue', 'amber', 'violet', 'teal'] as Tone[]).map((t, i) => (
              <NavItem key={t} tone={t} count={1} active={nav === t} onClick={() => setNav(t)}>
                {['Contraseña', 'API Key', 'OAuth', 'SSH'][i]}
              </NavItem>
            ))}
          </aside>
          <div className="flex min-w-0 flex-col gap-2 p-4">
            <div className="flex items-center px-0.5 pb-1">
              <Eyebrow>Todas las credenciales</Eyebrow>
              <span className="ml-auto font-mono text-[11.5px] text-muted-foreground">7</span>
            </div>
            {ITEMS.map((it, i) => (
              <ListItem
                key={it.title}
                selected={sel === i}
                onClick={() => setSel(i)}
                leading={<IconTile icon={it.icon} tone={it.tone} />}
                title={it.title}
                meta={
                  <>
                    <Badge tone={it.tone}>{['Contraseña', 'Certificado', 'SSH', 'Conexión'][i]}</Badge>
                    {it.meta}
                    {it.otp && <Badge variant="accent">2FA</Badge>}
                  </>
                }
                subtitle={it.sub}
                mono={it.mono}
                trailing={
                  <>
                    {it.otp && (
                      <span className="mr-2 hidden items-center gap-2 sm:flex">
                        <span className="font-mono text-[13px] font-medium tracking-[0.08em] text-accent">{it.otp}</span>
                        <CountdownRing fraction={0.62} />
                      </span>
                    )}
                    <Button variant="ghost" size="icon-sm" aria-label="Ver">
                      <Eye />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Copiar">
                      <Copy />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Abrir" className="max-sm:hidden">
                      <ExternalLink />
                    </Button>
                  </>
                }
              />
            ))}
          </div>
        </div>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="TopNav · vistas en el PC">
          <TopNav
            value={top}
            onValueChange={setTop}
            items={[
              { value: 'today', label: 'Hoy', icon: Sunrise },
              { value: 'chat', label: 'Chat', icon: MessageSquare },
              { value: 'inbox', label: 'Bandeja', icon: Inbox },
            ]}
          />
        </Demo>
        <Demo label="TabBar · teléfono" className="p-0">
          <div className="h-16" />
          <TabBar
            className="rounded-b-card"
            value={tab}
            onValueChange={setTab}
            items={[
              { value: 'today', label: 'Hoy', icon: Sunrise },
              { value: 'chat', label: 'Chat', icon: MessageSquare },
              { value: 'inbox', label: 'Bandeja', icon: Inbox },
              { value: 'more', label: 'Más', icon: MoreHorizontal },
            ]}
          />
        </Demo>
      </div>
    </Block>
  )
}

function Layers_() {
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [btn, btnRef] = useAnchor<HTMLButtonElement>()
  const confirm = useConfirm()
  const toast = useToast()
  return (
    <Block id="capas" eyebrow="Diálogos y capas" title="Hoja abajo en el teléfono, panel centrado en el PC" description="Dialog usa <dialog> nativo (foco atrapado, Esc, clic fuera). Popover, Select y Menu usan la capa superior del navegador.">
      <Demo>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setOpen(true)}>
            <Lock /> Cambiar clave maestra
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              const ok = await confirm({
                title: 'Eliminar «Stripe»',
                description: 'La credencial y su historial se borran de la bóveda. No se puede deshacer.',
                confirmLabel: 'Eliminar',
                danger: true,
                icon: Trash2,
              })
              toast(ok ? 'Credencial eliminada' : 'Cancelado', { tone: ok ? 'success' : 'info', action: ok ? { label: 'Deshacer', onClick: () => toast('Restaurada', { tone: 'success' }) } : undefined })
            }}
          >
            <Trash2 /> Confirmar borrado
          </Button>
          <Button ref={btnRef} variant="secondary" onClick={() => setMenuOpen((o) => !o)} aria-haspopup="menu" aria-expanded={menuOpen}>
            <MoreHorizontal /> Menú
          </Button>
          <Button variant="outline" onClick={() => toast('Copiado al portapapeles', { tone: 'success' })}>
            <Bell /> Aviso
          </Button>
        </div>
      </Demo>
      <Menu
        open={menuOpen}
        anchor={btn}
        onClose={() => setMenuOpen(false)}
        label="Acciones"
        items={[
          { label: 'Editar', icon: Pencil, onSelect: () => toast('Editar'), shortcut: 'E' },
          { label: 'Copiar contraseña', icon: Copy, onSelect: () => toast('Copiado', { tone: 'success' }), shortcut: '⌘C' },
          { label: 'Descargar respaldo', icon: Download, onSelect: () => toast('Descargando…') },
          { separator: true },
          { label: 'Eliminar', icon: Trash2, danger: true, onSelect: () => toast('Eliminar', { tone: 'error' }) },
        ]}
      />
      <Dialog open={open} onClose={() => setOpen(false)} icon={Lock} title="Cambiar clave maestra" description="La bóveda se vuelve a cifrar con la clave nueva.">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setOpen(false)
            toast('Clave actualizada', { tone: 'success' })
          }}
        >
          <Field label="Clave actual">{(id, a) => <Input id={id} type="password" className="font-mono" {...a} />}</Field>
          <Field label="Clave nueva">
            {(id, a) => (
              <div>
                <Input id={id} type="password" defaultValue="q7#Lm_v9=R2t^xKp" className="font-mono" {...a} />
                <Meter value={5} className="mt-2.5" label="Fuerza" />
                <p className="mt-1.5 text-xs text-muted-foreground">Muy fuerte</p>
              </div>
            )}
          </Field>
          <DialogActions>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar clave</Button>
          </DialogActions>
        </form>
      </Dialog>
      <Code>{`const confirm = useConfirm()
if (await confirm({ title: 'Eliminar «Stripe»', danger: true, icon: Trash2 })) …

const toast = useToast()
toast('Copiado', { tone: 'success', action: { label: 'Deshacer', onClick: undo } })`}</Code>
    </Block>
  )
}

function Status() {
  const [page, setPage] = useState(3)
  return (
    <Block id="estado" eyebrow="Estado y progreso" title="Avisos, medidores y el orbe">
      <div className="grid gap-6 md:grid-cols-2">
        <Demo label="Notice">
          <div className="flex flex-col gap-2.5">
            <Notice tone="info">Rocky revisa tu bandeja cada 15 minutos.</Notice>
            <Notice tone="success">Respaldo completado a las 03:00.</Notice>
            <Notice tone="warning" title="Certificado por vencer">*.ejemplo.com vence en 12 días.</Notice>
            <Notice tone="error">No se pudo abrir la bóveda: clave incorrecta.</Notice>
          </div>
        </Demo>
        <div className="flex flex-col gap-6">
          <Demo label="Orb · estado de la app">
            <div className="flex flex-wrap items-center gap-6">
              {(['idle', 'busy', 'ok', 'warning', 'danger', 'focus'] as const).map((s) => (
                <span key={s} className="flex items-center gap-2.5 font-mono text-[11px] text-muted-foreground">
                  <Orb state={s} label={s} /> {s}
                </span>
              ))}
            </div>
          </Demo>
          <Demo label="Steps, Meter, anillo, spinner y teclas">
            <div className="flex flex-col gap-4">
              <Steps total={4} current={2} />
              <Meter value={2} label="Fuerza" />
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <CountdownRing fraction={0.8} />
                <CountdownRing fraction={0.2} warning />
                <Spinner />
                <span>
                  <Kbd>⌘</Kbd> <Kbd>K</Kbd> para buscar
                </span>
              </div>
            </div>
          </Demo>
        </div>
      </div>
      <Demo label="Pager">
        <Pager page={page} pages={13} total={312} size={25} onPageChange={setPage} unit="notas" />
      </Demo>
      <Demo label="Badge">
        <div className="flex flex-wrap gap-2">
          <Badge>Linux</Badge>
          <Badge variant="accent">2FA</Badge>
          <Badge variant="warning">Vence en 12 d</Badge>
          <Badge variant="danger">Vencida</Badge>
          <Badge variant="outline">PFX</Badge>
        </div>
      </Demo>
    </Block>
  )
}

function Screens() {
  return (
    <Block id="pantallas" eyebrow="Pantallas" title="Composición: bloqueo y bienvenida" description="Las pantallas centradas usan una sola tarjeta de 420 px, el logo arriba y un botón ancho.">
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="items-center gap-4 rounded-panel px-6 py-8 text-center">
          <span className="grid size-14 place-items-center rounded-[22%] bg-ink ring-1 ring-border-strong">
            <ShieldCheck className="size-7 text-[#00c285]" />
          </span>
          <div>
            <h3 className="text-lg font-semibold">Bóveda bloqueada</h3>
            <p className="mt-1 text-[13.5px] text-muted-foreground">Se bloqueó a las 14:32 tras 3 minutos sin actividad.</p>
          </div>
          <Badge className="font-mono text-[11.5px]">securevault_2026-11-25.svlt</Badge>
          <div className="w-full text-left">
            <Field label="Clave maestra">{(id, a) => <Input id={id} type="password" className="font-mono" {...a} />}</Field>
          </div>
          <Button size="xl">
            <LockOpen /> Desbloquear
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              <LogOut /> Cerrar sesión
            </Button>
            <Button variant="ghost" size="sm">
              <Download /> Descargar respaldo
            </Button>
          </div>
        </Card>
        <Card className="gap-5 rounded-panel p-6">
          <div className="flex items-center gap-3">
            <Orb state="ok" size={14} label="Rocky en línea" />
            <span className="text-[17px] font-semibold tracking-tight">Rocky</span>
            <span className="ml-auto font-mono text-[11px] text-muted-foreground">
              <span className="text-accent">●</span> en línea
            </span>
          </div>
          <div>
            <p className="text-[28px] font-medium tracking-tight">Buenos días.</p>
            <p className="text-sm text-muted-foreground">Tienes 3 tareas para hoy y una reunión a las 10:00.</p>
          </div>
          <Section title="Hoy" count={3}>
            <div className="flex flex-col gap-2">
              {['Renovar certificado de *.ejemplo.com', 'Revisar respaldo de la VPS', 'Llamar al contador'].map((t, i) => (
                <ListItem key={t} interactive={false} leading={<input type="checkbox" defaultChecked={i === 1} aria-label={t} />} title={t} subtitle={['Vence hoy', '03:00 · completado', '16:00'][i]} />
              ))}
            </div>
          </Section>
          <Divider>o pregúntale algo</Divider>
          <InputGroup onSubmit={(e) => e.preventDefault()}>
            <InputGroupInput placeholder="Escribe a Rocky…" aria-label="Mensaje" />
            <InputGroupButton type="submit" aria-label="Enviar">
              <Send />
            </InputGroupButton>
          </InputGroup>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" shape="pill">
              <Upload /> Adjuntar
            </Button>
            <Button variant="ghost" size="sm" shape="pill">
              <Settings /> Ajustes
            </Button>
          </div>
        </Card>
      </div>
    </Block>
  )
}
