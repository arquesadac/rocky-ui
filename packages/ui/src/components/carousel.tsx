import { createContext, useCallback, useContext, useEffect, useState, type ComponentProps, type KeyboardEvent } from 'react'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'

type CarouselApi = UseEmblaCarouselType[1]
type Options = Parameters<typeof useEmblaCarousel>[0]
type Plugins = Parameters<typeof useEmblaCarousel>[1]
type Props = { opts?: Options; plugins?: Plugins; orientation?: 'horizontal' | 'vertical'; setApi?: (api: CarouselApi) => void }
type Ctx = { carouselRef: ReturnType<typeof useEmblaCarousel>[0]; api: CarouselApi; scrollPrev: () => void; scrollNext: () => void; canScrollPrev: boolean; canScrollNext: boolean } & Props

const CarouselContext = createContext<Ctx | null>(null)
export type { CarouselApi }

export function useCarousel() {
  const ctx = useContext(CarouselContext)
  if (!ctx) throw new Error('useCarousel debe usarse dentro de <Carousel>')
  return ctx
}

export function Carousel({ orientation = 'horizontal', opts, setApi, plugins, className, children, ...props }: ComponentProps<'div'> & Props) {
  const [carouselRef, api] = useEmblaCarousel({ ...opts, axis: orientation === 'horizontal' ? 'x' : 'y' }, plugins)
  const [canScrollPrev, setPrev] = useState(false)
  const [canScrollNext, setNext] = useState(false)
  const onSelect = useCallback((a: CarouselApi) => {
    if (!a) return
    setPrev(a.canScrollPrev())
    setNext(a.canScrollNext())
  }, [])
  const scrollPrev = useCallback(() => api?.scrollPrev(), [api])
  const scrollNext = useCallback(() => api?.scrollNext(), [api])
  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        scrollPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext],
  )
  useEffect(() => {
    if (api && setApi) setApi(api)
  }, [api, setApi])
  useEffect(() => {
    if (!api) return
    onSelect(api)
    api.on('reInit', onSelect)
    api.on('select', onSelect)
    return () => {
      api.off('select', onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider value={{ carouselRef, api, opts, orientation: orientation || (opts?.axis === 'y' ? 'vertical' : 'horizontal'), scrollPrev, scrollNext, canScrollPrev, canScrollNext }}>
      <div onKeyDownCapture={onKeyDown} className={cn('relative', className)} role="region" aria-roledescription="carousel" data-slot="carousel" {...props}>
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

export function CarouselContent({ className, ...props }: ComponentProps<'div'>) {
  const { carouselRef, orientation } = useCarousel()
  return (
    <div ref={carouselRef} className="overflow-hidden" data-slot="carousel-content">
      <div className={cn('flex', orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col', className)} {...props} />
    </div>
  )
}

export function CarouselItem({ className, ...props }: ComponentProps<'div'>) {
  const { orientation } = useCarousel()
  return <div role="group" aria-roledescription="slide" data-slot="carousel-item" className={cn('min-w-0 shrink-0 grow-0 basis-full', orientation === 'horizontal' ? 'pl-4' : 'pt-4', className)} {...props} />
}

export function CarouselPrevious({ className, variant = 'secondary', size = 'icon-sm', ...props }: ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()
  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      shape="pill"
      className={cn('absolute', orientation === 'horizontal' ? 'top-1/2 -left-12 -translate-y-1/2' : '-top-12 left-1/2 -translate-x-1/2 rotate-90', className)}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ArrowLeft />
      <span className="sr-only">Anterior</span>
    </Button>
  )
}

export function CarouselNext({ className, variant = 'secondary', size = 'icon-sm', ...props }: ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()
  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      shape="pill"
      className={cn('absolute', orientation === 'horizontal' ? 'top-1/2 -right-12 -translate-y-1/2' : '-bottom-12 left-1/2 -translate-x-1/2 rotate-90', className)}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ArrowRight />
      <span className="sr-only">Siguiente</span>
    </Button>
  )
}

/** Puntos de posición (el actual en verde). */
export function CarouselDots({ className }: { className?: string }) {
  const { api } = useCarousel()
  const [count, setCount] = useState(0)
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    if (!api) return
    const update = () => {
      setCount(api.scrollSnapList().length)
      setCurrent(api.selectedScrollSnap())
    }
    update()
    api.on('select', update)
    api.on('reInit', update)
    return () => {
      api.off('select', update)
    }
  }, [api])
  return (
    <div className={cn('flex justify-center gap-1.5 pt-3', className)}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" aria-label={`Ir a ${i + 1}`} aria-current={i === current} onClick={() => api?.scrollTo(i)} className={cn('h-1.5 rounded-full transition-all', i === current ? 'w-5 bg-highlight' : 'w-1.5 bg-border-strong hover:bg-ring')} />
      ))}
    </div>
  )
}
