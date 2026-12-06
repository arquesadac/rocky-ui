import type { HTMLAttributes, ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info, Loader2, TriangleAlert, type LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { toneStyle, type Tone } from '../lib/tone'

// ── Badge ─────────────────────────────────────────────────────────────────────
export const badgeVariants = cva('inline-flex items-center gap-1 whitespace-nowrap rounded-md px-[7px] py-px text-[10.5px] font-medium', {
  variants: {
    variant: {
      neutral: 'bg-hover text-foreground-2',
      accent: 'bg-accent/14 text-accent',
      warning: 'bg-warning/14 text-warning',
      danger: 'bg-destructive/14 text-destructive',
      outline: 'border border-border text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'neutral' },
})

export function Badge({
  className,
  variant,
  tone,
  style,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants> & { tone?: Tone }) {
  return <span className={cn(badgeVariants({ variant }), tone && 'rk-tone-chip', className)} style={tone ? toneStyle(tone, style) : style} {...props} />
}

// ── Recuadro de icono ─────────────────────────────────────────────────────────
const tileSize = { sm: 'size-7 rounded-lg [&_svg]:size-3.5', md: 'size-9 rounded-control [&_svg]:size-[18px]', lg: 'size-10 rounded-[11px] [&_svg]:size-5', xl: 'size-11 rounded-xl [&_svg]:size-5' }

/** Icono en recuadro suave: verde (acciones/estado), rojo (peligro) o un tono de categoría. */
export function IconTile({ icon: Icon, tone = 'accent', size = 'md', className }: { icon: LucideIcon; tone?: 'accent' | 'danger' | 'neutral' | Tone; size?: keyof typeof tileSize; className?: string }) {
  const named = tone === 'accent' || tone === 'danger' || tone === 'neutral'
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center',
        tileSize[size],
        tone === 'accent' && 'bg-accent/14 text-accent',
        tone === 'danger' && 'bg-destructive/14 text-destructive',
        tone === 'neutral' && 'bg-hover text-foreground-2',
        !named && 'rk-tone-tile',
        className,
      )}
      style={named ? undefined : toneStyle(tone)}
    >
      <Icon aria-hidden="true" />
    </span>
  )
}

/** Punto de color de una categoría (filtros, leyendas). */
export function ToneDot({ tone, className }: { tone: Tone; className?: string }) {
  return <span className={cn('rk-tone-dot inline-block size-2 shrink-0 rounded-[3px]', className)} style={toneStyle(tone)} aria-hidden="true" />
}

// ── Aviso ─────────────────────────────────────────────────────────────────────
const noticeIcon = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleAlert }
const noticeCls = {
  info: 'bg-hover text-foreground-2',
  success: 'bg-accent/14 text-accent',
  warning: 'bg-warning/14 text-warning',
  error: 'bg-destructive/14 text-destructive',
}

export function Notice({ tone = 'info', title, children, className }: { tone?: keyof typeof noticeCls; title?: ReactNode; children?: ReactNode; className?: string }) {
  const Icon = noticeIcon[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex animate-rk-rise items-start gap-2.5 rounded-xl p-3 text-[13px]', noticeCls[tone], className)}>
      <Icon className="mt-px size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="font-medium">{title}</p>}
        {children}
      </div>
    </div>
  )
}

