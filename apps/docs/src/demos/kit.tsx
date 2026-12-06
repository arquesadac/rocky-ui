import { useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button, cn } from '@rocky/ui'

export type DemoDef = { id: string; name: string; description?: ReactNode; Demo: () => ReactNode; code?: string; wide?: boolean; tag?: 'rocky' | 'shadcn' }
export type DemoGroup = { id: string; title: string; items: DemoDef[] }

/** Lienzo de una demo. */
export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex min-h-32 min-w-0 items-center',className?.includes('flex-col') ? 'flex-nowrap' : 'flex-wrap','justify-center gap-3 rounded-xl border border-border bg-surface p-4 sm:p-6 [&>*]:max-w-full', className)}>{children}</div>
}

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-xl border border-border bg-field p-4 pr-12 font-mono text-[12.5px] leading-relaxed text-foreground-2 select-text">
        <code>{code.trim()}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-2 right-2"
        aria-label="Copiar código"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code.trim())
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          } catch {
            /* portapapeles bloqueado */
          }
        }}
      >
        {copied ? <Check className="text-highlight" /> : <Copy />}
      </Button>
    </div>
  )
}
