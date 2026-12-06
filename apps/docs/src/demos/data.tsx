import { useEffect, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Label as RLabel, Pie, PieChart, XAxis } from 'recharts'
import {
  BadgeCheck,
  Clock,
  Copy,
  Database,
  ExternalLink,
  Eye,
  FileKey,
  FolderOpen,
  Inbox,
  KeyRound,
  Layers,
  Lock,
  Plus,
  ShieldCheck,
  Terminal,
  Trash2,
} from 'lucide-react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  AspectRatio,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  CountdownRing,
  DataTable,
  DataTableColumnHeader,
  Divider,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Eyebrow,
  Group,
  IconTile,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Kbd,
  KbdGroup,
  ListItem,
  LiveValue,
  Meter,
  Notice,
  Orb,
  Progress,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Section,
  selectColumn,
  Separator,
  SettingsRow,
  Skeleton,
  Spinner,
  Steps,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  ToneDot,
  TONES,
  type ChartConfig,
  type DataTableColumn,
  type Tone,
} from '@rocky/ui'
import { Stage, type DemoGroup } from './kit'

function CardDemo() {
  return (
    <Stage className="items-stretch">
      <Card className="w-full max-w-sm">
        <CardHeader icon={KeyRound}>
          <CardEyebrow>Paso 1 de 2</CardEyebrow>
          <CardTitle>Guarda tu clave de recuperación</CardTitle>
          <CardDescription>Sirve para entrar si olvidas tu clave maestra.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Steps total={2} current={1} />
          <div className="grid grid-cols-3 gap-1.5">
            {['K7Q2M9XA', 'P4WR8T1Z', 'C6HN3VJE', 'Y2LF5DQB', 'R8TK1MWP'].map((g, i) => (
              <span key={g} className="rounded-[9px] border border-border bg-background px-1 py-2 text-center font-mono text-[12.5px] tracking-[0.06em]">
                <em className="mb-px block text-[10px] text-muted-foreground not-italic">{i + 1}</em>
                {g}
              </span>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Button size="xl">Continuar</Button>
        </CardFooter>
      </Card>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Ingresos del mes</CardTitle>
          <CardDescription>Diciembre 2026</CardDescription>
          <CardAction>
            <Badge variant="highlight">+12.4 %</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="font-mono text-[32px] font-medium tracking-tight tabular-nums">$48,210</p>
          <p className="text-[13px] text-muted-foreground">frente a $42,890 en noviembre</p>
        </CardContent>
        <CardFooter className="border-t border-border">
          <Button variant="ghost" size="sm" className="-ml-2">
            Ver detalle
          </Button>
        </CardFooter>
      </Card>
    </Stage>
  )
}

const ROWS: { tone: Tone; icon: typeof KeyRound; title: string; type: string; sub: string; mono?: boolean; extra?: React.ReactNode; otp?: string }[] = [
  { tone: 'blue', icon: KeyRound, title: 'GitHub', type: 'Contraseña', sub: 'dev@ejemplo.com', otp: '482 913' },
  { tone: 'coral', icon: FileKey, title: '*.ejemplo.com', type: 'Certificado', sub: 'CN=*.ejemplo.com', extra: <Badge variant="warning">Vence en 12 d</Badge> },
  { tone: 'teal', icon: Terminal, title: 'Servidor de despliegue', type: 'SSH', sub: 'deploy@srv-01.ejemplo.com:22', mono: true },
  { tone: 'olive', icon: Database, title: 'Postgres principal', type: 'Conexión', sub: 'PostgreSQL · facturacion_prod' },
]

function ListDemo() {
  const [sel, setSel] = useState(0)
  return (
    <Stage className="block">
      <div className="mx-auto flex max-w-2xl flex-col gap-2">
        <Section title="Todas las credenciales" count={7}>
          <div className="flex flex-col gap-2">
            {ROWS.map((r, i) => (
              <ListItem
                key={r.title}
                selected={sel === i}
                onClick={() => setSel(i)}
                leading={<IconTile icon={r.icon} tone={r.tone} />}
                title={r.title}
                meta={
                  <>
                    <Badge tone={r.tone}>{r.type}</Badge>
                    {r.extra}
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
                    <Button variant="ghost" size="icon-sm" aria-label="Abrir" className="max-sm:hidden">
                      <ExternalLink />
                    </Button>
                  </>
                }
              />
            ))}
          </div>
        </Section>
      </div>
    </Stage>
  )
}

function SettingsDemo() {
  return (
    <Stage className="block">
      <div className="mx-auto flex max-w-lg flex-col gap-5">
        <Section title="Seguridad">
          <Group>
            <SettingsRow icon={Lock} title="Cambiar clave maestra" description="Actualiza la clave con la que abres la bóveda" chevron />
            <SettingsRow icon={KeyRound} title="Clave de recuperación" description="Configurada · rotada el 2 abr" value={<Badge variant="highlight">Activa</Badge>} chevron />
            <SettingsRow icon={Clock} title="Bloqueo automático" description="Tras inactividad" value="3 min" />
          </Group>
        </Section>
        <Section title="Zona de peligro">
          <Group>
            <SettingsRow icon={Trash2} danger title="Eliminar clave de recuperación" description="Sin ella no podrás entrar si olvidas la clave maestra" chevron />
          </Group>
        </Section>
      </div>
    </Stage>
  )
}

function ItemDemo() {
  return (
    <Stage className="block">
      <div className="mx-auto flex max-w-lg flex-col gap-4">
        <Item variant="outline">
          <ItemMedia variant="icon">
            <ShieldCheck />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Verificación en dos pasos</ItemTitle>
            <ItemDescription>Protege tu cuenta con un código además de la contraseña.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="highlight">
              Activar
            </Button>
          </ItemActions>
        </Item>
        <ItemGroup className="rounded-xl border border-border">
          {[
            ['AQ', 'Andrés Quesada', 'andres@ejemplo.com'],
            ['RL', 'Rocío López', 'rocio@ejemplo.com'],
          ].map(([i, n, e], k) => (
            <div key={n}>
              {k > 0 && <ItemSeparator />}
              <Item>
                <ItemMedia>
                  <Avatar>
                    <AvatarFallback>{i}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{n}</ItemTitle>
                  <ItemDescription>{e}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button size="icon-sm" variant="ghost" aria-label="Invitar">
                    <Plus />
                  </Button>
                </ItemActions>
              </Item>
            </div>
          ))}
        </ItemGroup>
      </div>
    </Stage>
  )
}

const INVOICES = [
  ['F-0141', 'Pagada', 'Tarjeta', 250],
  ['F-0142', 'Pendiente', 'Transferencia', 150],
  ['F-0143', 'Vencida', 'Transferencia', 350],
  ['F-0144', 'Pagada', 'Tarjeta', 450],
] as const

function TableDemo() {
  return (
    <Stage className="block">
      <Table>
        <TableCaption>Facturas recientes.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Factura</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Método</TableHead>
            <TableHead className="text-right">Importe</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {INVOICES.map(([id, st, m, a]) => (
            <TableRow key={id}>
              <TableCell className="font-mono">{id}</TableCell>
              <TableCell>
                <Badge variant={st === 'Pagada' ? 'highlight' : st === 'Vencida' ? 'destructive' : 'warning'}>{st}</Badge>
              </TableCell>
              <TableCell className="text-foreground-2">{m}</TableCell>
              <TableCell className="text-right font-mono tabular-nums">${a.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total</TableCell>
            <TableCell className="text-right font-mono tabular-nums">$1,200.00</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Stage>
  )
}

type Cred = { name: string; type: string; tone: Tone; owner: string; expires: number; uses: number }
const TYPES: [string, Tone][] = [
  ['Contraseña', 'blue'],
  ['API Key', 'amber'],
  ['OAuth', 'violet'],
  ['SSH', 'teal'],
  ['Certificado', 'coral'],
  ['Conexión', 'olive'],
  ['App secret', 'rose'],
]
const NAMES = ['GitHub', 'Stripe', 'Microsoft Graph', 'srv-01', '*.ejemplo.com', 'Postgres', 'Facturación', 'Cloudflare', 'Hostinger', 'Google Ads', 'AWS root', 'Redis', 'Sentry', 'Vercel', 'Slack bot', 'Coolify', 'Mailgun', 'Twilio', 'OpenSearch', 'Grafana', 'Docker Hub', 'npm', 'NuGet', 'Azure DevOps']
const CREDS: Cred[] = NAMES.map((name, i) => {
  const [type, tone] = TYPES[i % TYPES.length]
  return { name, type, tone, owner: ['Andrés', 'Rocío', 'Equipo'][i % 3], expires: ((i * 37) % 200) - 10, uses: (i * 53) % 400 }
})

const COLUMNS: DataTableColumn<Cred>[] = [
  selectColumn<Cred>(),
  { accessorKey: 'name', header: ({ column }: any) => <DataTableColumnHeader column={column} title="Nombre" />, cell: ({ row }: any) => <span className="font-medium">{row.original.name}</span> },
  { accessorKey: 'type', header: 'Tipo', cell: ({ row }: any) => <Badge tone={row.original.tone}>{row.original.type}</Badge> },
  { accessorKey: 'owner', header: 'Dueño', cell: ({ row }: any) => <span className="text-foreground-2">{row.original.owner}</span> },
  {
    accessorKey: 'expires',
    header: ({ column }: any) => <DataTableColumnHeader column={column} title="Vence en" />,
    cell: ({ row }: any) => {
      const d = row.original.expires as number
      return d < 0 ? <Badge variant="destructive">Vencida</Badge> : d < 30 ? <Badge variant="warning">{d} d</Badge> : <span className="font-mono text-foreground-2 tabular-nums">{d} d</span>
    },
  },
  { accessorKey: 'uses', header: ({ column }: any) => <DataTableColumnHeader column={column} title="Usos" className="ml-auto" />, cell: ({ row }: any) => <div className="text-right font-mono tabular-nums">{row.original.uses}</div> },
]

function DataTableDemo() {
  return (
    <Stage className="block">
      <DataTable columns={COLUMNS} data={CREDS} pageSize={6} searchPlaceholder="Buscar credencial…" unit="credenciales" />
    </Stage>
  )
}

const AREA = [
  { m: 'Jul', ok: 186, err: 80 },
  { m: 'Ago', ok: 305, err: 200 },
  { m: 'Sep', ok: 237, err: 120 },
  { m: 'Oct', ok: 273, err: 190 },
  { m: 'Nov', ok: 209, err: 130 },
  { m: 'Dic', ok: 314, err: 140 },
]
const areaConfig = { ok: { label: 'Completadas', color: 'var(--chart-1)' }, err: { label: 'Pendientes', color: 'var(--chart-2)' } } satisfies ChartConfig
const PIE = [
  { k: 'pw', v: 42, fill: 'var(--color-pw)' },
  { k: 'api', v: 18, fill: 'var(--color-api)' },
  { k: 'ssh', v: 9, fill: 'var(--color-ssh)' },
  { k: 'cert', v: 6, fill: 'var(--color-cert)' },
]
const pieConfig = { v: { label: 'Credenciales' }, pw: { label: 'Contraseñas', color: 'var(--chart-1)' }, api: { label: 'API Keys', color: 'var(--chart-3)' }, ssh: { label: 'SSH', color: 'var(--chart-2)' }, cert: { label: 'Certificados', color: 'var(--chart-5)' } } satisfies ChartConfig

function ChartDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Tareas por mes</CardTitle>
          <CardDescription>Julio – diciembre 2026</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={areaConfig} className="aspect-[16/10] w-full">
            <AreaChart data={AREA} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="m" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
              <Area dataKey="err" type="natural" fill="var(--color-err)" fillOpacity={0.15} stroke="var(--color-err)" strokeWidth={1.5} stackId="a" />
              <Area dataKey="ok" type="natural" fill="var(--color-ok)" fillOpacity={0.2} stroke="var(--color-ok)" strokeWidth={1.5} stackId="a" />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Bóveda por tipo</CardTitle>
          <CardDescription>75 credenciales</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={pieConfig} className="mx-auto aspect-square max-h-60">
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="k" />} />
              <Pie data={PIE} dataKey="v" nameKey="k" innerRadius={62} strokeWidth={4} stroke="var(--background)">
                <RLabel
                  content={({ viewBox }) =>
                    viewBox && 'cx' in viewBox ? (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground font-mono text-2xl font-medium">
                          75
                        </tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 22} className="fill-muted-foreground text-xs">
                          en total
                        </tspan>
                      </text>
                    ) : null
                  }
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Gasto en IA</CardTitle>
          <CardDescription>Dólares por día, últimas dos semanas</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{ usd: { label: 'USD', color: 'var(--chart-1)' } }} className="aspect-auto h-48 w-full">
            <BarChart data={Array.from({ length: 14 }, (_, i) => ({ d: `${((i + 22) % 30) + 1}`, usd: +(0.4 + ((i * 7) % 11) / 6).toFixed(2) }))}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="d" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="usd" fill="var(--color-usd)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

function CarouselDemo() {
  return (
    <Stage className="block px-16">
      <Carousel className="mx-auto w-full max-w-md" opts={{ loop: true }}>
        <CarouselContent>
          {['Briefing de la mañana', 'Tareas de hoy', 'Correo importante', 'Gastos de la semana', 'Servidores'].map((t, i) => (
            <CarouselItem key={t} className="basis-4/5 sm:basis-1/2">
              <Card className="aspect-square justify-between p-5">
                <Eyebrow>{`Tarjeta ${i + 1}`}</Eyebrow>
                <p className="text-lg font-medium">{t}</p>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    </Stage>
  )
}

function AlertDemo() {
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto grid w-full max-w-lg gap-2.5">
        <Alert>
          <BadgeCheck />
          <AlertTitle>Respaldo completado</AlertTitle>
          <AlertDescription>Se guardó a las 03:00 en la VPS.</AlertDescription>
        </Alert>
        <Notice tone="info">Rocky revisa tu bandeja cada 15 minutos.</Notice>
        <Notice tone="success">Clave de recuperación activada.</Notice>
        <Notice tone="warning" title="Certificado por vencer">
          *.ejemplo.com vence en 12 días.
        </Notice>
        <Notice tone="error">No se pudo abrir la bóveda: clave incorrecta.</Notice>
      </div>
    </Stage>
  )
}

function EmptyDemo() {
  return (
    <Stage>
      <Empty className="border border-border-strong">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderOpen />
          </EmptyMedia>
          <EmptyTitle>Tu bóveda está vacía</EmptyTitle>
          <EmptyDescription>Agrega tu primera credencial o importa un CSV de otro gestor.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex gap-2">
            <Button>
              <Plus /> Nueva credencial
            </Button>
            <Button variant="outline">Importar CSV</Button>
          </div>
        </EmptyContent>
      </Empty>
    </Stage>
  )
}

function ProgressDemo() {
  const [v, setV] = useState(13)
  const [f, setF] = useState(1)
  useEffect(() => {
    const t = setTimeout(() => setV(66), 600)
    const i = setInterval(() => setF((x) => (x <= 0 ? 1 : +(x - 1 / 30).toFixed(3))), 1000)
    return () => {
      clearTimeout(t)
      clearInterval(i)
    }
  }, [])
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto grid w-full max-w-md gap-5">
        <div className="grid gap-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Derivando clave (Argon2)…</span>
            <span className="font-mono">{v} %</span>
          </div>
          <Progress value={v} />
        </div>
        <Steps total={4} current={2} />
        <Meter value={2} label="Fuerza" />
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex items-center gap-2">
            <LiveValue>482 913</LiveValue>
            <CountdownRing fraction={f} warning={f < 0.2} />
          </span>
          <Spinner />
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </div>
      </div>
    </Stage>
  )
}

function OrbDemo() {
  return (
    <Stage>
      {(['idle', 'busy', 'ok', 'warning', 'danger', 'focus'] as const).map((s) => (
        <span key={s} className="flex items-center gap-2.5 px-2 font-mono text-[11px] text-muted-foreground">
          <Orb state={s} label={s} /> {s}
        </span>
      ))}
    </Stage>
  )
}

function BadgeDemo() {
  return (
    <Stage className="flex-col">
      <div className="flex flex-wrap justify-center gap-2">
        <Badge variant="default">Nuevo</Badge>
        <Badge>Linux</Badge>
        <Badge variant="highlight">2FA</Badge>
        <Badge variant="warning">Vence en 12 d</Badge>
        <Badge variant="destructive">Vencida</Badge>
        <Badge variant="outline">PFX</Badge>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {TONES.map((t) => (
          <span key={t} className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5">
            <ToneDot tone={t} />
            <Badge tone={t}>{t}</Badge>
          </span>
        ))}
      </div>
    </Stage>
  )
}

function AvatarDemo() {
  return (
    <Stage>
      <Avatar className="size-11">
        <AvatarFallback className="bg-highlight/14 text-highlight">AQ</AvatarFallback>
      </Avatar>
      <AvatarGroup>
        {['AQ', 'RL', 'MT', '+4'].map((i) => (
          <Avatar key={i}>
            <AvatarFallback>{i}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </Stage>
  )
}

function SkeletonDemo() {
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto flex w-full max-w-md flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-[13px] border border-border p-3">
            <Skeleton className="size-9" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </Stage>
  )
}

function SeparatorDemo() {
  return (
    <Stage className="flex-col">
      <div className="w-full max-w-sm">
        <p className="text-sm font-medium">Rocky UI</p>
        <p className="text-[13px] text-muted-foreground">Tinta, crema y un solo resalte.</p>
        <Separator className="my-4" />
        <div className="flex h-5 items-center gap-4 text-sm text-foreground-2">
          <span>Guía</span>
          <Separator orientation="vertical" />
          <span>Componentes</span>
          <Separator orientation="vertical" />
          <span>Bloques</span>
        </div>
        <Divider className="mt-6">o continúa con</Divider>
      </div>
    </Stage>
  )
}

function ScrollDemo() {
  return (
    <Stage>
      <ScrollArea className="h-56 w-56 rounded-xl border border-border">
        <div className="p-3">
          <Eyebrow className="pb-2">Etiquetas</Eyebrow>
          {Array.from({ length: 40 }, (_, i) => `v1.2.0-beta.${40 - i}`).map((t) => (
            <div key={t}>
              <div className="py-1.5 font-mono text-xs">{t}</div>
              <Separator />
            </div>
          ))}
        </div>
      </ScrollArea>
    </Stage>
  )
}

function ResizableDemo() {
  return (
    <Stage className="block">
      <ResizablePanelGroup orientation="horizontal" className="min-h-56 max-w-2xl rounded-xl border border-border">
        <ResizablePanel defaultSize="30%" minSize="20%">
          <div className="flex h-full flex-col gap-1 p-3">
            <Eyebrow className="pb-1">Vistas</Eyebrow>
            {[
              [Layers, 'Todas'],
              [Clock, 'Por vencer'],
              [Inbox, 'Bandeja'],
            ].map(([I, l]) => {
              const Icon = I as typeof Layers
              return (
                <span key={l as string} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-foreground-2">
                  <Icon className="size-4" /> {l as string}
                </span>
              )
            })}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="70%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="60%">
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Lista</div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize="40%">
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Detalle</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </Stage>
  )
}

function AspectDemo() {
  return (
    <Stage>
      <div className="w-full max-w-sm">
        <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-xl border border-border">
          <div className="flex size-full items-end bg-[radial-gradient(circle_at_70%_30%,color-mix(in_srgb,var(--highlight)_30%,transparent),transparent_60%),linear-gradient(135deg,var(--accent),var(--background))] p-4">
            <span className="font-mono text-xs text-muted-foreground">16 : 9</span>
          </div>
        </AspectRatio>
      </div>
    </Stage>
  )
}

export const dataGroups: DemoGroup[] = [
  {
    id: 'superficies',
    title: 'Superficies y listas',
    items: [
      { id: 'card', name: 'Card', description: 'Superficie casi invisible. `CardHeader icon` y `CardEyebrow` dan la tarjeta de paso de SecureVault.', Demo: CardDemo },
      { id: 'list-item', name: 'List Item', tag: 'rocky', description: 'Fila de SecureVault: el único color es el tono de su categoría; la selección se marca con fondo.', Demo: ListDemo },
      { id: 'settings-row', name: 'Settings Row y Group', tag: 'rocky', description: 'Pantalla de configuración con estado visible en cada fila.', Demo: SettingsDemo },
      { id: 'item', name: 'Item', description: 'Fila genérica de shadcn (media, contenido, acciones).', Demo: ItemDemo },
      { id: 'empty', name: 'Empty', description: 'Estado vacío con acción.', Demo: EmptyDemo },
      { id: 'separator', name: 'Separator y Divider', description: 'Líneas de 1 px; Divider con texto.', Demo: SeparatorDemo },
      { id: 'aspect-ratio', name: 'Aspect Ratio', description: 'Proporción fija.', Demo: AspectDemo },
      { id: 'scroll-area', name: 'Scroll Area', description: 'Scroll con barra fina propia.', Demo: ScrollDemo },
      { id: 'resizable', name: 'Resizable', description: 'Paneles redimensionables (react-resizable-panels v4).', Demo: ResizableDemo },
    ],
  },
  {
    id: 'datos',
    title: 'Datos',
    items: [
      { id: 'table', name: 'Table', description: 'Encabezados en mayúsculas pequeñas; números a la derecha en monoespaciada.', Demo: TableDemo },
      {
        id: 'data-table',
        name: 'Data Table',
        description: 'TanStack Table v9 listo: búsqueda, orden, columnas visibles, selección y Pager.',
        Demo: DataTableDemo,
        code: `const columns: DataTableColumn<Cred>[] = [
  selectColumn<Cred>(),
  { accessorKey: 'name', header: ({ column }) => <DataTableColumnHeader column={column} title="Nombre" /> },
]
<DataTable columns={columns} data={creds} pageSize={10} />`,
      },
      {
        id: 'chart',
        name: 'Chart',
        description: 'Recharts con la paleta --chart-1…5 (verde, azul, ámbar, violeta, coral) y tooltip en monoespaciada.',
        Demo: ChartDemo,
        code: `const config = { ok: { label: 'Completadas', color: 'var(--chart-1)' } } satisfies ChartConfig
<ChartContainer config={config}>
  <BarChart data={data}>
    <Bar dataKey="ok" fill="var(--color-ok)" radius={4} />
    <ChartTooltip content={<ChartTooltipContent />} />
  </BarChart>
</ChartContainer>`,
      },
      { id: 'carousel', name: 'Carousel', description: 'Embla con flechas, teclado y puntos (el actual en verde).', Demo: CarouselDemo },
      { id: 'avatar', name: 'Avatar', description: 'Iniciales sobre fondo de acento; grupos apilados.', Demo: AvatarDemo },
      { id: 'badge', name: 'Badge y Tone Dot', description: 'Variantes de estado y tonos de categoría (solo en icono, etiqueta y punto).', Demo: BadgeDemo },
    ],
  },
  {
    id: 'estado',
    title: 'Estado',
    items: [
      { id: 'alert', name: 'Alert y Notice', description: 'Avisos en línea. Notice es el atajo de una línea.', Demo: AlertDemo },
      { id: 'progress', name: 'Progress, Steps, Meter y más', description: 'Progreso, pasos de asistente, medidor de fuerza, código vivo con anillo, spinner y teclas.', Demo: ProgressDemo },
      { id: 'orb', name: 'Orb', tag: 'rocky', description: 'El punto sereno de Rocky: late cuando trabaja; el halo cambia con el estado del día.', Demo: OrbDemo },
      { id: 'skeleton', name: 'Skeleton', description: 'Marcadores de carga.', Demo: SkeletonDemo },
    ],
  },
]
