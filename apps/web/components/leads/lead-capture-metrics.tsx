"use client"

import {
  BadgeCheck,
  Clock,
  PhoneOff,
  Send,
  UserPlus,
  XCircle,
} from "lucide-react"

import {
  commercialMetricCardClass,
  commercialMetricGridClass,
} from "@/components/crm/commercial-light-shell"
import type { LeadStatus } from "@/lib/data-access/modules/leads"
import type { LeadCaptureMetrics } from "@/lib/leads/lead-capture-metrics"
import { cn } from "@/lib/utils"

type LeadCaptureMetricsGridProps = {
  metrics: LeadCaptureMetrics
  loading?: boolean
  unavailable?: boolean
  activeStatus?: LeadStatus | "all"
  onStatusSelect?: (status: LeadStatus) => void
}

const items = [
  {
    key: "novos",
    icon: UserPlus,
    label: "Leads novos",
    iconClass:
      "bg-[color-mix(in_srgb,var(--avila-gold-600)_16%,transparent)] text-[var(--avila-gold-600)]",
  },
  {
    key: "noContact",
    icon: PhoneOff,
    label: "Sem contato",
    iconClass:
      "bg-[var(--crm-pill-danger-bg)] text-[var(--crm-pill-danger-fg)]",
  },
  {
    key: "emAtendimento",
    icon: Clock,
    label: "Em atendimento",
    iconClass: "bg-[var(--crm-pill-warn-bg)] text-[var(--crm-pill-warn-fg)]",
  },
  {
    key: "cotacaoEnviada",
    icon: Send,
    label: "Cotação enviada",
    iconClass: "bg-[var(--crm-pill-info-bg)] text-[var(--crm-pill-info-fg)]",
  },
  {
    key: "fechados",
    icon: BadgeCheck,
    label: "Fechados",
    iconClass:
      "bg-[var(--crm-pill-success-bg)] text-[var(--crm-pill-success-fg)]",
  },
  {
    key: "perdidos",
    icon: XCircle,
    label: "Perdidos",
    iconClass:
      "bg-[var(--crm-pill-danger-bg)] text-[var(--crm-pill-danger-fg)]",
  },
] as const

type MetricKey = (typeof items)[number]["key"]

const metricStatus: Partial<Record<MetricKey, LeadStatus>> = {
  novos: "new",
  emAtendimento: "contacted",
  cotacaoEnviada: "qualified",
  fechados: "converted",
  perdidos: "lost",
}

function metricValue(
  key: (typeof items)[number]["key"],
  metrics: LeadCaptureMetrics,
): string {
  switch (key) {
    case "novos":
      return String(metrics.novos)
    case "noContact":
      return String(metrics.noContact)
    case "emAtendimento":
      return String(metrics.emAtendimento)
    case "cotacaoEnviada":
      return String(metrics.cotacaoEnviada)
    case "fechados":
      return String(metrics.fechados)
    case "perdidos":
      return String(metrics.perdidos)
  }
}

export function LeadCaptureMetricsGrid({
  metrics,
  loading = false,
  unavailable = false,
  activeStatus = "all",
  onStatusSelect,
}: LeadCaptureMetricsGridProps) {
  const showPlaceholder = loading || unavailable
  return (
    <div className="@container/leads-metrics w-full min-w-0 max-w-full">
      <div
        role="list"
        aria-busy={loading || undefined}
        aria-label="Indicadores operacionais de leads"
        className={cn(
          commercialMetricGridClass,
          "@min-[28rem]/leads-metrics:grid-cols-3 @min-[64rem]/leads-metrics:grid-cols-6",
        )}
      >
        {items.map((item) => {
          const Icon = item.icon
          const status = metricStatus[item.key]
          const active = status != null && activeStatus === status
          const interactive = status != null && onStatusSelect != null
          const body = (
            <>
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  item.iconClass,
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="flex min-w-0 flex-col gap-1 text-left">
                <span className="truncate text-xs text-[var(--commercial-muted)]">
                  {item.label}
                </span>
                <span
                  className={cn(
                    "truncate text-2xl font-semibold tabular-nums leading-none tracking-tight text-[var(--commercial-ink)]",
                    showPlaceholder && "text-muted-foreground",
                  )}
                >
                  {showPlaceholder ? "—" : metricValue(item.key, metrics)}
                </span>
              </div>
            </>
          )
          const className = cn(
            commercialMetricCardClass,
            "flex min-h-[4.75rem] flex-row items-center gap-3 text-[var(--commercial-ink)]",
            active &&
              "border-[var(--avila-navy-900)] bg-[var(--avila-ivory)] ring-2 ring-[var(--commercial-accent)]/35",
            interactive &&
              "cursor-pointer transition-colors hover:border-[var(--commercial-accent)]",
          )
          return (
            <div key={item.key} role="listitem">
              {interactive ? (
                <button
                  type="button"
                  className={cn(className, "w-full")}
                  aria-pressed={active}
                  onClick={() => onStatusSelect(status)}
                >
                  {body}
                </button>
              ) : (
                <div className={className}>{body}</div>
              )}
            </div>
          )
        })}
      </div>
      {unavailable && !loading ? (
        <p role="status" className="mt-2! text-xs font-medium text-destructive">
          Não foi possível carregar os indicadores de leads.
        </p>
      ) : null}
    </div>
  )
}
