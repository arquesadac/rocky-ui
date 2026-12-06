import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { startKeyboardTracking } from '../hooks/use-keyboard-inset'

export type Theme = 'dark' | 'light' | 'system'
type Ctx = { theme: Theme; resolvedTheme: 'dark' | 'light'; setTheme: (t: Theme) => void }

const ThemeContext = createContext<Ctx | null>(null)

function read(key: string): Theme | null {
  try {
    const v = localStorage.getItem(key)
    return v === 'dark' || v === 'light' || v === 'system' ? v : null
  } catch {
    return null
  }
}

/**
 * Escribe data-theme="dark" | "light" en <html>, resuelve "system" con prefers-color-scheme
 * y recuerda la elección. Tinta (oscuro) por defecto.
 */
export function ThemeProvider({ children, defaultTheme = 'dark', storageKey = 'rk-theme' }: { children: ReactNode; defaultTheme?: Theme; storageKey?: string }) {
  const [theme, setThemeState] = useState<Theme>(() => (typeof window === 'undefined' ? defaultTheme : (read(storageKey) ?? defaultTheme)))
  const [systemLight, setSystemLight] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches)

  // El teclado se sigue desde el arranque: si ya está abierto cuando aparece un diálogo, se sabe.
  useEffect(() => startKeyboardTracking(), [])

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: light)')
    const on = () => setSystemLight(mql.matches)
    mql.addEventListener('change', on)
    return () => mql.removeEventListener('change', on)
  }, [])

  const resolvedTheme: 'dark' | 'light' = theme === 'system' ? (systemLight ? 'light' : 'dark') : theme

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.classList.toggle('light', resolvedTheme === 'light')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'light' ? '#f4eddd' : '#151515')
  }, [resolvedTheme])

  const setTheme = useCallback(
    (t: Theme) => {
      setThemeState(t)
      try {
        localStorage.setItem(storageKey, t)
      } catch {
        /* sin almacenamiento */
      }
    },
    [storageKey],
  )

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): Ctx {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme necesita <ThemeProvider>')
  return ctx
}
