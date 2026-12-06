import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'
import { ArrowDownRight, ArrowUpRight, Mail, PiggyBank, Plus, Receipt, Wallet } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChipGroup,
  DatePicker,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  IconTile,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Progress,
  Section,
  Segmented,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
  type ChartConfig,
} from '@rocky/ui'
import { CATEGORIES, money, parseLocal, useRocky } from '../store'
import { ViewHeader } from '../ui'
import { IdeaTag } from '../ideas'
import { MailFinance } from './MailFinance'
import { Tooltip, TooltipContent, TooltipTrigger } from '@rocky/ui'

const TREND = [
  { m: 'Jul', gasto: 262000, ingreso: 650000 },
  { m: 'Ago', gasto: 318000, ingreso: 650000 },
  { m: 'Sep', gasto: 241000, ingreso: 720000 },
  { m: 'Oct', gasto: 344000, ingreso: 650000 },
  { m: 'Nov', gasto: 289000, ingreso: 690000 },
  { m: 'Dic', gasto: 151150, ingreso: 650000 },
]
const trendConfig = { ingreso: { label: 'Ingresos', color: 'var(--chart-1)' }, gasto: { label: 'Gastos', color: 'var(--chart-5)' } } satisfies ChartConfig
const BUDGETS = [
  { cat: 'super', limit: 150000 },
  { cat: 'transporte', limit: 60000 },
  { cat: 'ocio', limit: 40000 },
  { cat: 'servicios', limit: 50000 },
]
const dayFmt = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })

