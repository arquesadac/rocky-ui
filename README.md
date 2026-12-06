# Rocky UI

Framework de UI con el lenguaje visual de **Rocky** y **SecureVault**: tinta `#151515`, crema `#EEE3CC` y un solo resalte verde. React 19 · Tailwind CSS v4 · Lucide · pnpm.

```
packages/ui   → @rocky/ui (tokens + componentes, TypeScript)
apps/docs     → guía viva con todos los componentes (Vite)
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

```html
<html data-theme="dark">  <!-- "light" (papel) o "system" -->
```

```tsx
import { Button, Dialog, Field, Input, ConfirmProvider, ToastProvider } from '@rocky/ui'
```

## Reglas

1. **Dos colores y un resalte.** El verde solo marca estados vivos (vista activa, datos en vivo, paso completado, enlaces de acción).
2. **Un botón `primary` por pantalla.** Los demás: `secondary`, `outline`, `ghost`, `link`.
3. **Etiquetas de sección** con `<Eyebrow>` (verde, mayúsculas, 10.5 px); etiquetas de campo en minúscula, 12.5 px.
4. **Superficies casi invisibles** (`bg-surface` + borde de 1 px). Sombra solo en diálogos y menús.
5. **Radios fijos:** `rounded-control` 10 px, `rounded-card` 14 px, `rounded-panel` 18 px; cápsulas para campos de enviar y navegación.
6. **Color de categoría local:** `tone="blue"` solo en icono, etiqueta y punto de filtro. La selección se marca con fondo.
7. **Foco neutro**, nunca verde.
8. **Se siente como app:** controles de 44 px en el teléfono, hojas desde abajo, áreas seguras, 16 px en campos.

## Tokens (Tailwind)

`background` `foreground` `foreground-2` `muted-foreground` `surface` `hover` `input` `border` `border-strong` `popover` `ring` `primary` `primary-foreground` `accent` `accent-foreground` `destructive` `warning` `tone-{blue,amber,violet,teal,coral,olive,rose}` · `shadow-panel` `shadow-focus` · `rounded-control|card|panel`. Nombres compatibles con shadcn/ui.

## Componentes

| Grupo | Componentes |
| --- | --- |
| Acción | `Button` (`variant`, `size`, `shape`, `loading`), `buttonVariants` |
| Campos | `Input`, `Textarea`, `Label`, `Field`, `InputGroup` + `InputGroupInput` + `InputGroupButton`, `Select`, `Combobox` |
| Selección | `Switch`, `Segmented` (`inset` / `pill`), `ChipGroup`, `Checkbox`, `Slider` |
| Superficies | `Card`, `CardHeader`, `Section`, `Group`, `Eyebrow`, `PageHeader`, `CenteredScreen`, `Empty` |
| Listas y navegación | `ListItem`, `SettingsRow`, `NavItem`, `TopNav`, `TabBar`, `Pager` |
| Capas | `Dialog`, `DialogFooter`, `DialogActions`, `ConfirmProvider`/`useConfirm`, `Popover`, `Menu`, `ToastProvider`/`useToast` |
| Estado | `Badge`, `IconTile`, `ToneDot`, `Notice`, `Divider`, `Steps`, `Meter`, `CountdownRing`, `Spinner`, `Orb`, `Kbd` |
| Utilidades | `cn`, `toneStyle`, `TONES`, `useAnchor` |

## Desarrollo

```bash
pnpm install
pnpm dev        # compila @rocky/ui y abre la guía
pnpm build
```
