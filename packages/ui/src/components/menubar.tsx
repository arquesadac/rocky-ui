import type { ComponentProps } from 'react'
import { Menubar as Primitive } from 'radix-ui'
import { Check, ChevronRight, Circle } from 'lucide-react'
import { cn } from '../lib/cn'
import { useCollisionPadding } from '../hooks/use-keyboard-inset'
import { floating, menuItem } from '../lib/styles'

export const MenubarMenu = (props: ComponentProps<typeof Primitive.Menu>) => <Primitive.Menu data-slot="menubar-menu" {...props} />

/** Barra de menús de escritorio (Archivo, Editar, Ver…). */
export function Menubar({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root data-slot="menubar" className={cn('flex h-10 items-center gap-1 rounded-lg border border-border bg-surface p-1', className)} {...props} />
}
export function MenubarTrigger({ className, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger data-slot="menubar-trigger" className={cn('flex items-center rounded-md px-2.5 py-1 text-sm font-medium text-foreground-2 outline-hidden select-none focus:bg-accent focus:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground', className)} {...props} />
}
export const MenubarGroup = (props: ComponentProps<typeof Primitive.Group>) => <Primitive.Group data-slot="menubar-group" {...props} />
export const MenubarPortal = (props: ComponentProps<typeof Primitive.Portal>) => <Primitive.Portal data-slot="menubar-portal" {...props} />
export const MenubarSub = (props: ComponentProps<typeof Primitive.Sub>) => <Primitive.Sub data-slot="menubar-sub" {...props} />
export const MenubarRadioGroup = (props: ComponentProps<typeof Primitive.RadioGroup>) => <Primitive.RadioGroup data-slot="menubar-radio-group" {...props} />

export function MenubarSubTrigger({ className, inset, children, ...props }: ComponentProps<typeof Primitive.SubTrigger> & { inset?: boolean }) {
  return (
    <Primitive.SubTrigger data-slot="menubar-sub-trigger" data-inset={inset} className={cn(menuItem, 'data-[inset]:pl-8 data-[state=open]:bg-accent', className)} {...props}>
      {children}
      <ChevronRight className="ml-auto size-4" />
    </Primitive.SubTrigger>
  )
}

export function MenubarSubContent({ className, ...props }: ComponentProps<typeof Primitive.SubContent>) {
  return <Primitive.SubContent data-slot="menubar-sub-content" className={cn('z-50 min-w-[9rem] origin-(--radix-menubar-content-transform-origin) overflow-hidden p-1', floating, className)} {...props} />
}

export function MenubarContent({ className, align = 'start', alignOffset = -4, sideOffset = 8, collisionPadding, ...props }: ComponentProps<typeof Primitive.Content>) {
  const padding = useCollisionPadding(collisionPadding as Parameters<typeof useCollisionPadding>[0])
  return (
    <Primitive.Portal>
      <Primitive.Content
        data-slot="menubar-content"
        collisionPadding={padding}
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        className={cn('z-50 max-h-(--radix-menubar-content-available-height) min-w-[11rem] origin-(--radix-menubar-content-transform-origin) overflow-x-hidden overflow-y-auto p-1', floating, className)}
        {...props}
      />
    </Primitive.Portal>
  )
}

export function MenubarItem({ className, inset, variant = 'default', ...props }: ComponentProps<typeof Primitive.Item> & { inset?: boolean; variant?: 'default' | 'destructive' }) {
  return (
    <Primitive.Item
      data-slot="menubar-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(menuItem, 'data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/12 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive', className)}
      {...props}
    />
  )
}

export function MenubarCheckboxItem({ className, children, checked, ...props }: ComponentProps<typeof Primitive.CheckboxItem>) {
  return (
    <Primitive.CheckboxItem data-slot="menubar-checkbox-item" className={cn(menuItem, 'pl-8', className)} checked={checked} {...props}>
      <span className="pointer-events-none absolute left-2.5 flex size-3.5 items-center justify-center">
        <Primitive.ItemIndicator>
          <Check className="size-4 !text-highlight" />
        </Primitive.ItemIndicator>
      </span>
      {children}
    </Primitive.CheckboxItem>
  )
}

export function MenubarRadioItem({ className, children, ...props }: ComponentProps<typeof Primitive.RadioItem>) {
  return (
    <Primitive.RadioItem data-slot="menubar-radio-item" className={cn(menuItem, 'pl-8', className)} {...props}>
      <span className="pointer-events-none absolute left-2.5 flex size-3.5 items-center justify-center">
        <Primitive.ItemIndicator>
          <Circle className="size-2 fill-highlight !text-highlight" />
        </Primitive.ItemIndicator>
      </span>
      {children}
    </Primitive.RadioItem>
  )
}

/** Etiqueta de grupo: verde, mayúsculas (como las secciones de Rocky). */
export function MenubarLabel({ className, inset, ...props }: ComponentProps<typeof Primitive.Label> & { inset?: boolean }) {
  return <Primitive.Label data-slot="menubar-label" data-inset={inset} className={cn('px-2.5 pt-2 pb-1 text-[10.5px] font-medium uppercase tracking-[0.09em] text-highlight data-[inset]:pl-8', className)} {...props} />
}

export function MenubarSeparator({ className, ...props }: ComponentProps<typeof Primitive.Separator>) {
  return <Primitive.Separator data-slot="menubar-separator" className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
}

export function MenubarShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="menubar-shortcut" className={cn('ml-auto font-mono text-[11px] tracking-wide text-muted-foreground', className)} {...props} />
}
