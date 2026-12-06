/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ReactNode } from 'react'
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludesSome,
  filterFn_equals,
  filterFn_includesString,
  filterFn_inNumberRange,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown, Search, Settings2 } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from './input-group'
import { Pager } from './pagination'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table'

/** Funciones de TanStack Table v9 que usa <DataTable>: orden, filtros, búsqueda, paginación, columnas y selección. */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  columnVisibilityFeature,
  rowSelectionFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
  filterFns: { includesString: filterFn_includesString, equals: filterFn_equals, arrIncludesSome: filterFn_arrIncludesSome, inNumberRange: filterFn_inNumberRange },
})
export type DataTableFeatures = typeof dataTableFeatures
/** Tipo de columna para <DataTable>: `const columns: DataTableColumn<Factura>[] = [...]`. */
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>

/** Encabezado que ordena al hacer clic (asc → desc → sin orden). */
export function DataTableColumnHeader({ column, title, className }: { column: any; title: ReactNode; className?: string }) {
  if (!column.getCanSort()) return <span className={className}>{title}</span>
  const dir = column.getIsSorted()
  return (
    <button type="button" onClick={column.getToggleSortingHandler()} className={cn('-ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 uppercase transition-colors hover:bg-accent hover:text-foreground', dir && 'text-foreground', className)}>
      {title}
      {dir === 'asc' ? <ArrowUp className="size-3.5" /> : dir === 'desc' ? <ArrowDown className="size-3.5" /> : <ChevronsUpDown className="size-3.5 opacity-60" />}
    </button>
  )
}

/** Columna de selección con casillas. */
export function selectColumn<TData extends RowData>(): DataTableColumn<TData> {
  return {
    id: 'select',
    header: ({ table }: any) => (
      <Checkbox checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} aria-label="Seleccionar todo" />
    ),
    cell: ({ row }: any) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} aria-label="Seleccionar fila" />,
    enableSorting: false,
    enableHiding: false,
  } as DataTableColumn<TData>
}

/**
 * Tabla de datos lista para usar: búsqueda global, orden por columna, columnas visibles,
 * selección y paginación con <Pager>.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  pageSize = 10,
  searchPlaceholder = 'Buscar…',
  emptyText = 'Sin resultados.',
  toolbar,
  unit,
  className,
}: {
  columns: DataTableColumn<TData>[]
  data: TData[]
  pageSize?: number
  searchPlaceholder?: string
  emptyText?: ReactNode
  /** Controles extra a la derecha de la búsqueda. */
  toolbar?: ReactNode
  unit?: string
  className?: string
}) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    initialState: { pagination: { pageIndex: 0, pageSize } },
  } as any) as any

  const state = table.state
  const filtered = table.getFilteredRowModel().rows.length
  const selected = Object.keys(state.rowSelection ?? {}).length
  const hideable = table.getAllLeafColumns().filter((c: any) => c.getCanHide())

  return (
    <div data-slot="data-table" className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="max-w-xs flex-1">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput value={state.globalFilter ?? ''} onChange={(e) => table.setGlobalFilter(e.target.value)} placeholder={searchPlaceholder} aria-label="Buscar en la tabla" />
        </InputGroup>
        <div className="ml-auto flex items-center gap-2">
          {toolbar}
          {hideable.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings2 /> Columnas
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Columnas visibles</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {hideable.map((c: any) => (
                  <DropdownMenuCheckboxItem key={c.id} checked={c.getIsVisible()} onCheckedChange={(v) => c.toggleVisibility(!!v)} onSelect={(e) => e.preventDefault()}>
                    {typeof c.columnDef.header === 'string' ? c.columnDef.header : c.id}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-border">
        <Table>
          <TableHeader className="bg-surface">
            {table.getHeaderGroups().map((hg: any) => (
              <TableRow key={hg.id} className="hover:bg-transparent">
                {hg.headers.map((h: any) => (
                  <TableHead key={h.id}>{h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row: any) => (
                <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
                  {row.getVisibleCells().map((cell: any) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="h-24 text-center text-muted-foreground">
                  {emptyText}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {selected > 0 && <p className="text-xs text-muted-foreground">{selected} seleccionadas</p>}
        <Pager className="flex-1" page={state.pagination.pageIndex + 1} pages={Math.max(1, table.getPageCount())} total={filtered} size={state.pagination.pageSize} onPageChange={(p) => table.setPageIndex(p - 1)} unit={unit} />
      </div>
    </div>
  )
}
