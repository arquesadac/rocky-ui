import { useState } from 'react'
import {
  Archive,
  Bell,
  Calculator,
  Calendar as CalendarIcon,
  Copy,
  CreditCard,
  Download,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  MoreHorizontal,
  Pencil,
  Save,
  Settings,
  Smile,
  Trash2,
  User,
} from 'lucide-react'
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  IconTile,
  Input,
  Kbd,
  Label,
  ListItem,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  Meter,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  toast,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useConfirm,
} from '@rocky/ui'
import { Stage, type DemoGroup } from './kit'

function DialogDemo() {
  return (
    <Stage>
      <Dialog>
        <DialogTrigger asChild>
          <Button>
            <Lock /> Cambiar clave maestra
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader icon={Lock}>
            <DialogTitle>Cambiar clave maestra</DialogTitle>
            <DialogDescription>La bóveda se vuelve a cifrar con la clave nueva.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field>
              <FieldLabel htmlFor="d-cur">Clave actual</FieldLabel>
              <Input id="d-cur" type="password" className="font-mono" />
            </Field>
            <Field>
              <FieldLabel htmlFor="d-new">Clave nueva</FieldLabel>
              <Input id="d-new" type="password" defaultValue="q7#Lm_v9=R2t^xKp" className="font-mono" />
              <Meter value={5} label="Fuerza" />
            </Field>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={() => toast.success('Clave actualizada')}>
                <Save /> Guardar clave
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary">Diálogo simple</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar perfil</DialogTitle>
            <DialogDescription>Cambia tu nombre visible.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="d-name">Nombre</FieldLabel>
            <Input id="d-name" defaultValue="Andrés" />
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button>Listo</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Stage>
  )
}

function ConfirmDemo() {
  const confirm = useConfirm()
  return (
    <Stage>
      <Button
        variant="destructive"
        onClick={async () => {
          const ok = await confirm({
            title: 'Eliminar «Stripe»',
            description: 'La credencial y su historial se borran de la bóveda. No se puede deshacer.',
            confirmLabel: 'Eliminar',
            danger: true,
            icon: Trash2,
            body: <ListItem interactive={false} className="bg-background" leading={<IconTile icon={KeyRound} tone="amber" />} title="Stripe" meta={<Badge tone="amber">API Key</Badge>} subtitle="sk_live · api.stripe.com" mono />,
          })
          if (ok) toast.success('Credencial eliminada', { action: { label: 'Deshacer', onClick: () => toast('Restaurada') } })
        }}
      >
        <Trash2 /> Eliminar credencial
      </Button>
      <Button
        variant="outline"
        onClick={async () => {
          if (await confirm({ title: '¿Cerrar sesión?', description: 'Tendrás que volver a abrir la bóveda.', icon: LogOut, confirmLabel: 'Cerrar sesión' })) toast('Sesión cerrada')
        }}
      >
        <LogOut /> Confirmación normal
      </Button>
    </Stage>
  )
}

