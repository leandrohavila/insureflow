"use client"

import type { ComponentProps, CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

import { crmFilterCardClass } from "@/components/crm/crm-controls"

/** Página comercial clara — tipografia navy via tokens E12.2. */
export const commercialPageClass =
  "commercial-light text-[var(--commercial-ink)] [&_h1]:text-[var(--commercial-ink)] [&_h2]:text-[var(--commercial-ink)] [&_h3]:text-[var(--commercial-ink)]"

export const commercialFilterCardClass = crmFilterCardClass

export const commercialPanelClass =
  "rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] p-4! text-[var(--commercial-ink)] shadow-[var(--commercial-shadow)]"

export const commercialDetailPanelClass = cn(
  commercialPanelClass,
  "flex min-h-[16rem] flex-col gap-4",
)

export const commercialMetricGridClass =
  "grid w-full min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"

export const commercialMetricCardClass =
  "flex min-h-[4.5rem] min-w-0 flex-col justify-center gap-1 rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] px-3.5! py-3! shadow-[var(--commercial-shadow)]"

export const commercialTableWrapClass =
  "overflow-x-auto rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] shadow-[var(--commercial-shadow)] [&_th]:text-[var(--commercial-muted)] [&_td]:text-[var(--commercial-ink)]"

export const commercialSplitLayoutClass =
  "grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(17rem,1fr)]"

/** Superfície clara compartilhada por drawers/sheets comerciais. */
export const commercialLightSurfaceStyle = {
  backgroundColor: "var(--avila-ivory)",
  borderColor: "var(--accent)",
  color: "var(--commercial-ink)",
  "--background": "var(--avila-ivory)",
  "--foreground": "var(--commercial-ink)",
  "--card": "var(--avila-paper)",
  "--card-foreground": "var(--commercial-ink)",
  "--popover": "var(--avila-paper)",
  "--popover-foreground": "var(--commercial-ink)",
  "--muted-foreground": "var(--commercial-muted)",
  "--border": "var(--commercial-border)",
  "--input": "var(--commercial-border)",
  "--primary": "var(--avila-navy-900)",
  "--primary-foreground": "var(--avila-paper)",
  "--ring": "var(--avila-navy-900)",
  "--crm-surface-base": "var(--avila-ivory)",
  "--crm-stroke-default": "var(--commercial-border)",
  "--crm-stroke-faint": "var(--accent)",
} as CSSProperties

export type CommercialMetric = {
  key: string
  label: string
  value: string | number
  hint?: string
  tone?: "neutral" | "warn" | "danger" | "success" | "info"
}

const toneAccent: Record<NonNullable<CommercialMetric["tone"]>, string> = {
  neutral: "text-[var(--commercial-ink)]",
  warn: "text-[var(--crm-pill-warn-fg)]",
  danger: "text-[var(--crm-pill-danger-fg)]",
  success: "text-[var(--crm-pill-success-fg)]",
  info: "text-[var(--crm-pill-info-fg)]",
}

export function CommercialMetricStrip({
  metrics,
  loading = false,
  className,
}: {
  metrics: CommercialMetric[]
  loading?: boolean
  className?: string
}) {
  return (
    <div
      role="list"
      aria-label="Indicadores comerciais"
      aria-busy={loading || undefined}
      className={cn(commercialMetricGridClass, className)}
    >
      {metrics.map((metric) => (
        <div
          key={metric.key}
          role="listitem"
          className={commercialMetricCardClass}
        >
          <span className="truncate text-xs text-[var(--commercial-muted)]">
            {metric.label}
          </span>
          <span
            className={cn(
              "truncate text-2xl font-semibold tabular-nums leading-none tracking-tight",
              loading
                ? "text-muted-foreground"
                : toneAccent[metric.tone ?? "neutral"],
            )}
          >
            {loading ? "—" : metric.value}
          </span>
          {metric.hint && !loading ? (
            <span className="truncate text-[11px] text-[var(--commercial-muted)]">
              {metric.hint}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function CommercialDetailField({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-[var(--commercial-muted)]">{label}</dt>
      <dd className="truncate font-medium text-[var(--commercial-ink)]">
        {children}
      </dd>
    </div>
  )
}

export function CommercialPanel({
  className,
  ...props
}: ComponentProps<"div">) {
  return <div className={cn(commercialPanelClass, className)} {...props} />
}
