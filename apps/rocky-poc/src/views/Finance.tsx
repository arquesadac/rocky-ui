import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'
import { ArrowDownRight, ArrowUpRight, PiggyBank, Plus, Receipt, Wallet } from 'lucide-react'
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

const TREND = [
  { m: 'Jul', gasto: 7400, ingreso: 18500 },
  { m: 'Ago', gasto: 8900, ingreso: 18500 },
  { m: 'Sep', gasto: 6900, ingreso: 21000 },
  { m: 'Oct', gasto: 9800, ingreso: 18500 },
  { m: 'Nov', gasto: 8200, ingreso: 19800 },
  { m: 'Dic', gasto: 4166, ingreso: 18500 },
]
const trendConfig = { ingreso: { label: 'Ingresos', color: 'var(--chart-1)' }, gasto: { label: 'Gastos', color: 'var(--chart-5)' } } satisfies ChartConfig
const BUDGETS = [
  { cat: 'super', limit: 4000 },
  { cat: 'transporte', limit: 1500 },
  { cat: 'ocio', limit: 1200 },
  { cat: 'servicios', limit: 1500 },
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
                    <TableCell className="font-medium">{t.desc}</TableCell>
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
                <InputGroupText>$</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="tx-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="font-mono" />
              <InputGroupAddon align="inline-end">
                <InputGroupText className="font-mono text-xs">MXN</InputGroupText>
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
