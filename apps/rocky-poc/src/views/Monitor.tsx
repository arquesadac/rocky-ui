import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts'
import { Box, Globe, RefreshCw, Server, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card, Eyebrow, IconTile, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle, Progress, Section, Segmented } from '@rocky/ui'
import { toast } from '@rocky/ui/sonner'
import { ViewHeader } from '../ui'
import { IdeaTag } from '../ideas'
import { useRocky } from '../store'
import { AutofixPanel, IncidentCard, IncidentHistory, isDown, useOpenIncident } from './Autofix'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@rocky/ui/chart'

const HOST = [
  { label: 'CPU', value: 23, sub: '4 núcleos', warn: 75, danger: 90 },
  { label: 'RAM', value: 58, sub: '4.6 de 8.0 GB', warn: 80, danger: 90 },
  { label: 'Disco', value: 61, sub: '48.9 de 80 GB', warn: 75, danger: 85 },
  { label: 'Carga (1 min)', value: 31, sub: '5 min 1.02 · 15 min 0.88', warn: 70, danger: 100, raw: '1.24' },
]
const CONTAINERS = [
  ['rocky-api', 'Up 23 d', '182 MB', 'ok'],
  ['rocky-web', 'Up 23 d', '34 MB', 'ok'],
  ['postgres', 'Up 23 d', '412 MB', 'ok'],
  ['redis', 'Up 23 d', '28 MB', 'ok'],
  ['coolify', 'Up 4 d', '520 MB', 'ok'],
  ['securevault', 'Up 9 d', '22 MB', 'ok'],
  ['backup-cron', 'Exited (0) hace 3 h', '0 MB', 'idle'],
]
const SITES = [
  ['rocky.ejemplo.com', 200, 142, 99.98],
  ['vault.ejemplo.com', 200, 88, 100],
  ['api.ejemplo.com', 200, 211, 99.91],
  ['blog.ejemplo.com', 200, 164, 99.4],
] as const
const EXPIRIES = [
  ['*.ejemplo.com', 'Certificado TLS', 12],
  ['ejemplo.com', 'Dominio', 143],
  ['Token de GHCR', 'Credencial', 41],
] as const

export function Monitor() {
  const [range, setRange] = useState('24h')
  const incident = useOpenIncident()
  const { incidents } = useRocky()
  const blogDown = isDown(incidents, 'blog')
  return (
    <div className="flex flex-col gap-6">
      <ViewHeader
        title="Monitoreo"
        description="vps-rocky · actualizado hace 30 s"
        actions={
          <>
            <Segmented look="pill" size="sm" aria-label="Periodo" value={range} onValueChange={setRange} options={['1h', '24h', '7d'].map((v) => ({ value: v, label: v }))} />
            <Button variant="outline" size="icon" aria-label="Actualizar" onClick={() => toast.success('Lectura actualizada')}>
              <RefreshCw />
            </Button>
          </>
        }
      />
      {incident && <IncidentCard incident={incident} />}
      <Glance blogDown={blogDown} />
      <AutofixPanel />
      <Section title="Servidor (VPS)" action={<Badge variant="highlight">Encendido hace 23 d</Badge>}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {HOST.map((h) => {
            const tone = h.value >= h.danger ? 'destructive' : h.value >= h.warn ? 'warning' : 'highlight'
            return (
              <Card key={h.label} className="gap-2 p-4">
                <span className="text-[13px] text-muted-foreground">{h.label}</span>
                <span className="font-mono text-[24px] font-medium tabular-nums">{h.raw ?? `${h.value} %`}</span>
                <Progress value={h.value} tone={tone} />
                <span className="truncate font-mono text-[11px] text-muted-foreground">{h.sub}</span>
              </Card>
            )
          })}
        </div>
      </Section>
      <CpuChart range={range} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Section title="Contenedores" count={`${CONTAINERS.filter((c) => c[3] === 'ok').length}/${CONTAINERS.length}`}>
          <ItemGroup className="rounded-xl border border-border bg-surface">
            {CONTAINERS.map(([name, status, mem, state], i) => (
              <div key={name}>
                {i > 0 && <ItemSeparator />}
                <Item size="sm">
                  <ItemMedia>
                    <span className={`size-2 rounded-full ${state === 'ok' ? 'bg-highlight shadow-[0_0_0_3px_color-mix(in_srgb,var(--highlight)_25%,transparent)]' : 'bg-muted-foreground'}`} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="font-mono text-[13px]">{name}</ItemTitle>
                  </ItemContent>
                  <ItemActions className="gap-3 font-mono text-[11.5px] text-muted-foreground">
                    <span className="max-sm:hidden">{status}</span>
                    <span>{mem}</span>
                  </ItemActions>
                </Item>
              </div>
            ))}
          </ItemGroup>
        </Section>
        <div className="flex flex-col gap-6">
          <Section title="Sitios" count={SITES.length}>
            <div className="flex flex-col gap-2">
              {SITES.map(([host, code0, ms0, up]) => {
                const down = host.startsWith('blog') && blogDown
                const code = down ? 503 : code0
                const ms = down ? 0 : ms0
                const ok = code === 200
                return (
                  <Item key={host} variant="outline" size="sm">
                    <ItemMedia>
                      <IconTile icon={Globe} tone={ok ? 'highlight' : 'destructive'} size="sm" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="text-[13.5px]">{host}</ItemTitle>
                      <ItemDescription className="font-mono text-[11px]">{ok ? `${code} · ${ms} ms` : `${code} · sin respuesta`}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Badge variant={up >= 99.9 ? 'highlight' : up >= 99 ? 'warning' : 'destructive'} className="font-mono">
                        {up} %
                      </Badge>
                    </ItemActions>
                  </Item>
                )
              })}
            </div>
          </Section>
          <Section title="Vencimientos">
            <div className="flex flex-col gap-2">
              {EXPIRIES.map(([name, kind, days]) => (
                <Item key={name} variant="outline" size="sm">
                  <ItemMedia>
                    <IconTile icon={kind === 'Certificado TLS' ? ShieldCheck : kind === 'Dominio' ? Globe : Box} tone={days < 15 ? 'warning' : 'neutral'} size="sm" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="text-[13.5px]">{name}</ItemTitle>
                    <ItemDescription className="text-[12px]">{kind}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Badge variant={days < 15 ? 'warning' : 'secondary'}>{days} d</Badge>
                  </ItemActions>
                </Item>
              ))}
            </div>
          </Section>
        </div>
      </div>
      <IncidentHistory />
      <Card className="flex-row items-center gap-3 p-4">
        <IconTile icon={Server} tone="neutral" />
        <div className="min-w-0 flex-1">
          <Eyebrow>Seguridad</Eyebrow>
          <p className="text-sm text-foreground-2">0 intentos de acceso bloqueados hoy · Cloudflare activo · respaldo de las 03:00 verificado</p>
        </div>
      </Card>
    </div>
  )
}

