import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge debe conocer los radios propios para no conservar dos a la vez.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ['control', 'card', 'panel'] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
