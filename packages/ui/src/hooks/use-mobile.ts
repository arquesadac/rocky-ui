import { useEffect, useState } from 'react'

const MOBILE_BREAKPOINT = 768

/** true por debajo de 768 px (teléfono). */
export function useIsMobile() {
  const [mobile, setMobile] = useState<boolean | undefined>(undefined)
  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => setMobile(mql.matches)
    mql.addEventListener('change', onChange)
    onChange()
    return () => mql.removeEventListener('change', onChange)
  }, [])
  return !!mobile
}
