import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { DateRange } from 'react-day-picker'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowUp,
  Bold,
  CalendarClock,
  ChevronDown,
  Database,
  Globe,
  Italic,
  KeyRound,
  Mail,
  Mic,
  Monitor,
  Pencil,
  Plus,
  Search,
  Send,
  Server,
  ShieldCheck,
  Terminal,
  Trash2,
  Underline,
} from 'lucide-react'
import { Autocomplete, Button, ButtonGroup, ButtonGroupText, Calendar, Checkbox, ChipGroup, DatePicker, DateRangePicker, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet, FieldTitle, Input, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea, Kbd, Label, Meter, NativeSelect, NativeSelectOption, RadioGroup, RadioGroupItem, Segmented, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue, Slider, Switch, Textarea, TimePicker, Toggle, ToggleGroup, ToggleGroupItem } from '@rocky/ui'
import { Combobox } from '@rocky/ui/combobox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@rocky/ui/form'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@rocky/ui/input-otp'
import { toast } from '@rocky/ui/sonner'
import { Stage, type DemoGroup } from './kit'

function ButtonDemo() {
  const [busy, setBusy] = useState(false)
  return (
    <div className="flex flex-col gap-4">
      <Stage>
        <Button>
          <Plus /> Nueva
        </Button>
        <Button variant="secondary">
          <Pencil /> Editar
        </Button>
        <Button variant="outline">Cancelar</Button>
        <Button variant="ghost">Omitir</Button>
        <Button variant="highlight">
          <ShieldCheck /> Activar 2FA
        </Button>
        <Button variant="destructive">
          <Trash2 /> Eliminar
        </Button>
        <Button variant="link">Usar clave de recuperación</Button>
      </Stage>
      <Stage>
        <Button size="sm">Pequeño</Button>
        <Button>Normal</Button>
        <Button size="lg">Grande</Button>
        <Button size="icon-sm" variant="ghost" aria-label="Buscar">
          <Search />
        </Button>
        <Button size="icon" variant="secondary" aria-label="Correo">
          <Mail />
        </Button>
        <Button size="icon-lg" shape="pill" aria-label="Enviar">
          <ArrowUp />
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
        <Button asChild variant="outline">
          <a href="#button">Enlace con asChild</a>
        </Button>
      </Stage>
    </div>
  )
}

function ButtonGroupDemo() {
  return (
    <Stage className="flex-col">
      <ButtonGroup>
        <Button variant="outline">Archivar</Button>
        <Button variant="outline">Posponer</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Más">
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Marcar como leído</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Eliminar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      <ButtonGroup>
        <ButtonGroupText>https://</ButtonGroupText>
        <Input placeholder="ejemplo.com" className="w-48" aria-label="Dominio" />
        <Button variant="secondary">Probar</Button>
      </ButtonGroup>
    </Stage>
  )
}

function FieldDemo() {
  return (
    <Stage className="block">
      <form className="mx-auto max-w-md" onSubmit={(e) => e.preventDefault()}>
        <FieldGroup>
          <FieldSet>
            <FieldLegend variant="label">Identificación</FieldLegend>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="f-svc">Servicio / Título</FieldLabel>
                <Input id="f-svc" defaultValue="GitHub" />
              </Field>
              <Field data-invalid="true">
                <FieldLabel htmlFor="f-pw">Contraseña</FieldLabel>
                <Input id="f-pw" type="password" defaultValue="corta" aria-invalid className="font-mono" />
                <Meter value={1} label="Fuerza" />
                <FieldError>Debe tener al menos 12 caracteres.</FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="f-url">
                  URL del sitio <span className="font-normal text-muted-foreground">(opcional)</span>
                </FieldLabel>
                <Input id="f-url" placeholder="https://" />
                <FieldDescription>Se abre con el botón de la fila.</FieldDescription>
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator>Seguridad</FieldSeparator>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="f-2fa">Autenticación de dos factores</FieldLabel>
              <FieldDescription>Muestra el código en la lista.</FieldDescription>
            </FieldContent>
            <Switch id="f-2fa" defaultChecked />
          </Field>
          <FieldLabel htmlFor="f-plan">
            <Field orientation="horizontal">
              <Checkbox id="f-plan" defaultChecked />
              <FieldContent>
                <FieldTitle>Recordar en este dispositivo</FieldTitle>
                <FieldDescription>Durante 30 días.</FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
          <Button type="submit">Guardar</Button>
        </FieldGroup>
      </form>
    </Stage>
  )
}

