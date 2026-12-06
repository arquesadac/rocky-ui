import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

export const inputVariants = cva(
  'flex w-full min-w-0 rounded-control border border-border bg-input text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive',
  {
    variants: {
      size: {
        sm: 'h-9 px-3',
        md: 'h-11 px-3.5',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & VariantProps<typeof inputVariants>

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, size, ...props }, ref) {
  return <input ref={ref} className={cn(inputVariants({ size }), className)} {...props} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-24 w-full resize-y rounded-control border border-border bg-input px-3.5 py-2.5 text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-focus focus-visible:outline-none disabled:opacity-50 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
})

/** Etiqueta de campo: minúscula, 12.5 px. (Las de sección usan <Eyebrow>.) */
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('block select-none text-[12.5px] font-medium text-foreground-2', className)} {...props} />
}

/**
 * Campo con etiqueta, ayuda y error. El hijo recibe el id por render-prop para enlazar la etiqueta.
 * <Field label="Correo" hint="Opcional">{(id, aria) => <Input id={id} {...aria} />}</Field>
 */
export function Field({
  label,
  optional,
  hint,
  error,
  className,
  children,
}: {
  label: ReactNode
  optional?: boolean
  hint?: ReactNode
  error?: ReactNode
  className?: string
  children: (id: string, aria: { 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode
}) {
  const id = useId()
  const descId = hint || error ? `${id}-desc` : undefined
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
      </Label>
      {children(id, { 'aria-describedby': descId, 'aria-invalid': error ? true : undefined })}
      {(error || hint) && (
        <p id={descId} className={cn('text-xs', error ? 'text-destructive' : 'text-muted-foreground')}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

/**
 * Cápsula para escribir y enviar en una línea (buscar, agregar, renombrar). El foco ilumina toda la cápsula
 * y los botones van al final, redondos.
 */
export function InputGroup({
  onSubmit,
  icon: Icon,
  size = 'md',
  className,
  children,
}: {
  onSubmit?: React.FormEventHandler<HTMLFormElement>
  icon?: LucideIcon
  size?: 'sm' | 'md'
  className?: string
  children: ReactNode
}) {
  const cls = cn(
    'group/field flex w-full min-w-0 items-center gap-1 rounded-full border border-border bg-input transition-[border-color,box-shadow] focus-within:border-ring focus-within:shadow-focus',
    size === 'sm' ? 'h-10 pl-3.5 pr-1' : 'h-12 pl-4 pr-1.5',
    className,
  )
  const inner = (
    <>
      {Icon && <Icon className="mr-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
      {children}
    </>
  )
  return onSubmit ? (
    <form onSubmit={onSubmit} data-size={size} className={cls}>
      {inner}
    </form>
  ) : (
    <div data-size={size} className={cls}>
      {inner}
    </div>
  )
}

export const InputGroupInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function InputGroupInput({ className, ...props }, ref) {
  return <input ref={ref} className={cn('h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:opacity-50', className)} {...props} />
})

export function InputGroupButton({
  variant = 'primary',
  busy = false,
  className,
  children,
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost'; busy?: boolean }) {
  return (
    <button
      type={type}
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 group-data-[size=sm]/field:size-8 [&_svg]:size-[18px]',
        variant === 'primary' ? 'bg-primary text-primary-foreground hover:bg-primary-hover' : 'text-muted-foreground hover:bg-hover hover:text-foreground',
        className,
      )}
      {...props}
    >
      {busy ? <Loader2 className="animate-spin" /> : children}
    </button>
  )
}
