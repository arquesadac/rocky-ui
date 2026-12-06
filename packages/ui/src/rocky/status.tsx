import { cn } from '../lib/cn'
import { toneStyle, type Tone } from '../lib/tone'

/** Barra de pasos (asistentes). */
export function Steps({ total, current, className }: { total: number; current: number; className?: string }) {
  return (
    <div className={cn('flex gap-1.5', className)} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-label={`Paso ${current} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors', i < current ? 'bg-highlight' : 'bg-border')} />
      ))}
    </div>
  )
}

/** Medidor segmentado (fuerza de contraseña, nivel). value de 0 a segments; el color sale solo. */
export function Meter({ value, segments = 5, tone, label, className }: { value: number; segments?: number; tone?: 'highlight' | 'warning' | 'destructive'; label?: string; className?: string }) {
  const t = tone ?? (value / segments >= 0.6 ? 'highlight' : value / segments >= 0.4 ? 'warning' : 'destructive')
  const fill = t === 'highlight' ? 'bg-highlight' : t === 'warning' ? 'bg-warning' : 'bg-destructive'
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
      <circle cx="11" cy="11" r="9" fill="none" stroke="var(--border)" strokeWidth="2.4" />
      <circle
        cx="11"
        cy="11"
        r="9"
        fill="none"
        stroke={warning ? 'var(--warning)' : 'var(--highlight)'}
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

const ORB = {
  idle: 'shadow-[0_0_0_5px_color-mix(in_srgb,var(--foreground)_12%,transparent)]',
  busy: 'shadow-[0_0_0_6px_color-mix(in_srgb,var(--foreground)_16%,transparent)] animate-pulse',
  ok: 'shadow-[0_0_0_5px_color-mix(in_srgb,var(--highlight)_28%,transparent)]',
  warning: 'shadow-[0_0_0_5px_color-mix(in_srgb,var(--warning)_28%,transparent)]',
  danger: 'shadow-[0_0_0_6px_color-mix(in_srgb,var(--destructive)_30%,transparent)] animate-[pulse_3s_ease-in-out_infinite]',
  focus: '!bg-highlight shadow-[0_0_0_6px_color-mix(in_srgb,var(--highlight)_22%,transparent)]',
  /** Dictando: el halo late rápido, como una onda de voz. */
  listening: 'animate-rk-listen',
  /** Después de la revisión nocturna: más tenue, sin halo. */
  night: 'opacity-45 shadow-[0_0_0_4px_color-mix(in_srgb,var(--foreground)_6%,transparent)]',
  /** Logro (última tarea del día, fin del enfoque): destello verde que se expande. */
  celebrate: '!bg-highlight animate-rk-celebrate',
}
export type OrbState = keyof typeof ORB

/** El orbe de Rocky: punto sereno que resume el estado. Late cuando trabaja; el halo cambia con el ánimo. */
export function Orb({ state = 'idle', size = 12, label, className }: { state?: OrbState; size?: number; label: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      data-slot="orb"
      className={cn('inline-block shrink-0 rounded-full bg-foreground transition-shadow duration-700 motion-reduce:animate-none', ORB[state], className)}
      style={{ width: size, height: size }}
    />
  )
}

/** Punto de color de una categoría (filtros, leyendas). */
export function ToneDot({ tone, className }: { tone: Tone; className?: string }) {
  return <span data-slot="tone-dot" className={cn('rk-tone-dot inline-block size-2 shrink-0 rounded-[3px]', className)} style={toneStyle(tone)} aria-hidden="true" />
}

/** Dato vivo: valor en monoespaciada verde (códigos, contadores). */
export function LiveValue({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn('font-mono text-[13px] font-medium tracking-[0.08em] whitespace-nowrap text-highlight tabular-nums', className)}>{children}</span>
}