/** De un vistazo: todos los servicios en una fila con su estado. */
function Glance({ blogDown }: { blogDown: boolean }) {
  const items = [
    ...CONTAINERS.map(([n, , , st]) => ({ n, st: st === 'ok' ? 'ok' : 'idle' })),
    { n: 'blog', st: blogDown ? 'down' : 'ok' },
    ...SITES.filter(([h]) => !h.startsWith('blog')).map(([h, code]) => ({ n: h.split('.')[0], st: code === 200 ? 'ok' : 'down' })),
    { n: 'certificado', st: 'warn' },
  ]
  const down = items.filter((i) => i.st === 'down').length
  const warn = items.filter((i) => i.st === 'warn').length
  return (
    <section aria-label="Estado de un vistazo" className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`size-2.5 rounded-full ${down ? 'bg-destructive' : 'bg-highlight'}`} />
        <span className="text-sm font-medium">{down ? `${down} servicio caído` : 'Todo en orden'}</span>
        <span className="text-[13px] text-muted-foreground">· {items.length - down - warn} bien · {warn} aviso · {down} caído</span>
        <IdeaTag id="glance" className="ml-auto" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((i) => (
          <span key={i.n} className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[11.5px] ${i.st === 'down' ? 'border-destructive/50 bg-destructive/10 text-destructive' : i.st === 'warn' ? 'border-warning/50 bg-warning/10 text-warning' : 'border-border text-foreground-2'}`}>
            <span className={`size-1.5 rounded-full ${i.st === 'ok' ? 'bg-highlight' : i.st === 'idle' ? 'bg-muted-foreground' : 'bg-current'}`} />
            {i.n}
          </span>
        ))}
      </div>
    </section>
  )
}

const cpuConfig = { cpu: { label: 'CPU', color: 'var(--chart-1)' }, disk: { label: 'Disco', color: 'var(--chart-2)' } } satisfies ChartConfig

/** CPU y disco con umbrales visibles al 75 % y 90 %. Datos de ejemplo. */
function CpuChart({ range }: { range: string }) {
  const n = range === '1h' ? 12 : range === '24h' ? 24 : 28
  const data = Array.from({ length: n }, (_, i) => ({
    t: range === '1h' ? `${i * 5}′` : range === '24h' ? `${String(i).padStart(2, '0')}h` : `d${Math.floor(i / 4) + 1}`,
    cpu: Math.round(18 + 14 * Math.abs(Math.sin(i * 0.7)) + (i === Math.floor(n * 0.6) ? 62 : 0)),
    disk: Math.round(58 + i * (6 / n)),
  }))
  return (
    <section aria-label="CPU y disco" className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2">
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">CPU y disco</h2>
        <IdeaTag id="thresholds" />
        <span className="ml-auto flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-warning" /> 75 %</span>
          <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-destructive" /> 90 %</span>
        </span>
      </div>
      <ChartContainer config={cpuConfig} className="aspect-auto h-44 w-full">
        <LineChart data={data} margin={{ left: 0, right: 8, top: 6 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="t" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" minTickGap={24} />
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickLine={false} axisLine={false} width={42} tickFormatter={(v) => `${v} %`} />
          <ReferenceLine y={75} stroke="var(--warning)" strokeDasharray="4 4" strokeOpacity={0.7} />
          <ReferenceLine y={90} stroke="var(--destructive)" strokeDasharray="4 4" strokeOpacity={0.7} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
          <Line dataKey="cpu" type="monotone" stroke="var(--color-cpu)" strokeWidth={1.75} dot={false} />
          <Line dataKey="disk" type="monotone" stroke="var(--color-disk)" strokeWidth={1.5} dot={false} strokeDasharray="2 3" />
        </LineChart>
      </ChartContainer>
    </section>
  )
}
