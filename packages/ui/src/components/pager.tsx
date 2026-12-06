import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'

/** Páginas a mostrar: primera, última y vecinas de la actual; "…" en los huecos. */
function pageList(page: number, pages: number): (number | string)[] {
  const sorted = [...new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages))].sort((a, b) => a - b)
  const out: (number | string)[] = []
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(n - sorted[i - 1] === 2 ? n - 1 : `gap-${n}`)
    out.push(n)
  })
  return out
}

/** Paginación: «51–75 de 312» + primera / anterior / números / siguiente / última. */
export function Pager({ page, pages, total, size, busy, onPageChange, label = 'Páginas', unit }: { page: number; pages: number; total?: number; size?: number; busy?: boolean; onPageChange: (p: number) => void; label?: string; unit?: string }) {
  if (pages <= 1) return null
  const range = size && total != null ? `${(page - 1) * size + 1}–${Math.min(total, page * size)} de ${total.toLocaleString('es')}` : `Página ${page} de ${pages}`
  const step = (to: number, disabled: boolean, aria: string, icon: React.ReactNode) => (
    <Button variant="ghost" size="icon-sm" shape="pill" aria-label={aria} disabled={disabled || busy} onClick={() => onPageChange(to)}>
      {icon}
    </Button>
  )
  return (
    <nav className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between" aria-label={label}>
      <p className="font-mono text-[11px] text-muted-foreground">
        {range}
        {unit ? ` ${unit}` : ''}
      </p>
      <div className="flex items-center gap-0.5">
        {step(1, page === 1, 'Primera página', <ChevronsLeft />)}
        {step(page - 1, page === 1, 'Página anterior', <ChevronLeft />)}
        {pageList(page, pages).map((n) =>
          typeof n === 'string' ? (
            <span key={n} className="w-6 text-center text-xs text-muted-foreground" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              disabled={busy}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Página ${n}`}
              onClick={() => n !== page && onPageChange(n)}
              className={cn('h-8 min-w-8 rounded-full px-2 font-mono text-xs transition-colors disabled:opacity-60', n === page ? 'bg-accent/14 text-accent ring-1 ring-accent/50' : 'text-muted-foreground hover:bg-hover hover:text-foreground')}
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
