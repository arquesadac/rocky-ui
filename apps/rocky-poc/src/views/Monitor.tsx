import { useState } from 'react'
import { Box, Globe, RefreshCw, Server, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card, Eyebrow, IconTile, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle, Progress, Section, Segmented, toast } from '@rocky/ui'
import { ViewHeader } from '../ui'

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
  ['blog.ejemplo.com', 503, 0, 97.4],
] as const
const EXPIRIES = [
  ['*.ejemplo.com', 'Certificado TLS', 12],
  ['ejemplo.com', 'Dominio', 143],
  ['Token de GHCR', 'Credencial', 41],
] as const

export function Monitor() {
  const [range, setRange] = useState('24h')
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
              {SITES.map(([host, code, ms, up]) => {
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
