import { useState } from 'react'
import { ChevronsUpDown, FileText, Inbox, KeyRound, MessageSquare, MoreHorizontal, Settings, ShieldCheck, Sunrise, User } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldLabel,
  Input,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  Pager,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  TabBar,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TopNav,
} from '@rocky/ui'
import { Stage, type DemoGroup } from './kit'

function TabsDemo() {
  return (
    <Stage className="flex-col items-stretch gap-8">
      <Tabs defaultValue="open" className="mx-auto w-full max-w-sm">
        <TabsList className="w-full">
          <TabsTrigger value="open">Abrir</TabsTrigger>
          <TabsTrigger value="create">Crear</TabsTrigger>
        </TabsList>
        <TabsContent value="open">
          <Field>
            <FieldLabel htmlFor="t-pw">Clave maestra</FieldLabel>
            <Input id="t-pw" type="password" className="font-mono" />
          </Field>
        </TabsContent>
        <TabsContent value="create">
          <p className="text-sm text-muted-foreground">Después configurarás tu clave de recuperación.</p>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="chat" className="items-center">
        <TabsList variant="pill">
          <TabsTrigger value="chat">
            <MessageSquare /> Chat
          </TabsTrigger>
          <TabsTrigger value="inbox">
            <Inbox /> Bandeja
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="general">
        <TabsList variant="line">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="security">Seguridad</TabsTrigger>
          <TabsTrigger value="data">Datos</TabsTrigger>
        </TabsList>
      </Tabs>
    </Stage>
  )
}

function AccordionDemo() {
  return (
    <Stage className="block">
      <Accordion type="single" collapsible defaultValue="a" className="mx-auto max-w-lg">
        <AccordionItem value="a">
          <AccordionTrigger>¿Dónde se guarda mi bóveda?</AccordionTrigger>
          <AccordionContent>En un archivo .svlt cifrado con AES-256-GCM. Nada sale de tu dispositivo.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>¿Qué pasa si olvido la clave maestra?</AccordionTrigger>
          <AccordionContent>Puedes entrar con tu clave de recuperación, si la configuraste.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="c">
          <AccordionTrigger>¿Puedo importar desde otro gestor?</AccordionTrigger>
          <AccordionContent>Sí, desde Configuración → Importar CSV.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Stage>
  )
}

function CollapsibleDemo() {
  const [open, setOpen] = useState(false)
  return (
    <Stage>
      <Collapsible open={open} onOpenChange={setOpen} className="flex w-full max-w-sm flex-col gap-2">
        <div className="flex items-center justify-between gap-4 px-1">
          <p className="text-sm font-medium">Opciones avanzadas de 2FA</p>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Mostrar opciones">
              <ChevronsUpDown />
            </Button>
          </CollapsibleTrigger>
        </div>
        <div className="rounded-lg border border-border px-3.5 py-2.5 font-mono text-[13px]">SHA1 · 6 dígitos</div>
        <CollapsibleContent className="flex flex-col gap-2">
          <div className="rounded-lg border border-border px-3.5 py-2.5 font-mono text-[13px]">Periodo · 30 s</div>
          <div className="rounded-lg border border-border px-3.5 py-2.5 font-mono text-[13px]">Emisor · GitHub</div>
        </CollapsibleContent>
      </Collapsible>
    </Stage>
  )
}

function BreadcrumbDemo() {
  return (
    <Stage>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#breadcrumb">Bóveda</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#breadcrumb">Contraseñas</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>GitHub</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </Stage>
  )
}

function PaginationDemo() {
  const [page, setPage] = useState(3)
  return (
    <Stage className="flex-col items-stretch">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#pagination" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#pagination">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#pagination" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#pagination">3</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#pagination" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <Pager page={page} pages={13} total={312} size={25} onPageChange={setPage} unit="notas" />
    </Stage>
  )
}