function InputDemo() {
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto grid w-full max-w-md gap-3">
        <Input placeholder="dev@ejemplo.com" aria-label="Correo" />
        <Input size="sm" placeholder="Pequeño" aria-label="Pequeño" />
        <Input disabled placeholder="Desactivado" aria-label="Desactivado" />
        <Input type="file" aria-label="Archivo" />
        <Textarea placeholder="Notas…" aria-label="Notas" />
      </div>
    </Stage>
  )
}

function InputGroupDemo() {
  const [q, setQ] = useState('')
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto grid w-full max-w-md gap-3">
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en la bóveda" />
          <InputGroupAddon align="inline-end">
            <Kbd>⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput placeholder="ejemplo.com" className="pl-0.5" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>.com</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup shape="pill">
          <InputGroupInput placeholder="Escribe a Rocky…" aria-label="Mensaje" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-sm" aria-label="Dictar">
              <Mic />
            </InputGroupButton>
            <InputGroupButton size="icon-sm" variant="default" aria-label="Enviar" onClick={() => toast.success('Enviado')}>
              <Send />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupTextarea placeholder="Describe el incidente…" />
          <InputGroupAddon align="block-end" className="border-t border-border">
            <InputGroupText className="font-mono text-xs">0/280</InputGroupText>
            <InputGroupButton variant="default" size="sm" className="ml-auto">
              Publicar
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </Stage>
  )
}

function OtpDemo() {
  const [v, setV] = useState('482')
  return (
    <Stage className="flex-col">
      <InputOTP maxLength={6} value={v} onChange={setV} aria-label="Código de verificación">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p className="text-xs text-muted-foreground">Escribe el código de 6 dígitos de tu app de autenticación.</p>
    </Stage>
  )
}

