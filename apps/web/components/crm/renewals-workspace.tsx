"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import {
  CrmFilterChip,
  CrmFilterGroup,
  crmFilterFieldClass,
} from "@/components/crm/crm-controls"
import {
  CommercialDetailField,
  CommercialMetricStrip,
  commercialDetailPanelClass,
  commercialFilterCardClass,
  commercialSplitLayoutClass,
  commercialTableWrapClass,
} from "@/components/crm/commercial-light-shell"
import { StatusPill } from "@/components/crm/primitives"
import {
  DataTable,
  FormField,
  FormSelect,
  type DataTableColumn,
} from "@/components/design-system"
import { Button } from "@/components/ui/button"
import {
  COMMERCIAL_RENEWAL_STATUS_LABELS,
  COMMERCIAL_RENEWAL_STATUSES,
  type CommercialRenewalStatus,
} from "@/lib/business-units/constants"
import {
  usePolicyRenewalPortfolio,
  useUpdatePolicyRenewal,
} from "@/lib/data-access/modules/policy-renewals"
import type { PolicyRenewal } from "@/lib/data-access/modules/policy-renewals/types"
import { cn } from "@/lib/utils"

const DUE_OPTIONS = [
  { value: "", label: "Todos os prazos" },
  { value: "overdue", label: "Já vencidas" },
  { value: "30", label: "Vence em 30 dias" },
  { value: "60", label: "Vence em 60 dias" },
  { value: "90", label: "Vence em 90 dias" },
] as const

const STATUS_TONE: Record<
  CommercialRenewalStatus,
  "neutral" | "warn" | "info" | "success" | "danger"
> = {
  ACTIVE: "success",
  RENEWAL_PENDING: "warn",
  RENEWAL_IN_PROGRESS: "info",
  RENEWED: "success",
  LOST: "danger",
}

function formatDate(value?: string | null) {
  if (!value) return "—"
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return "—"
  return parsed.toLocaleDateString("pt-BR")
}

function daysUntilLabel(days?: number) {
  if (days == null || Number.isNaN(days)) return "—"
  if (days < 0) return `Vencida há ${Math.abs(days)}d`
  if (days === 0) return "Vence hoje"
  return `Em ${days}d`
}

function urgencyTone(days?: number): "danger" | "warn" | "success" | "neutral" {
  if (days == null) return "neutral"
  if (days < 0) return "danger"
  if (days <= 30) return "warn"
  return "success"
}

