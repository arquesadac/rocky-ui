import { useState } from 'react'
import { Clock, Copy, Database, Download, Eye, FileKey, KeyRound, Layers, LockOpen, LogOut, Plus, Search, Send, ShieldCheck, Terminal, Upload } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Checkbox,
  CountdownRing,
  Divider,
  Eyebrow,
  Field,
  FieldLabel,
  IconTile,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Kbd,
  ListItem,
  LiveValue,
  Orb,
  Section,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type Tone,
} from '@rocky/ui'
import type { DemoGroup } from './kit'

const LOGO = (
  <span className="grid size-[30px] shrink-0 place-items-center rounded-[22%] bg-ink ring-1 ring-border-strong">
    <ShieldCheck className="size-[18px] text-[#00c285]" />
  </span>
)

function VaultScreen() {
  const [nav, setNav] = useState('all')
  const [sel, setSel] = useState(0)
  const rows: { tone: Tone; icon: typeof KeyRound; title: string; type: string; sub: string; mono?: boolean; otp?: string; warn?: string }[] = [
    { tone: 'blue', icon: KeyRound, title: 'GitHub', type: 'Contraseña', sub: 'dev@ejemplo.com', otp: '482 913' },
    { tone: 'coral', icon: FileKey, title: '*.ejemplo.com', type: 'Certificado', sub: 'CN=*.ejemplo.com', warn: 'Vence en 12 d' },
    { tone: 'teal', icon: Terminal, title: 'Servidor de despliegue', type: 'SSH', sub: 'deploy@srv-01.ejemplo.com:22', mono: true },
    { tone: 'olive', icon: Database, title: 'Postgres principal', type: 'Conexión', sub: 'PostgreSQL · facturacion_prod' },
  ]
  const navItems: [string, string, number, Tone?][] = [
    ['all', 'Todas', 7],
    ['soon', 'Por vencer', 2],
    ['2fa', 'Con 2FA', 1],
    ['pw', 'Contraseña', 1, 'blue'],
    ['api', 'API Key', 1, 'amber'],
    ['ssh', 'SSH', 1, 'teal'],
    ['cert', 'Certificado', 1, 'coral'],
  ]
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex min-h-[62px] items-center gap-3 border-b border-border px-4">
        <span className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
          {LOGO}
          <span className="max-sm:hidden">SecureVault</span>
        </span>
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput placeholder="Buscar en la bóveda" />
          <InputGroupAddon align="inline-end" className="max-sm:hidden">
            <Kbd>⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <Button>
          <Plus /> <span className="max-sm:hidden">Nueva</span>
        </Button>
      </div>
      <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden flex-col gap-0.5 border-r border-border p-2.5 md:flex">
          {navItems.map(([v, l, n, tone], i) => (
            <div key={v}>
              {i === 0 && <Eyebrow className="px-2.5 pt-2 pb-1.5">Vista</Eyebrow>}
              {i === 3 && <Eyebrow className="px-2.5 pt-3 pb-1.5">Tipos</Eyebrow>}
              <button
                type="button"
                onClick={() => setNav(v)}
                className={`flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-[7px] text-left text-[13.5px] transition-colors ${nav === v ? 'bg-accent text-foreground' : 'text-foreground-2 hover:bg-accent/60'}`}
              >
                {tone ? <span className="rk-tone-dot mx-[3px] size-2 rounded-[3px]" style={{ ['--tc' as string]: `var(--tone-${tone})` }} /> : i === 0 ? <Layers className="size-4" /> : i === 1 ? <Clock className="size-4" /> : <ShieldCheck className="size-4" />}
                <span className="flex-1">{l}</span>
                <span className="font-mono text-[11.5px]">{n}</span>
              </button>
            </div>
          ))}
        </aside>
        <div className="flex min-w-0 flex-col gap-2 p-4">
          <Section title="Todas las credenciales" count={7}>
            <div className="flex flex-col gap-2">
              {rows.map((r, i) => (
                <ListItem
                  key={r.title}
                  selected={sel === i}
                  onClick={() => setSel(i)}
                  leading={<IconTile icon={r.icon} tone={r.tone} />}
                  title={r.title}
                  meta={
                    <>
                      <Badge tone={r.tone}>{r.type}</Badge>
                      {r.warn && <Badge variant="warning">{r.warn}</Badge>}
                      {r.otp && <Badge variant="highlight">2FA</Badge>}
                    </>
                  }
                  subtitle={r.sub}
                  mono={r.mono}
                  trailing={
                    <>
                      {r.otp && (
                        <span className="mr-2 hidden items-center gap-2 sm:flex">
                          <LiveValue>{r.otp}</LiveValue>
                          <CountdownRing fraction={0.62} />
                        </span>
                      )}
                      <Button variant="ghost" size="icon-sm" aria-label="Ver">
                        <Eye />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Copiar">
                        <Copy />
                      </Button>
                    </>
                  }
                />
              ))}
            </div>
          </Section>
        </div>
      </div>
    </Card>
  )
}