function NavMenuDemo() {
  return (
    <Stage className="min-h-72 items-start">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Productos</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[min(90vw,440px)] gap-1 sm:grid-cols-2">
                {[
                  [ShieldCheck, 'SecureVault', 'Gestor de credenciales local y cifrado.'],
                  [Sunrise, 'Rocky', 'Asistente personal con briefing diario.'],
                  [KeyRound, 'Recuperación', 'Claves en bloques para no perder acceso.'],
                  [FileText, 'Documentación', 'Guías y referencia de la API.'],
                ].map(([I, t, d]) => {
                  const Icon = I as typeof ShieldCheck
                  return (
                    <li key={t as string}>
                      <NavigationMenuLink href="#navigation-menu">
                        <span className="flex items-center gap-2 font-medium">
                          <Icon /> {t as string}
                        </span>
                        <span className="text-[12.5px] text-muted-foreground">{d as string}</span>
                      </NavigationMenuLink>
                    </li>
                  )
                })}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#navigation-menu" className={navigationMenuTriggerStyle()}>
              Precios
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#navigation-menu" data-active="true" className={navigationMenuTriggerStyle()}>
              Guía
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Stage>
  )
}

function AppNavDemo() {
  const [top, setTop] = useState('chat')
  const [tab, setTab] = useState('today')
  return (
    <Stage className="flex-col items-stretch">
      <TopNav
        value={top}
        onValueChange={setTop}
        className="flex-wrap justify-center"
        items={[
          { value: 'today', label: 'Hoy', icon: Sunrise },
          { value: 'chat', label: 'Chat', icon: MessageSquare },
          { value: 'inbox', label: 'Bandeja', icon: Inbox, badge: 3 },
        ]}
      />
      <div className="mx-auto w-full max-w-sm overflow-hidden rounded-xl border border-border">
        <div className="h-20" />
        <TabBar
          value={tab}
          onValueChange={setTab}
          items={[
            { value: 'today', label: 'Hoy', icon: Sunrise },
            { value: 'chat', label: 'Chat', icon: MessageSquare },
            { value: 'inbox', label: 'Bandeja', icon: Inbox, badge: 3 },
            { value: 'more', label: 'Más', icon: MoreHorizontal },
          ]}
        />
      </div>
    </Stage>
  )
}

function SidebarNote() {
  return (
    <Stage className="flex-col text-center">
      <p className="max-w-md text-sm text-muted-foreground">
        La navegación de esta guía <b className="font-medium text-foreground">es</b> el componente Sidebar: colapsable a iconos (<span className="font-mono">⌘/Ctrl + B</span>), hoja lateral en el teléfono, grupos con etiqueta verde,
        contadores en monoespaciada y tooltips cuando está colapsado.
      </p>
      <div className="flex gap-2 text-muted-foreground">
        <User className="size-4" />
        <Settings className="size-4" />
      </div>
    </Stage>
  )
}

export const navigationGroups: DemoGroup[] = [
  {
    id: 'navegacion',
    title: 'Navegación',
    items: [
      { id: 'sidebar', name: 'Sidebar', description: 'Navegación lateral completa (SidebarProvider, Sidebar, SidebarMenu…).', Demo: SidebarNote },
      { id: 'tabs', name: 'Tabs', description: 'Tres variantes: canal hundido (default), cápsula crema (pill) y subrayado verde (line).', Demo: TabsDemo, code: `<TabsList variant="pill">…</TabsList>` },
      { id: 'top-nav', name: 'Top Nav y Tab Bar', tag: 'rocky', description: 'Vistas de Rocky: barra superior en el PC y pestañas inferiores en el teléfono, con contador.', Demo: AppNavDemo },
      { id: 'navigation-menu', name: 'Navigation Menu', description: 'Menú de sitio con paneles.', Demo: NavMenuDemo },
      { id: 'breadcrumb', name: 'Breadcrumb', description: 'Ruta de la página.', Demo: BreadcrumbDemo },
      { id: 'pagination', name: 'Pagination y Pager', description: 'Piezas de shadcn y el Pager listo de Rocky («51–75 de 312»).', Demo: PaginationDemo },
      { id: 'accordion', name: 'Accordion', description: 'Preguntas y secciones plegables.', Demo: AccordionDemo },
      { id: 'collapsible', name: 'Collapsible', description: 'Mostrar u ocultar un bloque.', Demo: CollapsibleDemo },
    ],
  },
]
