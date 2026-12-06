import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge debe conocer los radios y sombras propios para no dejar dos a la vez.
const twMerge = extendTailwindMerge({
  extend: {
    theme: { radius: ['control', 'card', 'panel'], shadow: ['panel', 'focus'] },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