function SelectDemo() {
  return (
    <Stage>
      <Select defaultValue="prod">
        <SelectTrigger className="w-56" aria-label="Entorno">
          <SelectValue placeholder="Entorno" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Entornos</SelectLabel>
            <SelectItem value="dev">Desarrollo</SelectItem>
            <SelectItem value="staging">Pruebas</SelectItem>
            <SelectItem value="prod">Producción</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectItem value="local" disabled>
            Local (sin conexión)
          </SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger size="sm" className="w-40" aria-label="Zona">
          <SelectValue placeholder="Zona horaria" />
        </SelectTrigger>
        <SelectContent>
          {['America/Mexico_City', 'America/Bogota', 'Europe/Madrid', 'UTC'].map((z) => (
            <SelectItem key={z} value={z}>
              {z}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <NativeSelect defaultValue="es" aria-label="Idioma">
        <NativeSelectOption value="es">Español</NativeSelectOption>
        <NativeSelectOption value="en">English</NativeSelectOption>
      </NativeSelect>
    </Stage>
  )
}

const FRAMEWORKS = [
  { value: 'react', label: 'React', hint: 'Vite + TypeScript' },
  { value: 'next', label: 'Next.js', hint: 'App Router' },
  { value: 'dotnet', label: '.NET 10', hint: 'Minimal API' },
  { value: 'astro', label: 'Astro' },
  { value: 'svelte', label: 'SvelteKit' },
]

function ComboboxDemo() {
  const [v, setV] = useState<string | null>('dotnet')
  const [svc, setSvc] = useState('Git')
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto grid w-full max-w-sm gap-4">
        <div className="grid gap-1.5">
          <Label>Combobox (elegir de una lista con búsqueda)</Label>
          <Combobox options={FRAMEWORKS} value={v} onValueChange={setV} placeholder="Elegir stack…" searchPlaceholder="Buscar stack…" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ac">Autocomplete (texto libre con sugerencias)</Label>
          <Autocomplete id="ac" value={svc} onValueChange={setSvc} options={['GitHub', 'GitLab', 'Gitea', 'Google', 'Grafana']} />
        </div>
      </div>
    </Stage>
  )
}

function ChecksDemo() {
  return (
    <Stage className="items-start gap-10">
      <div className="grid gap-3">
        <Label className="gap-2.5 text-sm text-foreground">
          <Checkbox defaultChecked /> Recordarme
        </Label>
        <Label className="gap-2.5 text-sm text-foreground">
          <Checkbox checked="indeterminate" /> Selección parcial
        </Label>
        <Label className="gap-2.5 text-sm text-foreground">
          <Checkbox disabled /> Desactivado
        </Label>
      </div>
      <RadioGroup defaultValue="3">
        {[
          ['1', '1 minuto'],
          ['3', '3 minutos'],
          ['10', '10 minutos'],
        ].map(([v, l]) => (
          <Label key={v} className="gap-2.5 text-sm text-foreground">
            <RadioGroupItem value={v} /> {l}
          </Label>
        ))}
      </RadioGroup>
      <div className="grid gap-3">
        <Label className="gap-2.5 text-sm text-foreground">
          <Switch defaultChecked /> Bloqueo automático
        </Label>
        <Label className="gap-2.5 text-sm text-foreground">
          <Switch /> Notificaciones
        </Label>
      </div>
    </Stage>
  )
}

function SliderDemo() {
  const [v, setV] = useState([60])
  return (
    <Stage className="flex-col">
      <div className="flex w-full max-w-sm items-center gap-3">
        <Slider value={v} onValueChange={setV} max={100} step={1} aria-label="Volumen" />
        <span className="w-8 text-right font-mono text-xs text-muted-foreground tabular-nums">{v[0]}</span>
      </div>
      <Slider defaultValue={[20, 80]} className="max-w-sm" aria-label="Rango" />
    </Stage>
  )
}

function ToggleDemo() {
  return (
    <Stage>
      <Toggle aria-label="Negrita">
        <Bold />
      </Toggle>
      <Toggle variant="outline" aria-label="Cursiva">
        <Italic />
      </Toggle>
      <Toggle variant="highlight" defaultPressed>
        <ShieldCheck /> Solo con 2FA
      </Toggle>
      <ToggleGroup type="multiple" variant="outline" aria-label="Formato">
        <ToggleGroupItem value="b" aria-label="Negrita">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="i" aria-label="Cursiva">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="u" aria-label="Subrayado">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" defaultValue="l" spacing={1} aria-label="Alineación">
        <ToggleGroupItem value="l" aria-label="Izquierda">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="c" aria-label="Centro">
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="r" aria-label="Derecha">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
    </Stage>
  )
}

function SegmentedDemo() {
  const [sys, setSys] = useState('linux')
  const [exp, setExp] = useState<string | null>('90')
  return (
    <Stage className="flex-col">
      <Segmented
        aria-label="Tipo de sistema"
        value={sys}
        onValueChange={setSys}
        className="w-full max-w-xl"
        options={[
          { value: 'web', label: 'Web', icon: Globe },
          { value: 'win', label: 'Windows', icon: Monitor },
          { value: 'linux', label: 'Linux', icon: Terminal },
          { value: 'db', label: 'Base de datos', icon: Database },
          { value: 'api', label: 'API', icon: Server },
        ]}
      />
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
    </Stage>
  )
}

function DatePickerDemo() {
  const [d, setD] = useState('')
  const [dt, setDt] = useState('2026-12-08T10:00')
  const [t, setT] = useState('09:30')
  const [r, setR] = useState<DateRange | undefined>()
  return (
    <Stage className="flex-col items-stretch">
      <div className="mx-auto grid w-full max-w-sm gap-3">
        <DatePicker value={d} onValueChange={setD} label="Vencimiento" />
        <DatePicker value={dt} onValueChange={setDt} withTime label="Recordatorio" />
        <div className="flex gap-3">
          <TimePicker value={t} onValueChange={setT} />
          <DateRangePicker value={r} onValueChange={setR} className="flex-1" />
        </div>
        <p className="font-mono text-[11px] text-muted-foreground">
          {d || '—'} · {dt} · {t}
        </p>
      </div>
    </Stage>
  )
}

function CalendarDemo() {
  const [d, setD] = useState<Date | undefined>(new Date())
  return (
    <Stage>
      <Calendar mode="single" selected={d} onSelect={setD} className="rounded-xl border border-border" />
      <Calendar mode="single" captionLayout="dropdown" className="rounded-xl border border-border" />
    </Stage>
  )
}

const schema = z.object({
  title: z.string().min(2, 'Escribe al menos 2 caracteres.'),
  email: z.email('Correo no válido.'),
  kind: z.string({ error: 'Elige un tipo.' }).min(1, 'Elige un tipo.'),
  totp: z.boolean(),
})
type FormValues = z.infer<typeof schema>

function FormDemo() {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { title: '', email: '', kind: '', totp: true } })
  return (
    <Stage className="block">
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => toast.success('Credencial guardada', { description: `${v.title} · ${v.email}` }))} className="mx-auto grid max-w-md gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Servicio</FormLabel>
                <FormControl>
                  <Input placeholder="GitHub" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Usuario / Email</FormLabel>
                <FormControl>
                  <Input placeholder="dev@ejemplo.com" {...field} />
                </FormControl>
                <FormDescription>Con el que inicias sesión.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="kind"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Elegir tipo…" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="password">
                      <KeyRound /> Contraseña
                    </SelectItem>
                    <SelectItem value="ssh">
                      <Terminal /> Clave SSH
                    </SelectItem>
                    <SelectItem value="db">
                      <Database /> Cadena de conexión
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="totp"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-xl border border-border bg-surface p-3.5">
                <div className="grid gap-1">
                  <FormLabel className="text-sm text-foreground">Autenticación de dos factores</FormLabel>
                  <FormDescription>Guarda el secreto TOTP.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit">Guardar credencial</Button>
        </form>
      </Form>
    </Stage>
  )
}

