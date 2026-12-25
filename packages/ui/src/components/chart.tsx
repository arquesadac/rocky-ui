/* eslint-disable @typescript-eslint/no-explicit-any */
import { createContext, useContext, useId, useMemo, type ComponentProps, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import * as Recharts from 'recharts'
import { cn } from '../lib/cn'

/**
 * Gráficas con Recharts y la paleta de Rocky (--chart-1…5). Misma API que shadcn:
 * <ChartContainer config={…}><BarChart>…<ChartTooltip content={<ChartTooltipContent />} /></BarChart></ChartContainer>
 */
const THEMES = { light: '[data-theme=light]', dark: '' } as const

export type ChartConfig = {
  [k: string]: { label?: ReactNode; icon?: ComponentType } & ({ color?: string; theme?: never } | { color?: never; theme: Record<keyof typeof THEMES, string> })
}

const ChartContext = createContext<{ config: ChartConfig } | null>(null)
export function useChart() {
  const ctx = useContext(ChartContext)
  if (!ctx) throw new Error('useChart debe usarse dentro de <ChartContainer>')
  return ctx
}

export function ChartContainer({ id, className, children, config, ...props }: ComponentProps<'div'> & { config: ChartConfig; children: ComponentProps<typeof Recharts.ResponsiveContainer>['children'] }) {
  const uid = useId()
  const chartId = `chart-${id || uid.replace(/:/g, '')}`
  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          'flex aspect-video justify-center text-xs',
          '[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-axis-tick_text]:font-mono [&_.recharts-cartesian-grid_line]:stroke-border [&_.recharts-cartesian-axis-line]:stroke-border [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border-strong',
          '[&_.recharts-polar-grid_[stroke="#ccc"]]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-accent/60 [&_.recharts-reference-line_[stroke="#ccc"]]:stroke-border',
          "[&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <Recharts.ResponsiveContainer>{children}</Recharts.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

export function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const entries = Object.entries(config).filter(([, c]) => c.theme || c.color)
  if (!entries.length) return null
  const css = Object.entries(THEMES)
    .map(([theme, prefix]) => {
      const vars = entries
        .map(([key, c]) => {
          const color = c.theme?.[theme as keyof typeof c.theme] || c.color
          return color ? `  --color-${key}: ${color};` : null
        })
        .filter(Boolean)
        .join('\n')
      return `${prefix} [data-chart=${id}] {\n${vars}\n}`
    })
    .join('\n')
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}

export const ChartTooltip = Recharts.Tooltip

function itemConfig(config: ChartConfig, payload: any, key: string) {
  if (typeof payload !== 'object' || payload === null) return undefined
  const inner = 'payload' in payload && typeof payload.payload === 'object' && payload.payload !== null ? payload.payload : undefined
  let labelKey = key
  if (key in payload && typeof payload[key] === 'string') labelKey = payload[key]
  else if (inner && key in inner && typeof inner[key] === 'string') labelKey = inner[key]
  return labelKey in config ? config[labelKey] : config[key]
}

export function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: {
  active?: boolean
  payload?: any[]
  label?: any
  className?: string
  indicator?: 'line' | 'dot' | 'dashed'
  hideLabel?: boolean
  hideIndicator?: boolean
  labelFormatter?: (label: any, payload: any[]) => ReactNode
  labelClassName?: string
  formatter?: (value: any, name: any, item: any, index: number, payload: any) => ReactNode
  color?: string
  nameKey?: string
  labelKey?: string
}) {
  const { config } = useChart()
  const tooltipLabel = useMemo(() => {
    if (hideLabel || !payload?.length) return null
    const [item] = payload
    const key = `${labelKey || item?.dataKey || item?.name || 'value'}`
    const cfg = itemConfig(config, item, key)
    const value = !labelKey && typeof label === 'string' ? (config[label]?.label ?? label) : cfg?.label
    if (labelFormatter) return <div className={cn('font-medium', labelClassName)}>{labelFormatter(value, payload)}</div>
    return value ? <div className={cn('font-medium', labelClassName)}>{value}</div> : null
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey])

  if (!active || !payload?.length) return null
  const nestLabel = payload.length === 1 && indicator !== 'dot'

  return (
    <div className={cn('grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs shadow-panel', className)}>
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== 'none')
          .map((item, index) => {
            const key = `${nameKey || item.name || item.dataKey || 'value'}`
            const cfg = itemConfig(config, item, key)
            const indicatorColor = color || item.payload?.fill || item.color
            return (
              <div key={`${item.dataKey}-${index}`} className={cn('flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground', indicator === 'dot' && 'items-center')}>
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {cfg?.icon ? (
                      <cfg.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cn('shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)', {
                            'h-2.5 w-2.5': indicator === 'dot',
                            'w-1': indicator === 'line',
                            'w-0 border-[1.5px] border-dashed bg-transparent': indicator === 'dashed',
                            'my-0.5': nestLabel && indicator === 'dashed',
                          })}
                          style={{ '--color-bg': indicatorColor, '--color-border': indicatorColor } as CSSProperties}
                        />
                      )
                    )}
                    <div className={cn('flex flex-1 justify-between gap-3 leading-none', nestLabel ? 'items-end' : 'items-center')}>
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">{cfg?.label || item.name}</span>
                      </div>
                      {item.value !== undefined && <span className="font-mono font-medium text-foreground tabular-nums">{typeof item.value === 'number' ? item.value.toLocaleString('es') : item.value}</span>}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

export const ChartLegend = Recharts.Legend

export function ChartLegendContent({ className, hideIcon = false, payload, verticalAlign = 'bottom', nameKey }: { className?: string; hideIcon?: boolean; payload?: any[]; verticalAlign?: 'top' | 'bottom' | 'middle'; nameKey?: string }) {
  const { config } = useChart()
  if (!payload?.length) return null
  return (
    <div className={cn('flex items-center justify-center gap-4', verticalAlign === 'top' ? 'pb-3' : 'pt-3', className)}>
      {payload
        .filter((item) => item.type !== 'none')
        .map((item) => {
          const key = `${nameKey || item.dataKey || 'value'}`
          const cfg = itemConfig(config, item, key)
          return (
            <div key={item.value} className="flex items-center gap-1.5 text-foreground-2 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground">
              {cfg?.icon && !hideIcon ? <cfg.icon /> : <div className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />}
              {cfg?.label}
            </div>
          )
        })}
    </div>
  )
}