// ── Separador ─────────────────────────────────────────────────────────────────
export function Divider({ children, className }: { children?: ReactNode; className?: string }) {
  if (!children) return <hr className={cn('border-0 border-t border-border', className)} />
  return (
    <div className={cn('flex select-none items-center gap-2.5 text-[11.5px] text-muted-foreground', className)} role="separator">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

// ── Progreso ──────────────────────────────────────────────────────────────────
/** Barra de pasos (asistentes). */
export function Steps({ total, current, className }: { total: number; current: number; className?: string }) {
  return (
    <div className={cn('flex gap-1.5', className)} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-label={`Paso ${current} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors', i < current ? 'bg-accent' : 'bg-border')} />
      ))}
    </div>
  )
}

/** Medidor segmentado (fuerza, nivel). value de 0 a segments. */
export function Meter({ value, segments = 5, tone, label, className }: { value: number; segments?: number; tone?: 'accent' | 'warning' | 'danger'; label?: string; className?: string }) {
  const t = tone ?? (value / segments >= 0.6 ? 'accent' : value / segments >= 0.4 ? 'warning' : 'danger')
  const fill = t === 'accent' ? 'bg-accent' : t === 'warning' ? 'bg-warning' : 'bg-destructive'
  return (
    <div className={cn('flex gap-1', className)} role="meter" aria-valuemin={0} aria-valuemax={segments} aria-valuenow={value} aria-label={label}>
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors', i < value ? fill : 'bg-border')} />
      ))}
    </div>
  )
}

/** Anillo de cuenta regresiva (códigos 2FA, temporizadores). fraction: 1 = lleno, 0 = vacío. */
export function CountdownRing({ fraction, warning = false, size = 22, className }: { fraction: number; warning?: boolean; size?: number; className?: string }) {
  const c = 2 * Math.PI * 9
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" className={cn('shrink-0', className)} aria-hidden="true">
      <circle cx="11" cy="11" r="9" fill="none" stroke="var(--rk-border)" strokeWidth="2.4" />
      <circle
        cx="11"
        cy="11"
        r="9"
        fill="none"
        stroke={warning ? 'var(--rk-warning)' : 'var(--rk-accent)'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.max(0, Math.min(1, fraction)))}
        transform="rotate(-90 11 11)"
        style={{ transition: 'stroke-dashoffset 1s linear' }}
      />
    </svg>
  )
}

export function Spinner({ className, label = 'Cargando' }: { className?: string; label?: string }) {
  return <Loader2 className={cn('size-4 animate-spin text-muted-foreground', className)} role="status" aria-label={label} />
}

// ── Orbe de estado ────────────────────────────────────────────────────────────
const ORB = {
  idle: 'shadow-[0_0_0_5px_color-mix(in_srgb,var(--rk-fg)_12%,transparent)]',
  busy: 'shadow-[0_0_0_6px_color-mix(in_srgb,var(--rk-fg)_16%,transparent)] animate-pulse',
  ok: 'shadow-[0_0_0_5px_color-mix(in_srgb,var(--rk-accent)_28%,transparent)]',
  warning: 'shadow-[0_0_0_5px_color-mix(in_srgb,var(--rk-warning)_28%,transparent)]',
  danger: 'shadow-[0_0_0_6px_color-mix(in_srgb,var(--rk-danger)_30%,transparent)] animate-[pulse_3s_ease-in-out_infinite]',
  focus: 'bg-accent shadow-[0_0_0_6px_color-mix(in_srgb,var(--rk-accent)_22%,transparent)]',
}

/** Punto sereno que resume el estado de la app: late cuando trabaja, cambia de halo según el ánimo. */
export function Orb({ state = 'idle', size = 12, label, className }: { state?: keyof typeof ORB; size?: number; label: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-block shrink-0 rounded-full bg-foreground transition-shadow duration-700 motion-reduce:animate-none', ORB[state], className)}
      style={{ width: size, height: size }}
    />
  )
}

/** Tecla. */
export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cn('rounded-md border border-border bg-input px-1.5 py-px font-mono text-[11px] text-foreground-2', className)} {...props} />
}

/** Estado vacío. */
export function Empty({ icon: Icon, title, description, action, className }: { icon?: LucideIcon; title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-card border border-dashed border-border-strong px-6 py-10 text-center', className)}>
      {Icon && <IconTile icon={Icon} tone="neutral" size="lg" className="mb-1" />}
      <p className="font-medium">{title}</p>
      {description && <p className="max-w-sm text-[13px] text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