export const formGroups: DemoGroup[] = [
  {
    id: 'acciones',
    title: 'Acciones',
    items: [
      {
        id: 'button',
        name: 'Button',
        description: 'Un solo botón principal por pantalla. `highlight` para acciones de estado; `asChild` para enlaces. En el teléfono miden 44 px; desde md, 40 px.',
        Demo: ButtonDemo,
        code: `<Button>Guardar</Button>
<Button variant="outline">Cancelar</Button>
<Button variant="highlight"><ShieldCheck /> Activar 2FA</Button>
<Button size="icon" shape="pill" aria-label="Enviar"><ArrowUp /></Button>
<Button loading={saving}>Guardar</Button>`,
      },
      { id: 'button-group', name: 'Button Group', description: 'Botones o campo + botón unidos en una pieza.', Demo: ButtonGroupDemo },
      { id: 'toggle', name: 'Toggle y Toggle Group', description: 'Botones que se quedan pulsados. `variant="highlight"` para filtros encendidos.', Demo: ToggleDemo },
    ],
  },
  {
    id: 'formularios',
    title: 'Formularios',
    items: [
      { id: 'input', name: 'Input y Textarea', description: 'Campo hundido, foco neutro, 16 px en el teléfono para que iOS no haga zoom.', Demo: InputDemo },
      {
        id: 'field',
        name: 'Field',
        description: 'Composición de campos: etiqueta, descripción, error, grupos, leyendas (la variante `label` es la etiqueta verde de Rocky) y separadores.',
        Demo: FieldDemo,
        code: `<Field data-invalid="true">
  <FieldLabel htmlFor="pw">Contraseña</FieldLabel>
  <Input id="pw" aria-invalid />
  <FieldError>Debe tener al menos 12 caracteres.</FieldError>
</Field>`,
      },
      { id: 'input-group', name: 'Input Group', description: 'Iconos, texto y botones dentro del campo. `shape="pill"` es la cápsula de Rocky para escribir y enviar.', Demo: InputGroupDemo },
      { id: 'input-otp', name: 'Input OTP', description: 'Códigos de un solo uso en monoespaciada.', Demo: OtpDemo },
      { id: 'select', name: 'Select y Native Select', description: 'Lista propia sobre Radix (la opción elegida en verde) o el <select> del sistema con el mismo aspecto.', Demo: SelectDemo },
      { id: 'combobox', name: 'Combobox y Autocomplete', description: 'Elegir de una lista con búsqueda (Popover + Command) o escribir libre con sugerencias.', Demo: ComboboxDemo },
      { id: 'checkbox', name: 'Checkbox, Radio Group y Switch', description: 'Marcados en verde; bordes finos sin marcar.', Demo: ChecksDemo },
      { id: 'slider', name: 'Slider', description: 'Pista fina y perilla verde; admite rangos.', Demo: SliderDemo },
      { id: 'segmented', name: 'Segmented y Chip Group', tag: 'rocky', description: 'Control segmentado de SecureVault (tipo de sistema) y atajos en fila (vencimiento).', Demo: SegmentedDemo },
      { id: 'date-picker', name: 'Date Picker y Time Picker', description: 'Con atajos Hoy / Mañana / Próx. lunes y hora opcional, como en Rocky. Valores en texto local.', Demo: DatePickerDemo, code: `<DatePicker value={fecha} onValueChange={setFecha} withTime />` },
      { id: 'calendar', name: 'Calendar', description: 'react-day-picker en español, lunes primero. Día elegido en crema, hoy en verde.', Demo: CalendarDemo },
      {
        id: 'form',
        name: 'Form',
        description: 'react-hook-form + zod. Envía vacío para ver los errores.',
        Demo: FormDemo,
        code: `const form = useForm({ resolver: zodResolver(schema) })
<Form {...form}>
  <FormField control={form.control} name="email" render={({ field }) => (
    <FormItem>
      <FormLabel>Email</FormLabel>
      <FormControl><Input {...field} /></FormControl>
      <FormMessage />
    </FormItem>
  )} />
</Form>`,
      },
    ],
  },
]