function SheetDemo() {
  return (
    <Stage>
      {(['right', 'left', 'bottom', 'top'] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="secondary">Desde {side === 'right' ? 'la derecha' : side === 'left' ? 'la izquierda' : side === 'bottom' ? 'abajo' : 'arriba'}</Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
              <SheetDescription>Ajusta qué credenciales ves.</SheetDescription>
            </SheetHeader>
            <div className="grid gap-3 px-[18px]">
              <Field>
                <FieldLabel htmlFor={`s-q-${side}`}>Contiene</FieldLabel>
                <Input id={`s-q-${side}`} placeholder="github" />
              </Field>
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button>Aplicar</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </Stage>
  )
}

function DrawerDemo() {
  return (
    <Stage>
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="secondary">
            <MoreHorizontal /> Menú «Más»
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Bóveda</DrawerTitle>
            <DrawerDescription>Arrastra hacia abajo para cerrar.</DrawerDescription>
          </DrawerHeader>
          <div className="mx-auto grid w-full max-w-sm gap-1 px-3">
            <Field className="px-1 pb-2">
              <FieldLabel htmlFor="dr-name">Nombre de la bóveda</FieldLabel>
              <Input id="dr-name" defaultValue="Personal" />
            </Field>
            {[
              [Save, 'Guardar bóveda'],
              [Settings, 'Configuración'],
              [Lock, 'Bloquear ahora'],
            ].map(([I, l]) => {
              const Icon = I as typeof Save
              return (
                <DrawerClose asChild key={l as string}>
                  <button type="button" className="flex h-11 items-center gap-3 rounded-lg px-3 text-left text-sm text-foreground-2 hover:bg-accent hover:text-foreground">
                    <Icon className="size-4" /> {l as string}
                  </button>
                </DrawerClose>
              )
            })}
          </div>
          <DrawerFooter className="mx-auto w-full max-w-sm">
            <DrawerClose asChild>
              <Button variant="outline">Cerrar</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Stage>
  )
}

function PopoverDemo() {
  return (
    <Stage>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary">Dimensiones</Button>
        </PopoverTrigger>
        <PopoverContent className="w-72">
          <div className="grid gap-3">
            <p className="text-sm font-medium">Dimensiones</p>
            {['Ancho', 'Alto'].map((l) => (
              <div key={l} className="grid grid-cols-3 items-center gap-3">
                <Label htmlFor={`p-${l}`}>{l}</Label>
                <Input id={`p-${l}`} defaultValue="100%" size="sm" className="col-span-2" />
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Copiar">
            <Copy />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Copiar contraseña <Kbd>⌘C</Kbd>
        </TooltipContent>
      </Tooltip>
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="link">@rocky</Button>
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex gap-3">
            <Avatar>
              <AvatarFallback>R</AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
              <p className="text-sm font-medium">Rocky</p>
              <p className="text-[13px] text-muted-foreground">Tu asistente personal. Revisa tu bandeja cada 15 minutos.</p>
              <p className="font-mono text-[11px] text-muted-foreground">
                <span className="text-highlight">●</span> en línea
              </p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </Stage>
  )
}

function DropdownDemo() {
  const [bar, setBar] = useState(true)
  const [sort, setSort] = useState('recent')
  return (
    <Stage>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">
            <User /> Mi cuenta
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="start">
          <DropdownMenuLabel>Cuenta</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem>
              <User /> Perfil <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard /> Facturación
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Ajustes <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={bar} onCheckedChange={setBar}>
            Barra de estado
          </DropdownMenuCheckboxItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Ordenar</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenuRadioItem value="recent">Recientes</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="name">Nombre</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="expiry">Vencimiento</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <LogOut /> Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Stage>
  )
}

function ContextMenuDemo() {
  return (
    <Stage>
      <ContextMenu>
        <ContextMenuTrigger className="flex h-36 w-full max-w-sm items-center justify-center rounded-xl border border-dashed border-border-strong text-sm text-muted-foreground">
          Clic derecho (o mantener pulsado) aquí
        </ContextMenuTrigger>
        <ContextMenuContent className="w-56">
          <ContextMenuItem>
            <Pencil /> Editar <ContextMenuShortcut>E</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <Copy /> Copiar contraseña <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Download /> Exportar
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>CSV</ContextMenuItem>
              <ContextMenuItem>JSON</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuCheckboxItem checked>Fijar arriba</ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">
            <Trash2 /> Eliminar
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </Stage>
  )
}

function MenubarDemo() {
  return (
    <Stage>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Archivo</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Nueva credencial <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              Importar CSV… <MenubarShortcut>⌘I</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              Guardar bóveda <MenubarShortcut>⌘S</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Ver</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked>Panel lateral</MenubarCheckboxItem>
            <MenubarCheckboxItem>Códigos 2FA en la lista</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Ayuda</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Atajos de teclado</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Stage>
  )
}

function CommandDemo() {
  const [open, setOpen] = useState(false)
  // Valor controlado vacío: cmdk no preselecciona ni desplaza la página al montar la lista en línea.
  const [value, setValue] = useState('')
  const items = (
    <>
      <CommandEmpty>Sin resultados.</CommandEmpty>
      <CommandGroup heading="Sugerencias">
        <CommandItem>
          <CalendarIcon /> Calendario
        </CommandItem>
        <CommandItem>
          <Smile /> Buscar emoji
        </CommandItem>
        <CommandItem disabled>
          <Calculator /> Calculadora
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Ajustes">
        <CommandItem>
          <User /> Perfil <CommandShortcut>⌘P</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <Bell /> Notificaciones
        </CommandItem>
        <CommandItem>
          <Settings /> Configuración <CommandShortcut>⌘,</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </>
  )
  return (
    <Stage className="flex-col">
      <Command value={value} onValueChange={setValue} className="max-w-md rounded-xl border border-border">
        <CommandInput placeholder="Escribe un comando o busca…" />
        <CommandList>{items}</CommandList>
      </Command>
      <p className="text-[13px] text-muted-foreground">
        En esta guía, <Kbd>⌘</Kbd> <Kbd>K</Kbd> abre el buscador de componentes, o{' '}
        <button type="button" className="text-highlight hover:underline" onClick={() => setOpen(true)}>
          abre la paleta
        </button>
      </p>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Escribe un comando o busca…" />
        <CommandList>{items}</CommandList>
      </CommandDialog>
    </Stage>
  )
}

function ToastDemo() {
  return (
    <Stage>
      <Button variant="secondary" onClick={() => toast('Recordatorio creado', { description: 'Mañana a las 09:00' })}>
        <Bell /> Normal
      </Button>
      <Button variant="secondary" onClick={() => toast.success('Copiado al portapapeles')}>
        Éxito
      </Button>
      <Button variant="secondary" onClick={() => toast.warning('El certificado vence en 12 días')}>
        Aviso
      </Button>
      <Button variant="secondary" onClick={() => toast.error('No se pudo abrir la bóveda')}>
        Error
      </Button>
      <Button variant="secondary" onClick={() => toast('Movida a archivo', { icon: <Archive className="size-4" />, action: { label: 'Deshacer', onClick: () => toast.success('Restaurada') } })}>
        <Inbox /> Con acción
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.promise(new Promise((r) => setTimeout(r, 1500)), {
            loading: 'Guardando bóveda…',
            success: 'Bóveda guardada',
            error: 'Error',
          })
        }
      >
        Promesa
      </Button>
    </Stage>
  )
}

export const overlayGroups: DemoGroup[] = [
  {
    id: 'capas',
    title: 'Capas',
    items: [
      {
        id: 'dialog',
        name: 'Dialog',
        description: 'Hoja que sale desde abajo en el teléfono, panel centrado de 18 px en el PC. `DialogHeader icon` da la cabecera de SecureVault.',
        Demo: DialogDemo,
        code: `<Dialog>
  <DialogTrigger asChild><Button>Abrir</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader icon={Lock}>
      <DialogTitle>Cambiar clave maestra</DialogTitle>
      <DialogDescription>…</DialogDescription>
    </DialogHeader>
    …
    <DialogFooter>…</DialogFooter>
  </DialogContent>
</Dialog>`,
      },
      {
        id: 'alert-dialog',
        name: 'Alert Dialog y useConfirm',
        description: 'Confirmaciones con promesa desde cualquier lugar: `if (await confirm({...}))`. También están las piezas AlertDialog* de shadcn.',
        Demo: ConfirmDemo,
        code: `const confirm = useConfirm()
if (await confirm({ title: 'Eliminar «Stripe»', danger: true, icon: Trash2 })) borrar()`,
      },
      { id: 'sheet', name: 'Sheet', description: 'Panel que entra por un lado.', Demo: SheetDemo },
      { id: 'drawer', name: 'Drawer', description: 'Hoja con arrastre para cerrar (vaul), como el menú «Más» del teléfono.', Demo: DrawerDemo },
      { id: 'popover', name: 'Popover, Tooltip y Hover Card', description: 'El tooltip va invertido (crema sobre tinta) para distinguirlo de los paneles.', Demo: PopoverDemo },
      { id: 'sonner', name: 'Toast (Sonner)', description: 'Avisos breves con icono de estado y acción en verde. `<Toaster />` una vez en la app.', Demo: ToastDemo, code: `toast.success('Copiado')\ntoast('Movida', { action: { label: 'Deshacer', onClick: undo } })` },
    ],
  },
  {
    id: 'menus',
    title: 'Menús',
    items: [
      { id: 'dropdown-menu', name: 'Dropdown Menu', description: 'Etiquetas de grupo en verde, atajos en monoespaciada, elementos destructivos en rojo.', Demo: DropdownDemo },
      { id: 'context-menu', name: 'Context Menu', description: 'Menú de clic derecho (o pulsación larga).', Demo: ContextMenuDemo },
      { id: 'menubar', name: 'Menubar', description: 'Barra de menús de escritorio.', Demo: MenubarDemo },
      { id: 'command', name: 'Command', description: 'Lista con búsqueda y paleta de comandos ⌘K.', Demo: CommandDemo },
    ],
  },
]
