import type { ComponentProps } from 'react'
import { DropdownMenu as Primitive } from 'radix-ui'
import { Check, ChevronRight, Circle } from 'lucide-react'
import { cn } from '../lib/cn'
import { useCollisionPadding } from '../hooks/use-keyboard-inset'
import { floating, menuItem } from '../lib/styles'

export const DropdownMenu = (props: ComponentProps<typeof Primitive.Root>) => <Primitive.Root data-slot="dropdown-menu" {...props} />
export const DropdownMenuTrigger = (props: ComponentProps<typeof Primitive.Trigger>) => <Primitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
export const DropdownMenuGroup = (props: ComponentProps<typeof Primitive.Group>) => <Primitive.Group data-slot="dropdown-menu-group" {...props} />
export const DropdownMenuPortal = (props: ComponentProps<typeof Primitive.Portal>) => <Primitive.Portal data-slot="dropdown-menu-portal" {...props} />
export const DropdownMenuSub = (props: ComponentProps<typeof Primitive.Sub>) => <Primitive.Sub data-slot="dropdown-menu-sub" {...props} />
export const DropdownMenuRadioGroup = (props: ComponentProps<typeof Primitive.RadioGroup>) => <Primitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />

export function DropdownMenuSubTrigger({ className, inset, children, ...props }: ComponentProps<typeof Primitive.SubTrigger> & { inset?: boolean }) {
  return (
    <Primitive.SubTrigger data-slot="dropdown-menu-sub-trigger" data-inset={inset} className={cn(menuItem, 'data-[inset]:pl-8 data-[state=open]:bg-accent', className)} {...props}>
      {children}
      <ChevronRight className="ml-auto size-4" />
    </Primitive.SubTrigger>
  )
}

export function DropdownMenuSubContent({ className, ...props }: ComponentProps<typeof Primitive.SubContent>) {
  return <Primitive.SubContent data-slot="dropdown-menu-sub-content" className={cn('z-50 min-w-[9rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden p-1', floating, className)} {...props} />
}

export function DropdownMenuContent({ className, sideOffset = 6, collisionPadding, ...props }: ComponentProps<typeof Primitive.Content>) {
  const padding = useCollisionPadding(collisionPadding as Parameters<typeof useCollisionPadding>[0])
  return (
    <Primitive.Portal>
      <Primitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={padding}
        className={cn('z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[11rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto p-1', floating, className)}
        {...props}
      />
    </Primitive.Portal>
  )
}

export function DropdownMenuItem({ className, inset, variant = 'default', ...props }: ComponentProps<typeof Primitive.Item> & { inset?: boolean; variant?: 'default' | 'destructive' }) {
  return (
    <Primitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(menuItem, 'data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/12 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive', className)}
      {...props}
    />
  )
}

export function DropdownMenuCheckboxItem({ className, children, checked, ...props }: ComponentProps<typeof Primitive.CheckboxItem>) {
  return (
    <Primitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn(menuItem, 'pl-8', className)} checked={checked} {...props}>
      <span className="pointer-events-none absolute left-2.5 flex size-3.5 items-center justify-center">
        <Primitive.ItemIndicator>
          <Check className="size-4 !text-highlight" />
        </Primitive.ItemIndicator>
      </span>
      {children}
    </Primitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({ className, children, ...props }: ComponentProps<typeof Primitive.RadioItem>) {
  return (
    <Primitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(menuItem, 'pl-8', className)} {...props}>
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
export function DropdownMenuLabel({ className, inset, ...props }: ComponentProps<typeof Primitive.Label> & { inset?: boolean }) {
  return <Primitive.Label data-slot="dropdown-menu-label" data-inset={inset} className={cn('px-2.5 pt-2 pb-1 text-[10.5px] font-medium uppercase tracking-[0.09em] text-highlight data-[inset]:pl-8', className)} {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof Primitive.Separator>) {
  return <Primitive.Separator data-slot="dropdown-menu-separator" className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
}

export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="dropdown-menu-shortcut" className={cn('ml-auto font-mono text-[11px] tracking-wide text-muted-foreground', className)} {...props} />
}
