"use client"

import { Profiler } from "react"
import { useReducedMotion } from "framer-motion"
import { MoreHorizontal } from "lucide-react"
import { hasPermission, type Permission } from "@repo/auth"

import { GlassCard } from "@/components/dashboard/glass-card"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useSession } from "@/components/auth/session-provider"
import { getErrorMessage } from "@/lib/data-access"
import { bug010LeadCreateProfiler } from "@/lib/performance/bug010-lead-create"
import { cn } from "@/lib/utils"

import { EmptyState, ErrorState, TableSkeleton } from "./list-states"
import {
  PaginationControls,
  type PaginationControlsProps,
} from "./pagination-controls"

export type DataTableColumn<T> = {
  key: string
  header: React.ReactNode
  className?: string
  headerClassName?: string
  hideOnMobile?: boolean
  /** Esconde a coluna abaixo de `lg` (tablet), sem alterar o desktop. */
  hideBelowLg?: boolean
  /** Congela a coluna à esquerda no scroll horizontal. */
  sticky?: "left"
  render: (row: T, index: number) => React.ReactNode
}

export type DataTableRowAction<T> = {
  key: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  variant?: "default" | "destructive"
  disabled?: boolean | ((row: T) => boolean)
  hidden?: boolean | ((row: T) => boolean)
  permission?: Permission
  onSelect: (row: T) => void
}

export type DataTableStateProps = {
  loading?: boolean
  loadingLabel?: React.ReactNode
  error?: unknown
  errorTitle?: React.ReactNode
  emptyTitle?: React.ReactNode
  emptyDescription?: React.ReactNode
  emptyIcon?: React.ComponentType<{ className?: string }>
  emptyAction?: React.ReactNode
  onRetry?: () => void
}

export type DataTableProps<T> = DataTableStateProps & {
  data: T[]
  columns: DataTableColumn<T>[]
  getRowId: (row: T, index: number) => string
  onRowClick?: (row: T) => void
  rowActions?: DataTableRowAction<T>[]
  /** `menu` agrupa as ações existentes em um menu, sem alterar o que cada ação faz. */
  rowActionLayout?: "icons" | "menu"
  title?: React.ReactNode
  subtitle?: React.ReactNode
  selectable?: boolean
  pagination?: PaginationControlsProps
  className?: string
  tableClassName?: string
  /** Padding das células. O padrão das outras telas permanece. */
  cellClassName?: string
  headerCellClassName?: string
  cardDelay?: number
  /** Cabeçalho fixo quando a tabela está dentro de um container rolável. */
  stickyHeader?: boolean
  density?: "default" | "compact"
  /** Preenche a altura do container e rola o corpo da tabela. */
  fill?: boolean
  getRowClassName?: (row: T, index: number) => string | undefined
}

function isRowActionVisible<T>(action: DataTableRowAction<T>, row: T) {
  return typeof action.hidden === "function"
    ? !action.hidden(row)
    : !action.hidden
}