export function Finance() {
  const { txs } = useRocky()
  const [adding, setAdding] = useState(false)
  const income = txs.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const spent = -txs.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)
  const byCat = (c: string) => -txs.filter((t) => t.category === c && t.amount < 0).reduce((s, t) => s + t.amount, 0)

  return (
    <div className="flex flex-col gap-6">
      <ViewHeader
        title="Finanzas"
        description="Diciembre 2026 · datos de ejemplo"
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus /> Movimiento
          </Button>
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Ingresos', value: income, icon: ArrowUpRight, tone: 'highlight' as const, sub: '1 movimiento' },
          { label: 'Gastos', value: spent, icon: ArrowDownRight, tone: 'destructive' as const, sub: `${txs.filter((t) => t.amount < 0).length} movimientos` },
          { label: 'Ahorro', value: income - spent, icon: PiggyBank, tone: 'highlight' as const, sub: `${Math.round(((income - spent) / income) * 100)} % del ingreso` },
        ].map((k) => (
          <Card key={k.label} className="gap-2 p-4">
            <div className="flex items-center gap-2.5">
              <IconTile icon={k.icon} tone={k.tone} size="sm" />
              <span className="text-[13px] text-muted-foreground">{k.label}</span>
            </div>
            <p className="font-mono text-[26px] font-medium tracking-tight tabular-nums">{money(k.value)}</p>
            <p className="text-xs text-muted-foreground">{k.sub}</p>
          </Card>
        ))}
      </div>

      <MailFinance />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Últimos seis meses</CardTitle>
            <CardDescription>Ingresos frente a gastos</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={trendConfig} className="aspect-[16/9] w-full">
              <AreaChart data={TREND} margin={{ left: 6, right: 6 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="m" tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                <Area dataKey="ingreso" type="natural" fill="var(--color-ingreso)" fillOpacity={0.15} stroke="var(--color-ingreso)" strokeWidth={1.5} />
                <Area dataKey="gasto" type="natural" fill="var(--color-gasto)" fillOpacity={0.15} stroke="var(--color-gasto)" strokeWidth={1.5} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="gap-4 p-5">
          <Section title="Presupuestos" count="dic">
            <div className="flex flex-col gap-4">
              {BUDGETS.map((b) => {
                const c = CATEGORIES.find((x) => x.value === b.cat)!
                const used = byCat(b.cat)
                const pct = Math.min(100, (used / b.limit) * 100)
                return (
                  <div key={b.cat} className="grid gap-1.5">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge tone={c.tone}>{c.label}</Badge>
                      <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                        {money(used)} / {money(b.limit)}
                      </span>
                    </div>
                    <Progress value={pct} tone={pct >= 90 ? 'destructive' : pct >= 70 ? 'warning' : 'highlight'} />
                  </div>
                )
              })}
            </div>
          </Section>
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Breakdown />
        <Heatmap />
      </div>

      <Section title="Movimientos" count={txs.length}>
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader className="bg-surface">
              <TableRow className="hover:bg-transparent">
                <TableHead>Fecha</TableHead>
                <TableHead>Concepto</TableHead>
                <TableHead className="max-sm:hidden">Categoría</TableHead>
                <TableHead className="text-right">Importe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txs.map((t) => {
                const c = CATEGORIES.find((x) => x.value === t.category)
                const d = parseLocal(t.date)
                return (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{d ? dayFmt.format(d) : ''}</TableCell>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        {t.desc}
                        {t.source === 'correo' && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Mail className="size-3.5 shrink-0 text-highlight" aria-label="Llegó por correo" tabIndex={0} />
                            </TooltipTrigger>
                            <TooltipContent>Anotado desde un aviso del banco</TooltipContent>
                          </Tooltip>
                        )}
                      </span>
                    </TableCell>
                    <TableCell className="max-sm:hidden">{c ? <Badge tone={c.tone}>{c.label}</Badge> : <Badge variant="highlight">Ingreso</Badge>}</TableCell>
                    <TableCell className={`text-right font-mono tabular-nums ${t.amount > 0 ? 'text-highlight' : ''}`}>
                      {t.amount > 0 ? '+' : '−'}
                      {money(Math.abs(t.amount))}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Section>
      <TxDialog open={adding} onOpenChange={setAdding} />
    </div>
  )
}

function TxDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { addTx } = useRocky()
  const today = new Date()
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const [kind, setKind] = useState<'gasto' | 'ingreso'>('gasto')
  const [amount, setAmount] = useState('')
  const [desc, setDesc] = useState('')
  const [cat, setCat] = useState<string | null>('super')
  const [date, setDate] = useState(ymd)
  const value = Number(amount.replace(/[^\d.]/g, ''))
  const reset = () => {
    setAmount('')
    setDesc('')
    setKind('gasto')
    setCat('super')
    setDate(ymd)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) reset()
      }}
    >
      <DialogContent>
        <DialogHeader icon={kind === 'gasto' ? Receipt : Wallet}>
          <DialogTitle>Nuevo movimiento</DialogTitle>
          <DialogDescription>También puedes decírselo a Rocky: «gasté 250 en el cine».</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Segmented
            aria-label="Tipo"
            value={kind}
            onValueChange={setKind}
            options={[
              { value: 'gasto', label: 'Gasto', icon: ArrowDownRight },
              { value: 'ingreso', label: 'Ingreso', icon: ArrowUpRight },
            ]}
          />
          <Field>
            <FieldLabel htmlFor="tx-amount">Importe</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>₡</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="tx-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="font-mono" />
              <InputGroupAddon align="inline-end">
                <InputGroupText className="font-mono text-xs">CRC</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="tx-desc">Concepto</FieldLabel>
            <Input id="tx-desc" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Supermercado" />
          </Field>
          {kind === 'gasto' && (
            <Field>
              <FieldLabel>Categoría</FieldLabel>
              <ChipGroup aria-label="Categoría" value={cat} onValueChange={setCat} options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} />
            </Field>
          )}
          <Field>
            <FieldLabel>Fecha</FieldLabel>
            <DatePicker value={date} onValueChange={setDate} clearable={false} label="Fecha" />
          </Field>
        </div>
        <DialogFooter sticky>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            disabled={!value || !desc.trim()}
            onClick={() => {
              addTx({ date: `${date}T12:00`, desc: desc.trim(), category: kind === 'ingreso' ? 'ingreso' : (cat ?? 'super'), amount: kind === 'gasto' ? -value : value })
              toast.success('Movimiento guardado', { description: `${desc.trim()} · ${money(value)}` })
              onOpenChange(false)
              reset()
            }}
          >
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Desglose del mes: barra apilada con el tono de cada categoría. */
function Breakdown() {
  const { txs } = useRocky()
  const rows = CATEGORIES.map((c) => ({ c, v: -txs.filter((t) => t.category === c.value && t.amount < 0).reduce((s, t) => s + t.amount, 0) }))
    .filter((r) => r.v > 0)
    .sort((a, b) => b.v - a.v)
  const total = rows.reduce((s, r) => s + r.v, 0)
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center gap-2">
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">En qué se fue</h2>
        <IdeaTag id="breakdown" />
        <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">{money(total)}</span>
      </div>
      <div className="flex h-3 overflow-hidden rounded-full bg-border" role="img" aria-label="Gasto por categoría">
        {rows.map(({ c, v }) => (
          <div key={c.value} className="rk-tone-dot h-full border-r-2 border-background last:border-r-0" style={{ width: `${(v / total) * 100}%`, ['--tc' as string]: `var(--tone-${c.tone})` }} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
        {rows.map(({ c, v }) => (
          <li key={c.value} className="flex items-center gap-2 text-sm">
            <span className="rk-tone-dot size-2 shrink-0 rounded-[3px]" style={{ ['--tc' as string]: `var(--tone-${c.tone})` }} />
            <span className="min-w-0 flex-1 truncate text-foreground-2">{c.label}</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{Math.round((v / total) * 100)} %</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Mapa de calor: 8 semanas, un cuadro por día; más intenso = más gasto. Datos de ejemplo. */
function Heatmap() {
  const weeks = 8
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const startDay = new Date(today)
  startDay.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7)
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(startDay)
    d.setDate(startDay.getDate() + i)
    const future = d > today
    // Patrón de ejemplo: más gasto en fin de semana y en quincena.
    const base = ((d.getDate() * 37 + d.getMonth() * 11) % 9) * 1800
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 15600 : 0
    const payday = d.getDate() === 15 || d.getDate() === 30 ? 27000 : 0
    return { d, v: future ? -1 : base + weekend + payday }
  })
  const max = Math.max(...cells.map((c) => c.v))
  const level = (v: number) => (v < 0 ? -1 : v === 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)))
  const fmt = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' })
  const op = ['0', '0.22', '0.45', '0.7', '1']
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center gap-2">
        <h2 className="text-[10.5px] font-medium tracking-[0.09em] text-highlight uppercase">Gasto por día</h2>
        <IdeaTag id="heatmap" />
        <span className="ml-auto text-xs text-muted-foreground">8 semanas</span>
      </div>
      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-1 pt-0.5 font-mono text-[9.5px] text-muted-foreground">
          {['L', '', 'X', '', 'V', '', 'D'].map((l, i) => (
            <span key={i} className="flex h-4 items-center sm:h-[18px]">
              {l}
            </span>
          ))}
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-1">
          {cells.map(({ d, v }, i) => {
            const lv = level(v)
            return (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={lv < 0 ? -1 : 0}
                    className={`size-4 rounded-[4px] sm:size-[18px] ${lv < 0 ? 'bg-transparent' : lv === 0 ? 'bg-border' : 'bg-highlight'} ${d.getTime() === today.getTime() ? 'ring-1 ring-foreground/60' : ''}`}
                    style={lv > 0 ? { opacity: op[lv] } : undefined}
                    aria-label={lv < 0 ? undefined : `${fmt.format(d)}: ${money(v)}`}
                  />
                </TooltipTrigger>
                {lv >= 0 && (
                  <TooltipContent>
                    {fmt.format(d).replace('.', '')} · <span className="font-mono">{money(v)}</span>
                  </TooltipContent>
                )}
              </Tooltip>
            )
          })}
        </div>
      </div>
      <div className="flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground">
        Menos
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`size-3 rounded-[3px] ${l === 0 ? 'bg-border' : 'bg-highlight'}`} style={l ? { opacity: op[l] } : undefined} />
        ))}
        Más
      </div>
    </Card>
  )
}
