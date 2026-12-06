/** Clases compartidas: campo hundido de Rocky, foco neutro, estado inválido. */
export const fieldBase =
  'border border-border bg-field text-foreground shadow-none transition-[color,border-color,box-shadow] outline-none placeholder:text-muted-foreground selection:bg-highlight/30 disabled:cursor-not-allowed disabled:opacity-50'

export const focusRing = 'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35'

export const invalid = 'aria-invalid:border-destructive aria-invalid:ring-destructive/20'

/** Superficie flotante (menús, listas, popovers). */
export const floating =
  'bg-popover text-popover-foreground rounded-xl border border-border shadow-panel data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2'

/** Elemento de menú (dropdown, context, menubar, command, select). */
export const menuItem =
  "relative flex cursor-default items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground lg:py-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"
