import type { ComponentProps } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button, buttonVariants } from './button'

export function Pagination({ className, ...props }: ComponentProps<'nav'>) {
  return <nav role="navigation" aria-label="Paginación" data-slot="pagination" className={cn('mx-auto flex w-full justify-center', className)} {...props} />
}
export function PaginationContent({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="pagination-content" className={cn('flex flex-row items-center gap-0.5', className)} {...props} />
}
export const PaginationItem = (props: ComponentProps<'li'>) => <li data-slot="pagination-item" {...props} />

/** Número de página: el actual en verde con anillo, los demás discretos y redondos. */
export function PaginationLink({ className, isActive, ...props }: ComponentProps<'a'> & { isActive?: boolean }) {
  return (
    <a
      aria-current={isActive ? 'page' : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        'inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 font-mono text-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        isActive ? 'bg-highlight/14 text-highlight ring-1 ring-highlight/50' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
        className,
      )}
      {...props}
    />
  )
}
export function PaginationPrevious({ className, ...props }: ComponentProps<'a'>) {
  return (
    <a aria-label="Página anterior" className={cn(buttonVariants({ variant: 'ghost', size: 'sm', shape: 'pill' }), 'gap-1 px-2.5', className)} {...props}>
      <ChevronLeft />
      <span className="hidden sm:block">Anterior</span>
    </a>
  )
}
export function PaginationNext({ className, ...props }: ComponentProps<'a'>) {
  return (
    <a aria-label="Página siguiente" className={cn(buttonVariants({ variant: 'ghost', size: 'sm', shape: 'pill' }), 'gap-1 px-2.5', className)} {...props}>
      <span className="hidden sm:block">Siguiente</span>
      <ChevronRight />
    </a>
  )
}
export function PaginationEllipsis({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span aria-hidden data-slot="pagination-ellipsis" className={cn('flex size-8 items-center justify-center text-muted-foreground', className)} {...props}>
      <MoreHorizontal className="size-4" />
      <span className="sr-only">Más páginas</span>
    </span>
  )
}

/** Páginas visibles: primera, última y vecinas de la actual; "…" en los huecos. */
export function pageList(page: number, pages: number): (number | 'gap-start' | 'gap-end')[] {
  const sorted = [...new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages))].sort((a, b) => a - b)
  const out: (number | 'gap-start' | 'gap-end')[] = []
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(n - sorted[i - 1] === 2 ? n - 1 : i === 1 ? 'gap-start' : 'gap-end')
    out.push(n)
  })
  return out
}

/** Paginación lista para usar (estilo Rocky): «51–75 de 312» + primera/anterior/números/siguiente/última. */
export function Pager({ page, pages, total, size, busy, onPageChange, label = 'Páginas', unit, className }: { page: number; pages: number; total?: number; size?: number; busy?: boolean; onPageChange: (p: number) => void; label?: string; unit?: string; className?: string }) {
  if (pages <= 1) return null
  const range = size && total != null ? `${(page - 1) * size + 1}–${Math.min(total, page * size)} de ${total.toLocaleString('es')}` : `Página ${page} de ${pages}`
  const step = (to: number, disabled: boolean, aria: string, icon: React.ReactNode) => (
    <Button variant="ghost" size="icon-sm" shape="pill" aria-label={aria} disabled={disabled || busy} onClick={() => onPageChange(to)}>
      {icon}
    </Button>
  )
  return (
    <nav className={cn('flex flex-col items-center gap-2 sm:flex-row sm:justify-between', className)} aria-label={label}>
      <p className="font-mono text-[11px] text-muted-foreground">
        {range}
        {unit ? ` ${unit}` : ''}
      </p>
      <div className="flex items-center gap-0.5">
        {step(1, page === 1, 'Primera página', <ChevronsLeft />)}
        {step(page - 1, page === 1, 'Página anterior', <ChevronLeft />)}
        {pageList(page, pages).map((n) =>
          typeof n === 'string' ? (
            <PaginationEllipsis key={n} className="w-6" />
          ) : (
            <button
              key={n}
              type="button"
              disabled={busy}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Página ${n}`}
              onClick={() => n !== page && onPageChange(n)}
              className={cn('h-8 min-w-8 rounded-full px-2 font-mono text-xs transition-colors disabled:opacity-60', n === page ? 'bg-highlight/14 text-highlight ring-1 ring-highlight/50' : 'text-muted-foreground hover:bg-accent hover:text-foreground')}
            >
              {n}
            </button>
          ),
        )}
        {step(page + 1, page === pages, 'Página siguiente', <ChevronRight />)}
        {step(pages, page === pages, 'Última página', <ChevronsRight />)}
      </div>
    </nav>
  )
}
