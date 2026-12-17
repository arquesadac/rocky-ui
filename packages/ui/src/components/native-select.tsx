import type { ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../lib/cn'
import { fieldBase, focusRing, invalid } from '../lib/styles'

/**
 * <select> del sistema con el aspecto del campo (útil en el teléfono y en formularios largos).
 * Dentro de un <Field> ocupa todo el ancho, como Input; suelto se ajusta a su contenido. `containerClassName`
 * va al contenedor (anchos, márgenes) y `className` al <select>.
 */
export function NativeSelect({ className, containerClassName, size = 'default', ...props }: Omit<ComponentProps<'select'>, 'size'> & { size?: 'sm' | 'default'; containerClassName?: string }) {
  return (
    <div className={cn('group/native-select relative w-fit in-data-[slot=field]:w-full has-[select:disabled]:opacity-50', containerClassName)} data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn('w-full min-w-0 appearance-none rounded-lg pr-9 pl-3.5', size === 'sm' ? 'h-9 md:h-8' : 'h-11 md:h-10', fieldBase, focusRing, invalid, className)}
        {...props}
      />
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    </div>
  )
}

export const NativeSelectOption = (props: ComponentProps<'option'>) => <option data-slot="native-select-option" {...props} />
export const NativeSelectOptGroup = (props: ComponentProps<'optgroup'>) => <optgroup data-slot="native-select-optgroup" {...props} />
