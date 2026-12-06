# Rocky UI

Framework de UI con el lenguaje visual de **Rocky** y **SecureVault** (tinta `#151515`, crema `#EEE3CC` y un solo resalte verde) y la **API completa de shadcn/ui**: mismos nombres y composición, construidos sobre Radix, más las piezas propias de tus apps.

React 19 · Tailwind CSS v4 · Radix UI · Lucide · pnpm.

```
packages/ui   → @rocky/ui (tema + componentes, TypeScript)
apps/docs     → guía viva con una demo por componente (Vite)
```

## Uso

```bash
pnpm add @rocky/ui lucide-react @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

```css
/* src/index.css */
@import 'tailwindcss';
@import '@fontsource-variable/inter';
@import '@fontsource-variable/jetbrains-mono';
@import '@rocky/ui/theme.css';
```

```tsx
// main.tsx
<ThemeProvider>            {/* escribe data-theme="dark" | "light" y resuelve "system" */}
  <TooltipProvider>
    <ConfirmProvider>
      <App />
      <Toaster />          {/* de @rocky/ui/sonner: requiere sonner */}
    </ConfirmProvider>
  </TooltipProvider>
</ThemeProvider>
```

### Teclado del teléfono

Las hojas que salen desde abajo (Dialog, AlertDialog, Sheet) se pegan al borde del teclado virtual y
desplazan el campo enfocado a la vista; los paneles flotantes (Select, Popover, menús) reservan su espacio
y se abren hacia arriba. Funciona solo con `visualViewport` (hook `useKeyboardInset`). En Android añade
además `interactive-widget=resizes-content` al viewport:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
```

## Tokens

Los nombres son los de shadcn (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `chart-1…5`, `sidebar-*`, `--radius`), así cualquier componente o bloque de shadcn toma el estilo sin cambios.

> En shadcn `accent` es el fondo de hover/selección, no un color de marca. El verde de Rocky se llama **`highlight`**.

Extras de Rocky: `highlight`, `warning`, `foreground-2`, `surface`, `field`, `border-strong`, `scrim`, `tone-{blue,amber,violet,teal,coral,olive,rose}`, `shadow-panel`, `shadow-focus`, `rounded-control|card|panel`.

Radios: `rounded-lg` 10 px (controles), `rounded-xl` 14 px (filas y tarjetas), `rounded-2xl` 18 px (paneles y diálogos).

## Reglas

1. **Dos colores y un resalte.** `highlight` solo marca estados vivos: vista activa, datos en vivo, paso completado, enlaces de acción.
2. **Un botón principal por pantalla.** Los demás: `secondary`, `outline`, `ghost`, `link`.
3. **Etiquetas de sección en verde** (mayúsculas, 10.5 px); etiquetas de campo en minúscula, 12.5 px.
4. **Superficies casi invisibles** (crema al 4 % / blanco al 55 %) con borde de 1 px. Sombra solo en lo que flota.
5. **Color de categoría local:** `tone` solo en icono, etiqueta y punto de filtro. La selección se marca con fondo.
6. **Foco neutro**, nunca verde.
7. **Se siente como app:** 44 px en el teléfono (40 px desde md), hojas desde abajo, áreas seguras, 16 px en campos.

## Componentes

**Catálogo de shadcn (completo):** Accordion · Alert · Alert Dialog · Aspect Ratio · Avatar · Badge · Breadcrumb · Button · Button Group · Calendar · Card · Carousel · Chart · Checkbox · Collapsible · Combobox · Command · Context Menu · Data Table · Date Picker · Dialog · Drawer · Dropdown Menu · Empty · Field · Form · Hover Card · Input · Input Group · Input OTP · Item · Kbd · Label · Menubar · Native Select · Navigation Menu · Pagination · Popover · Progress · Radio Group · Resizable · Scroll Area · Select · Separator · Sheet · Sidebar · Skeleton · Slider · Sonner (Toast) · Spinner · Switch · Table · Tabs · Textarea · Toggle · Toggle Group · Tooltip.

**Propios de Rocky/SecureVault:** `ThemeProvider`/`useTheme` · `useConfirm` · `Autocomplete` · `TimePicker` · `DateRangePicker` · `Pager` · `Segmented` · `ChipGroup` · `ListItem` · `SettingsRow` · `Group` · `Section` · `Eyebrow` · `PageHeader` · `CenteredScreen` · `TopNav` · `TabBar` · `IconTile` · `ToneDot` · `Orb` · `Steps` · `Meter` · `CountdownRing` · `LiveValue` · `Notice` · `Divider` · `CarouselDots` · `DataTable` listo (TanStack v9).

Variantes añadidas: `Button` (`highlight`, `xl`, `shape="pill"`, `loading`), `Tabs` (`default` / `pill` / `line`), `InputGroup` (`shape="pill"`), `DialogHeader`/`CardHeader` (`icon`), `Badge` (`tone`), `Toggle` (`highlight`).

## Dependencias

El núcleo (`@rocky/ui`) solo instala Radix UI (`radix-ui`), react-day-picker 10, tw-animate-css y las utilidades de clases.

Los componentes con librería propia van en subrutas, y esa librería es una dependencia opcional: se instala solo en la app que los use.

| Importar desde | Componentes | Instalar en la app |
| --- | --- | --- |
| `@rocky/ui/chart` | Chart | `recharts` |
| `@rocky/ui/command` | Command | `cmdk` |
| `@rocky/ui/combobox` | Combobox (con búsqueda) | `cmdk` |
| `@rocky/ui/drawer` | Drawer | `vaul` |
| `@rocky/ui/sonner` | Toaster, toast | `sonner` |
| `@rocky/ui/carousel` | Carousel | `embla-carousel-react` |
| `@rocky/ui/input-otp` | InputOTP | `input-otp` |
| `@rocky/ui/data-table` | DataTable | `@tanstack/react-table` |
| `@rocky/ui/form` | Form | `react-hook-form` |
| `@rocky/ui/resizable` | Resizable | `react-resizable-panels` |

`Autocomplete` (texto libre con sugerencias) sigue en el núcleo.
