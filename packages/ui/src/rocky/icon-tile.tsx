import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { toneStyle, type Tone } from '../lib/tone'

const SIZE = {
  sm: '[&_svg]:size-3.5 size-7 rounded-lg',
  md: '[&_svg]:size-[18px] size-9 rounded-lg',
  lg: '[&_svg]:size-5 size-10 rounded-[11px]',
  xl: '[&_svg]:size-5 size-11 rounded-xl',
}
export type IconTileTone = 'highlight' | 'destructive' | 'warning' | 'neutral' | Tone

/** Icono en recuadro suave: verde (acción/estado), rojo (peligro), ámbar, neutro o un tono de categoría. */
export function IconTile({ icon: Icon, tone = 'highlight', size = 'md', className }: { icon: LucideIcon; tone?: IconTileTone; size?: keyof typeof SIZE; className?: string }) {
  const named = tone === 'highlight' || tone === 'destructive' || tone === 'warning' || tone === 'neutral'
  return (
    <span
      data-slot="icon-tile"
      className={cn(
        'grid shrink-0 place-items-center',
        SIZE[size],
        tone === 'highlight' && 'bg-highlight/14 text-highlight',
        tone === 'destructive' && 'bg-destructive/14 text-destructive',
        tone === 'warning' && 'bg-warning/14 text-warning',
        tone === 'neutral' && 'bg-accent text-foreground-2',
        !named && 'rk-tone-tile',
        className,
      )}
      style={named ? undefined : toneStyle(tone as Tone)}
    >
      <Icon aria-hidden="true" />
    </span>
  )
}