function LockScreen() {
  return (
    <Card className="items-center gap-4 rounded-2xl px-6 py-8 text-center">
      <span className="grid size-14 place-items-center rounded-[22%] bg-ink ring-1 ring-border-strong">
        <ShieldCheck className="size-7 text-[#00c285]" />
      </span>
      <div>
        <h3 className="text-lg font-semibold">Bóveda bloqueada</h3>
        <p className="mt-1 text-[13.5px] text-muted-foreground">Se bloqueó a las 14:32 tras 3 minutos sin actividad.</p>
      </div>
      <Badge className="font-mono text-[11.5px]">securevault_2026-11-25.svlt</Badge>
      <Field className="text-left">
        <FieldLabel htmlFor="lock-pw">Clave maestra</FieldLabel>
        <Input id="lock-pw" type="password" className="font-mono" />
      </Field>
      <Button size="xl">
        <LockOpen /> Desbloquear
      </Button>
      <div className="flex gap-1">
        <Button variant="ghost" size="sm">
          <LogOut /> Cerrar sesión
        </Button>
        <Button variant="ghost" size="sm">
          <Download /> Descargar respaldo
        </Button>
      </div>
    </Card>
  )
}

function OpenScreen() {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="mb-5 grid size-16 place-items-center rounded-[22%] bg-ink ring-1 ring-border-strong">
        <ShieldCheck className="size-8 text-[#00c285]" />
      </span>
      <Eyebrow>Bóveda local cifrada</Eyebrow>
      <h3 className="mt-1.5 text-[30px] font-semibold tracking-tight">SecureVault</h3>
      <Card className="mt-6 w-full gap-4 rounded-2xl p-5 text-left">
        <Tabs defaultValue="open">
          <TabsList className="w-full">
            <TabsTrigger value="open">Abrir</TabsTrigger>
            <TabsTrigger value="create">Crear</TabsTrigger>
          </TabsList>
          <TabsContent value="open" className="flex flex-col gap-4 pt-1">
            <div className="flex flex-col items-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-border-strong bg-field p-4">
              <IconTile icon={Upload} />
              <b className="text-[13.5px] font-medium">Arrastra tu archivo .svlt</b>
              <small className="text-xs text-muted-foreground">o haz clic para elegirlo</small>
            </div>
            <Field>
              <FieldLabel htmlFor="open-pw">Clave maestra</FieldLabel>
              <Input id="open-pw" type="password" className="font-mono" />
            </Field>
            <Button size="xl">
              <LockOpen /> Desbloquear
            </Button>
          </TabsContent>
          <TabsContent value="create" className="pt-1 text-sm text-muted-foreground">
            Después configurarás tu clave de recuperación.
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}

function TodayScreen() {
  return (
    <Card className="gap-5 rounded-2xl p-6">
      <div className="flex items-center gap-3">
        <Orb state="ok" size={14} label="Rocky en línea" />
        <span className="text-[17px] font-semibold tracking-tight">Rocky</span>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
          <span className="text-highlight">●</span> en línea
        </span>
      </div>
      <div>
        <p className="text-[28px] font-medium tracking-tight">Buenos días.</p>
        <p className="text-sm text-muted-foreground">Tienes 3 tareas para hoy y una reunión a las 10:00.</p>
      </div>
      <Section title="Hoy" count={3}>
        <div className="flex flex-col gap-2">
          {['Renovar certificado de *.ejemplo.com', 'Revisar respaldo de la VPS', 'Llamar al contador'].map((t, i) => (
            <ListItem key={t} interactive={false} leading={<Checkbox defaultChecked={i === 1} aria-label={t} />} title={<span className={i === 1 ? 'text-muted-foreground line-through' : ''}>{t}</span>} subtitle={['Vence hoy', '03:00 · completado', '16:00'][i]} />
          ))}
        </div>
      </Section>
      <Divider>o pregúntale algo</Divider>
      <InputGroup shape="pill">
        <InputGroupInput placeholder="Escribe a Rocky…" aria-label="Mensaje" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" variant="default" aria-label="Enviar">
            <Send />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Card>
  )
}

export const screenGroups: DemoGroup[] = [
  {
    id: 'bloques',
    title: 'Bloques',
    items: [
      { id: 'block-vault', name: 'Bóveda (SecureVault)', tag: 'rocky', description: 'Lista con panel de vistas y tipos, filas con tono de categoría y código 2FA vivo.', Demo: VaultScreen },
      {
        id: 'block-auth',
        name: 'Abrir y bloqueo',
        tag: 'rocky',
        description: 'Pantallas centradas de 420 px: logo arriba, una tarjeta y un botón ancho.',
        Demo: () => (
          <div className="grid gap-6 md:grid-cols-2">
            <OpenScreen />
            <LockScreen />
          </div>
        ),
      },
      { id: 'block-today', name: 'Hoy (Rocky)', tag: 'rocky', description: 'Saludo, tareas del día y la cápsula para escribir.', Demo: TodayScreen },
    ],
  },
]