function isRowActionDisabled<T>(action: DataTableRowAction<T>, row: T) {
  return typeof action.disabled === "function"
    ? action.disabled(row)
    : Boolean(action.disabled)
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  onRowClick,
  rowActions,
  rowActionLayout = "icons",
  title,
  subtitle,
  selectable = false,
  pagination,
  loading,
  loadingLabel,
  error,
  errorTitle,
  emptyTitle = "Nenhum registro encontrado.",
  emptyDescription = "Clique em Novo para começar.",
  emptyIcon,
  emptyAction,
  onRetry,
  className,
  tableClassName,
  cellClassName,
  headerCellClassName,
  cardDelay = 0.1,
  stickyHeader = false,
  density = "default",
  fill = false,
  getRowClassName,
}: DataTableProps<T>) {
  const compact = density === "compact"
  const reduce = useReducedMotion()
  const { session } = useSession()

  if (loading) {
    return <TableSkeleton label={loadingLabel} />
  }

  if (error) {
    return (
      <ErrorState
        title={errorTitle}
        description={getErrorMessage(error, "Erro ao carregar registros")}
        onRetry={onRetry}
      />
    )
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  const permittedRowActions =
    rowActions?.filter(
      (action) =>
        !action.permission || hasPermission(session, action.permission),
    ) ?? []
  const hasActions = permittedRowActions.length > 0

  return (
    <Profiler
      id="BUG010.1 DataTable"
      onRender={bug010LeadCreateProfiler("tabela")}
    >
      <div
        className={cn(
          "w-full min-w-0",
          fill
            ? "flex min-h-0 flex-1 flex-col gap-2 overflow-hidden"
            : "space-y-4",
          className,
        )}
      >
        <GlassCard
          delay={cardDelay}
          hover={false}
          className={cn(
            "w-full min-w-0 overflow-hidden p-0",
            compact && "crm-data-table",
            fill && "flex min-h-0 flex-1 flex-col",
          )}
        >
          {(title || subtitle) && (
            <div
              className={cn(
                "shrink-0 border-b border-white/[0.06] px-4",
                compact ? "py-2" : "px-5 py-4 md:px-6",
              )}
            >
              {title ? (
                <p className="text-sm font-semibold tracking-[-0.02em]">
                  {title}
                </p>
              ) : null}
              {subtitle ? (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
          )}
          <div
            className={cn(fill && "min-h-0 flex-1 overflow-auto")}
          >
          <Table
            className={tableClassName}
          >
            <TableHeader>
              <TableRow
                className={cn(
                  "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.02]",
                  stickyHeader &&
                    "sticky top-0 z-10 bg-card/95 shadow-[0_1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-sm",
                )}
              >
                {selectable ? (
                  <TableHead className="w-10 pl-5 md:pl-6">
                    <input
                      type="checkbox"
                      className="size-3.5 rounded border-white/20"
                      aria-label="Selecionar todos"
                    />
                  </TableHead>
                ) : null}
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(
                      compact
                        ? "h-8 text-[11px] font-semibold tracking-wide text-foreground/70 uppercase"
                        : "h-11 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase",
                      headerCellClassName,
                      column.hideBelowLg
                        ? "hidden lg:table-cell"
                        : column.hideOnMobile && "hidden md:table-cell",
                      column.headerClassName,
                      column.className,
                      column.sticky === "left" &&
                        "sticky left-0 z-20 bg-card/95 backdrop-blur-sm shadow-[1px_0_0_0_rgba(255,255,255,0.06)]",
                    )}
                  >
                    {column.header}
                  </TableHead>
                ))}
                {hasActions ? (
                  <TableHead
                    className={cn(
                      "pr-5 text-right font-semibold uppercase md:pr-6",
                      compact
                        ? "h-8 text-[11px] tracking-wide text-foreground/70"
                        : "h-11 text-[11px] tracking-wide text-muted-foreground",
                    )}
                  >
                    {rowActionLayout === "menu" ? (
                      <span className="sr-only">Mais ações</span>
                    ) : (
                      "Ações"
                    )}
                  </TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, index) => {
                const visibleActions = permittedRowActions.filter((action) =>
                  isRowActionVisible(action, row),
                )

                return (
                  <TableRow
                    key={getRowId(row, index)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "border-white/[0.05] transition-colors",
                      onRowClick && "cursor-pointer hover:bg-primary/[0.06]",
                      index % 2 === 1 && "bg-white/[0.015]",
                      !reduce && !compact && "animate-in fade-in duration-500",
                      getRowClassName?.(row, index),
                    )}
                    style={
                      reduce || compact
                        ? undefined
                        : { animationDelay: `${60 + index * 40}ms` }
                    }
                  >
                    {selectable ? (
                      <TableCell
                        className="pl-5 md:pl-6"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          className="size-3.5 rounded border-white/20"
                          aria-label="Selecionar linha"
                        />
                      </TableCell>
                    ) : null}
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn(
                          compact ? "py-1.5" : "py-3.5",
                          cellClassName,
                          column.hideBelowLg
                            ? "hidden lg:table-cell"
                            : column.hideOnMobile && "hidden md:table-cell",
                          column.className,
                          column.sticky === "left" &&
                            "sticky left-0 z-[1] bg-card/95 backdrop-blur-sm shadow-[1px_0_0_0_rgba(255,255,255,0.06)]",
                        )}
                      >
                        {column.render(row, index)}
                      </TableCell>
                    ))}
                {hasActions ? (
                  <TableCell
                    className={cn(
                      "pr-5 text-right md:pr-6",
                      compact ? "py-1.5" : "py-3.5",
                    )}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <div className="flex flex-wrap justify-end gap-[var(--if-layout-button-gap)]">
                          {visibleActions.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          ) : rowActionLayout === "menu" ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                aria-label="Mais ações"
                                className={cn(
                                  buttonVariants({
                                    variant: "ghost",
                                    size: "icon-sm",
                                  }),
                                )}
                              >
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {visibleActions.map((action) => (
                                  <DropdownMenuItem
                                    key={action.key}
                                    variant={
                                      action.variant === "destructive"
                                        ? "destructive"
                                        : "default"
                                    }
                                    disabled={isRowActionDisabled(action, row)}
                                    onClick={() => action.onSelect(row)}
                                  >
                                    {action.label}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : (
                            visibleActions.map((action) => {
                              const Icon = action.icon ?? MoreHorizontal
                              return (
                                <Button
                                  key={action.key}
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className={cn(
                                    compact ? "size-7 p-0" : "size-8 p-0",
                                    action.variant === "destructive" &&
                                      "text-destructive hover:text-destructive",
                                  )}
                                  disabled={isRowActionDisabled(action, row)}
                                  onClick={() => action.onSelect(row)}
                                >
                                  <Icon className="size-3.5" />
                                  <span className="sr-only">
                                    {action.label}
                                  </span>
                                </Button>
                              )
                            })
                          )}
                        </div>
                      </TableCell>
                    ) : null}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          </div>
        </GlassCard>

        {pagination ? (
          <PaginationControls
            {...pagination}
            className={cn(fill && "shrink-0 py-0")}
          />
        ) : null}
      </div>
    </Profiler>
  )
}
