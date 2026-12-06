import type { CSSProperties } from 'react'

/** Tonos de categoría. Solo se usan en el icono, la etiqueta y el punto de filtro de una categoría. */
export const TONES = ['blue', 'amber', 'violet', 'teal', 'coral', 'olive', 'rose'] as const
export type Tone = (typeof TONES)[number]

/** Estilo en línea que define --tc para las clases rk-tone-*. */
export function toneStyle(tone: Tone, style?: CSSProperties): CSSProperties {
  return { ...style, ['--tc' as string]: `var(--rk-tone-${tone})` }
}