export function RenewalsWorkspace() {
  const [status, setStatus] = useState<CommercialRenewalStatus | "">("")
  const [due, setDue] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filters = useMemo(() => {
    if (due === "overdue") {
      return {
        status: status || undefined,
        // API: dueInDays limita superior; filtramos vencidas no cliente.
        dueInDays: undefined,
        limit: 100,
      }
    }
    return {
      status: status || undefined,
      dueInDays: due ? Number(due) : undefined,
      limit: 100,
    }
  }, [due, status])

  const query = usePolicyRenewalPortfolio(filters)
  const updateRenewal = useUpdatePolicyRenewal()

  const items = useMemo(() => {
    const rows = query.data ?? []
    if (due === "overdue") {
      return rows.filter((item) => (item.daysUntil ?? 0) < 0)
    }
    return rows
  }, [due, query.data])

  const selected =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null

  const metrics = useMemo(() => {
    const source = query.data ?? []
    const overdue = source.filter((item) => (item.daysUntil ?? 0) < 0).length
    const soon = source.filter((item) => {
      const days = item.daysUntil
      return days != null && days >= 0 && days <= 30
    }).length
    const inProgress = source.filter(
      (item) => item.status === "RENEWAL_IN_PROGRESS",
    ).length
    return [
      { key: "total", label: "Na fila", value: source.length },
      {
        key: "overdue",
        label: "Vencidas",
        value: overdue,
        tone: "danger" as const,
      },
      {
        key: "soon",
        label: "Próx. 30 dias",
        value: soon,
        tone: "warn" as const,
      },
      {
        key: "progress",
        label: "Em andamento",
        value: inProgress,
        tone: "info" as const,
      },
    ]
  }, [query.data])

  const columns = useMemo<DataTableColumn<PolicyRenewal>[]>(
    () => [
      {
        key: "policy",
        header: "Apólice / Cliente",
        render: (row) => (
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#10294B]">
              {row.policyNumber}
            </p>
            <p className="truncate text-xs text-[#5C6578]">
              {row.customer?.name ?? "Cliente"}
            </p>
          </div>
        ),
      },
      {
        key: "product",
        header: "Produto",
        hideOnMobile: true,
        render: (row) => (
          <span className="text-sm">
            {row.product} · {row.insurer}
          </span>
        ),
      },
      {
        key: "due",
        header: "Vencimento",
        render: (row) => (
          <div>
            <p className="tabular-nums text-sm">{formatDate(row.renewalDate)}</p>
            <p
              className={cn(
                "text-xs font-semibold",
                urgencyTone(row.daysUntil) === "danger" && "text-[#9F2D2D]",
                urgencyTone(row.daysUntil) === "warn" && "text-[#8A6230]",
                urgencyTone(row.daysUntil) === "success" && "text-[#1F6B3A]",
              )}
            >
              {daysUntilLabel(row.daysUntil)}
            </p>
          </div>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (row) => (
          <StatusPill tone={STATUS_TONE[row.status]} variant="soft" size="xs">
            {COMMERCIAL_RENEWAL_STATUS_LABELS[row.status]}
          </StatusPill>
        ),
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col gap-4 text-[#10294B]">
      <CommercialMetricStrip
        metrics={metrics}
        loading={query.isLoading && !query.data}
      />

      <div className={cn(commercialFilterCardClass, "space-y-3")}>
        <CrmFilterGroup label="Status da renovação">
          <CrmFilterChip
            pressed={status === ""}
            onClick={() => setStatus("")}
          >
            Todos
          </CrmFilterChip>
          {COMMERCIAL_RENEWAL_STATUSES.map((item) => (
            <CrmFilterChip
              key={item}
              pressed={status === item}
              onClick={() => setStatus(item)}
            >
              {COMMERCIAL_RENEWAL_STATUS_LABELS[item]}
            </CrmFilterChip>
          ))}
        </CrmFilterGroup>
        <FormField label="Período de vencimento" htmlFor="renewal-due">
          <FormSelect
            id="renewal-due"
            className={cn(crmFilterFieldClass, "max-w-xs")}
            value={due}
            onChange={(event) => setDue(event.target.value)}
            options={[...DUE_OPTIONS]}
          />
        </FormField>
      </div>

      <div className={commercialSplitLayoutClass}>
        <div className={commercialTableWrapClass}>
          <DataTable
            columns={columns}
            data={items}
            loading={query.isLoading}
            error={query.error}
            errorTitle="Não foi possível carregar renovações."
            onRetry={() => void query.refetch()}
            getRowId={(row) => row.id}
            onRowClick={(row) => setSelectedId(row.id)}
            emptyTitle="Nenhuma renovação na fila"
            emptyDescription="Ajuste status ou período para ver apólices próximas do vencimento."
          />
        </div>

        <div className={commercialDetailPanelClass}>
          {selected ? (
            <RenewalDetailPanel
              item={selected}
              busy={updateRenewal.isPending}
              onConvert={() =>
                updateRenewal.mutate({
                  id: selected.id,
                  input: { status: "RENEWED" },
                })
              }
              onLost={() =>
                updateRenewal.mutate({
                  id: selected.id,
                  input: { status: "LOST" },
                })
              }
            />
          ) : (
            <p className="m-auto text-center text-sm text-[#5C6578]">
              Selecione uma renovação para ver detalhes e ações.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function RenewalDetailPanel({
  item,
  busy,
  onConvert,
  onLost,
}: {
  item: PolicyRenewal
  busy: boolean
  onConvert: () => void
  onLost: () => void
}) {
  const canAct = item.status !== "RENEWED" && item.status !== "LOST"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold">{item.policyNumber}</h3>
          <p className="mt-1 text-sm text-[#5C6578]">
            {item.customer?.name ?? "Cliente"}
          </p>
        </div>
        <StatusPill tone={STATUS_TONE[item.status]} variant="soft" size="sm">
          {COMMERCIAL_RENEWAL_STATUS_LABELS[item.status]}
        </StatusPill>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <CommercialDetailField label="Seguradora">
          {item.insurer}
        </CommercialDetailField>
        <CommercialDetailField label="Produto">
          {item.product}
        </CommercialDetailField>
        <CommercialDetailField label="Início">
          {formatDate(item.startDate)}
        </CommercialDetailField>
        <CommercialDetailField label="Fim / renovação">
          {formatDate(item.renewalDate)}
        </CommercialDetailField>
        <CommercialDetailField label="Prazo">
          <span
            className={cn(
              "font-semibold",
              urgencyTone(item.daysUntil) === "danger" && "text-[#9F2D2D]",
              urgencyTone(item.daysUntil) === "warn" && "text-[#8A6230]",
            )}
          >
            {daysUntilLabel(item.daysUntil)}
          </span>
        </CommercialDetailField>
        <CommercialDetailField label="Documento">
          {item.customer?.document || "—"}
        </CommercialDetailField>
      </dl>

      <div className="space-y-2 border-t border-[#D6CFC4] pt-3 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6578]">
          Vínculos
        </p>
        <p>
          Cliente:{" "}
          <Link
            href={`/clientes?search=${encodeURIComponent(item.customer?.name ?? "")}`}
            className="text-primary underline-offset-2 hover:underline"
          >
            {item.customer?.name ?? item.customerId}
          </Link>
        </p>
        <p>
          Negócio:{" "}
          {item.dealId ? (
            <Link
              href={`/crm/negocios?deal=${item.dealId}`}
              className="text-primary underline-offset-2 hover:underline"
            >
              {item.deal?.title ?? item.dealId}
            </Link>
          ) : (
            "—"
          )}
        </p>
        <p>
          Apólice:{" "}
          <Link
            href={`/apolices`}
            className="text-primary underline-offset-2 hover:underline"
          >
            {item.policyNumber}
          </Link>
        </p>
      </div>

      {canAct ? (
        <div className="mt-auto flex flex-wrap gap-2">
          <Button type="button" size="sm" disabled={busy} onClick={onConvert}>
            Converter
          </Button>
          <Button
            type="button"
            size="sm"
            variant="crmSecondary"
            disabled={busy}
            onClick={onLost}
          >
            Perdida
          </Button>
        </div>
      ) : null}
    </div>
  )
}
