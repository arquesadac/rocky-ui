import { useCallback, useState } from 'react'

/** Ref de callback que guarda el elemento en estado: los paneles flotantes se reubican al montarse el ancla. */
export function useAnchor<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null)
  const ref = useCallback((node: T | null) => setEl(node), [])
  return [el, ref] as const
}
