import { Fragment, useEffect, useState } from 'react'
import { BookOpen, Boxes, LayoutTemplate, Monitor, Moon, Palette, Search, Sun, Type } from 'lucide-react'
import { Badge, Button, Eyebrow, Kbd, Orb, Segmented, Separator, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, TONES, ToneDot, useSidebar, useTheme, type Theme } from '@rocky/ui'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@rocky/ui/command'
import { Toaster } from '@rocky/ui/sonner'
import { CodeBlock, type DemoGroup } from './demos/kit'
import { formGroups } from './demos/forms'
import { overlayGroups } from './demos/overlays'
import { navigationGroups } from './demos/navigation'
import { dataGroups } from './demos/data'
import { screenGroups } from './demos/screens'

const GROUPS: DemoGroup[] = [...formGroups, ...overlayGroups, ...navigationGroups, ...dataGroups, ...screenGroups]
const COUNT = GROUPS.reduce((n, g) => n + g.items.length, 0)
const FOUNDATIONS = [
  { id: 'inicio', label: 'Introducción', icon: BookOpen },
  { id: 'principios', label: 'Principios', icon: Boxes },
  { id: 'color', label: 'Color', icon: Palette },
  { id: 'tipografia', label: 'Tipografía', icon: Type },
]

function useActiveSection() {
  const [active, setActive] = useState('inicio')
  useEffect(() => {
    const els = [...document.querySelectorAll('section[data-doc]')]
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive(top.target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

function DocNav() {
  const active = useActiveSection()
  const { isMobile, setOpenMobile } = useSidebar()
  const go = () => isMobile && setOpenMobile(false)
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Rocky UI">
              <a href="#inicio" onClick={go}>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ink ring-1 ring-border-strong">
                  <Orb state="ok" size={10} label="" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[15px] font-semibold tracking-tight text-foreground">Rocky UI</span>
                  <span className="font-mono text-[10.5px] text-muted-foreground">v0.2 · {COUNT} piezas</span>
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Fundamentos</SidebarGroupLabel>
          <SidebarMenu>
            {FOUNDATIONS.map((f) => (
              <SidebarMenuItem key={f.id}>
                <SidebarMenuButton asChild isActive={active === f.id} tooltip={f.label}>
                  <a href={`#${f.id}`} onClick={go}>
                    <f.icon />
                    <span>{f.label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        {GROUPS.map((g) => (
          <SidebarGroup key={g.id} className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>{g.title}</SidebarGroupLabel>
            <SidebarMenu>
              {g.items.map((it) => (
                <SidebarMenuItem key={it.id}>
                  <SidebarMenuButton asChild isActive={active === it.id} size="sm" className="h-8">
                    <a href={`#${it.id}`} onClick={go}>
                      <span>{it.name}</span>
                    </a>
                  </SidebarMenuButton>
                  {it.tag === 'rocky' && <SidebarMenuBadge className="text-highlight">●</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <p className="px-2 text-[11px] text-muted-foreground">
          <span className="text-highlight">●</span> = pieza propia de Rocky/SecureVault
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function Search_({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex h-9 w-full min-w-0 max-w-64 items-center gap-2 rounded-lg border border-border bg-field px-3 text-[13px] text-muted-foreground transition-colors hover:border-border-strong">
      <Search className="size-4" />
      <span className="min-w-0 flex-1 truncate text-left">Buscar componente…</span>
      <Kbd className="max-sm:hidden">⌘K</Kbd>
    </button>
  )
}

export default function App() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey) && !(e.target as HTMLElement).closest('[data-slot=command]')) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  return (
    <SidebarProvider>
      <DocNav />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur lg:px-8">
          <SidebarTrigger className="-ml-1.5" />
          <Separator orientation="vertical" className="!h-5" />
          <Search_ onOpen={() => setOpen(true)} />
          <Segmented
            look="pill"
            size="sm"
            aria-label="Tema"
            className="ml-auto shrink-0 flex-nowrap"
            value={theme}
            onValueChange={(v: Theme) => setTheme(v)}
            options={[
              { value: 'dark', label: <span className="max-md:sr-only">Tinta</span>, icon: Moon },
              { value: 'light', label: <span className="max-md:sr-only">Papel</span>, icon: Sun },
              { value: 'system', label: <span className="max-md:sr-only">Sistema</span>, icon: Monitor },
            ]}
          />
        </header>
        <main className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-20 px-5 py-10 lg:px-10">
          <Intro />
          <Principles />
          <Colors />
          <Typography />
          {GROUPS.map((g) => (
            <Fragment key={g.id}>
              <div className="-mb-12 flex items-center gap-3 pt-4">
                <LayoutTemplate className="size-4 text-highlight" />
                <h2 className="text-[13px] font-medium tracking-[0.09em] text-muted-foreground uppercase">{g.title}</h2>
                <Separator className="flex-1" />
              </div>
              {g.items.map((it) => (
                <section key={it.id} id={it.id} data-doc className="flex scroll-mt-20 flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-[22px] font-semibold tracking-[-0.01em]">{it.name}</h3>
                      {it.tag === 'rocky' && <Badge variant="highlight">Rocky</Badge>}
                    </div>
                    {it.description && <p className="max-w-[72ch] text-[14.5px] text-muted-foreground">{it.description}</p>}
                  </div>
                  <it.Demo />
                  {it.code && <CodeBlock code={it.code} />}
                </section>
              ))}
            </Fragment>
          ))}
          <footer className="border-t border-border pt-6 text-xs text-muted-foreground">Rocky UI · API de shadcn/ui sobre Radix · React 19 · Tailwind CSS v4 · Lucide</footer>
        </main>
      </SidebarInset>
      <CommandDialog open={open} onOpenChange={setOpen} title="Buscar componente">
        <CommandInput placeholder="Buscar componente…" />
        <CommandList>
          <CommandEmpty>Sin resultados.</CommandEmpty>
          <CommandGroup heading="Fundamentos">
            {FOUNDATIONS.map((f) => (
              <CommandItem
                key={f.id}
                onSelect={() => {
                  setOpen(false)
                  location.hash = f.id
                }}
              >
                <f.icon /> {f.label}
              </CommandItem>
            ))}
          </CommandGroup>
          {GROUPS.map((g) => (
            <CommandGroup key={g.id} heading={g.title}>
              {g.items.map((it) => (
                <CommandItem
                  key={it.id}
                  value={`${it.name} ${it.id}`}
                  onSelect={() => {
                    setOpen(false)
                    location.hash = it.id
                  }}
                >
                  {it.name}
                  {it.tag === 'rocky' && <span className="ml-auto text-[11px] text-highlight">Rocky</span>}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
      <Toaster theme={resolvedTheme} />
    </SidebarProvider>
  )
}

// ── Fundamentos ───────────────────────────────────────────────────────────────
function Block({ id, eyebrow, title, description, children }: { id: string; eyebrow: string; title: string; description?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} data-doc className="flex scroll-mt-20 flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-[26px] font-semibold tracking-[-0.01em]">{title}</h2>
        {description && <p className="max-w-[72ch] text-[14.5px] text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function Intro() {
  return (
    <section id="inicio" data-doc className="flex scroll-mt-20 flex-col gap-5">
      <Eyebrow>Framework de UI · v0.2</Eyebrow>
      <h1 className="max-w-3xl text-[36px] leading-[1.08] font-medium tracking-tight lg:text-[50px]">Tinta, crema y un solo resalte.</h1>
      <p className="max-w-[64ch] text-base text-muted-foreground">
        El lenguaje visual de Rocky y SecureVault con la API completa de shadcn/ui: los mismos nombres y la misma composición, construidos sobre Radix, más las piezas propias de tus apps. {COUNT} demos en
        tinta (oscuro) y papel (claro).
      </p>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <a href="#button">Ver componentes</a>
        </Button>
        <Button variant="outline" asChild>
          <a href="#block-vault">Ver bloques</a>
        </Button>
      </div>
      <CodeBlock
        code={`pnpm add @rocky/ui lucide-react @fontsource-variable/inter @fontsource-variable/jetbrains-mono

/* src/index.css */
@import 'tailwindcss';
@import '@fontsource-variable/inter';
@import '@fontsource-variable/jetbrains-mono';
@import '@rocky/ui/theme.css';

// main.tsx
<ThemeProvider>            {/* data-theme="dark" | "light", resuelve "system" */}
  <TooltipProvider>
    <ConfirmProvider>
      <App />
      <Toaster />
    </ConfirmProvider>
  </TooltipProvider>
</ThemeProvider>`}
      />
    </section>
  )
}

function Principles() {
  const rules: [string, string][] = [
    ['Dos colores y un resalte.', 'Tinta y crema para todo. El verde (`highlight`) solo marca estados vivos: vista activa, datos en vivo, paso completado, enlaces de acción.'],
    ['Un botón principal por pantalla.', 'Crema sobre tinta en oscuro, tinta sobre papel en claro. Los demás son contorno, superficie o texto.'],
    ['Etiquetas de sección en verde.', 'Mayúsculas de 10.5 px con tracking amplio (Eyebrow, SidebarGroupLabel, SelectLabel…). Las etiquetas de campo van en minúscula, 12.5 px.'],
    ['Superficies casi invisibles.', 'Crema al 4 % (blanco al 55 % en papel) con borde de 1 px. Sombra solo en lo que flota: diálogos, menús, avisos.'],
    ['Radios fijos.', '10 px controles (rounded-lg), 13–14 px filas y tarjetas (rounded-xl), 18 px paneles y diálogos (rounded-2xl). Cápsulas para enviar y navegar.'],
    ['El color de categoría es local.', 'Cada tono solo aparece en su icono, su etiqueta y su punto de filtro. La selección se marca con fondo, no con color.'],
    ['El foco es neutro.', 'Anillo crema/tinta, nunca verde: el verde ya significa «estado».'],
    ['Se siente como app.', 'Controles de 44 px en el teléfono (40 px desde md), hojas desde abajo, áreas seguras y 16 px en campos para evitar el zoom de iOS.'],
  ]
  return (
    <Block id="principios" eyebrow="Reglas del sistema" title="Lo que hace que todo sea de la misma familia">
      <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {rules.map(([b, t]) => (
          <li key={b} className="relative pl-4 text-sm text-muted-foreground before:absolute before:top-[0.55em] before:left-0 before:size-1.5 before:rounded-[2px] before:bg-highlight">
            <b className="font-medium text-foreground">{b}</b> {t}
          </li>
        ))}
      </ul>
      <div className="rounded-xl border border-warning/40 bg-warning/8 p-4 text-[13.5px] text-foreground-2">
        <b className="font-medium text-warning">Diferencia con shadcn:</b> en shadcn <code className="font-mono text-[12.5px]">accent</code> es el fondo de hover/selección, no un color de marca. Aquí se respeta eso, y el verde
        de Rocky se llama <code className="font-mono text-[12.5px]">highlight</code>. Así cualquier componente o bloque de shadcn funciona con el tema sin cambios.
      </div>
    </Block>
  )
}

function Swatch({ name, token, className }: { name: string; token: string; className: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`size-10 shrink-0 rounded-lg border border-border-strong ${className}`} />
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{name}</p>
        <p className="truncate font-mono text-[11px] text-muted-foreground">{token}</p>
      </div>
    </div>
  )
}

function Colors() {
  return (
    <Block id="color" eyebrow="Color" title="Paleta «tinta y papel»" description="Nombres de tokens de shadcn más los extras de Rocky. Cambian solos con data-theme; usa siempre el nombre, nunca el hex.">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            t: 'Base (shadcn)',
            s: [
              ['Fondo', 'background', 'bg-background'],
              ['Texto', 'foreground', 'bg-foreground'],
              ['Apagado', 'muted-foreground', 'bg-muted-foreground'],
              ['Tarjeta', 'card', 'bg-card'],
              ['Flotante', 'popover', 'bg-popover'],
              ['Hover / selección', 'accent', 'bg-accent'],
              ['Muted', 'muted', 'bg-muted'],
              ['Borde', 'border', 'bg-border'],
            ],
          },
          {
            t: 'Acción y estado',
            s: [
              ['Principal', 'primary', 'bg-primary'],
              ['Secundario', 'secondary', 'bg-secondary'],
              ['Resalte', 'highlight', 'bg-highlight'],
              ['Resalte suave', 'highlight/14', 'bg-highlight/14'],
              ['Peligro', 'destructive', 'bg-destructive'],
              ['Aviso', 'warning', 'bg-warning'],
              ['Foco', 'ring', 'bg-ring'],
              ['Borde de campo', 'input', 'bg-input'],
            ],
          },
          {
            t: 'Extras de Rocky',
            s: [
              ['Texto 2', 'foreground-2', 'bg-foreground-2'],
              ['Superficie', 'surface', 'bg-surface'],
              ['Campo', 'field', 'bg-field'],
              ['Borde fuerte', 'border-strong', 'bg-border-strong'],
              ['Sidebar', 'sidebar', 'bg-sidebar'],
              ['Gráfica 1', 'chart-1', 'bg-chart-1'],
              ['Gráfica 2', 'chart-2', 'bg-chart-2'],
              ['Gráfica 3', 'chart-3', 'bg-chart-3'],
            ],
          },
        ].map((col) => (
          <div key={col.t} className="flex flex-col gap-2">
            <p className="text-[12.5px] text-muted-foreground">{col.t}</p>
            <div className="grid gap-3.5 rounded-xl border border-border bg-surface p-4">
              {col.s.map(([n, t, c]) => (
                <Swatch key={t} name={n} token={t} className={c} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-surface p-4">
        {TONES.map((t) => (
          <span key={t} className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5">
            <ToneDot tone={t} />
            <Badge tone={t}>tone-{t}</Badge>
          </span>
        ))}
      </div>
    </Block>
  )
}

function Typography() {
  return (
    <Block id="tipografia" eyebrow="Tipografía" title="Inter para leer, JetBrains Mono para datos" description="Números, códigos, contadores y atajos van en monoespaciada con tabular-nums.">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
        <p className="text-[36px] leading-tight font-medium tracking-tight">Título de vista · 36 / 28</p>
        <p className="text-[22px] font-semibold tracking-[-0.01em]">Título de sección · 22</p>
        <p className="text-[17px] font-semibold">Título de diálogo · 17</p>
        <p className="text-[15px]">Texto de interfaz · 14–15. La interfaz se lee tranquila y sin adornos.</p>
        <p className="text-[13px] text-muted-foreground">Texto secundario · 12.5–13.5</p>
        <Eyebrow>Etiqueta de sección · 10.5</Eyebrow>
        <p className="font-mono text-[15px] tracking-[0.12em] text-highlight">482 913</p>
        <p className="font-mono text-xs text-muted-foreground">sk_live · api.stripe.com · 51–75 de 312</p>
      </div>
    </Block>
  )
}
