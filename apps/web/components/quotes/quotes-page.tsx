"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { CrmFilterChip, CrmFilterGroup } from "@/components/crm/crm-controls"
import { CrmPageHeader } from "@/components/crm/crm-page-header"
import {
  CommercialDetailField,
  CommercialMetricStrip,
  commercialDetailPanelClass,
  commercialFilterCardClass,
  commercialPageClass,
  commercialSplitLayoutClass,
  commercialTableWrapClass,
} from "@/components/crm/commercial-light-shell"
import { QuoteComparisonTable } from "@/components/quotes/quote-comparison-table"
import { quoteWorkflowLabel } from "@/components/quotes/quote-status-labels"
import {
  ContentContainer,
  DataTable,
  PageContainer,
  type DataTableColumn,
} from "@/components/design-system"
import { dsContentLayoutVariant } from "@/lib/design-system"
import { StatusPill } from "@/components/crm/primitives"
import { Button } from "@/components/ui/button"
import { formatSubmissionDate } from "@/components/questionnaires/questionnaire-answer-utils"
import { formatCurrency } from "@/lib/data-access/modules/crm"
import {
  QUOTE_WORKFLOW_STATUSES,
  useQuoteComparison,
  useQuoteComparisons,
  type QuoteComparison,
  type QuoteComparisonListFilters,
  type QuoteWorkflowStatus,
} from "@/lib/data-access/modules/quotes"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

const WORKFLOW_TONE: Record<
  QuoteWorkflowStatus,
  "neutral" | "info" | "success" | "warn" | "danger" | "violet"
> = {
  received: "neutral",
  in_analysis: "warn",
  quote_created: "info",
  quote_sent: "info",
  negotiation: "violet",
  closed_won: "success",
  closed_lost: "danger",
}

function parseReturnTo(searchParams: URLSearchParams) {
  const returnTo = searchParams.get("returnTo")
  return returnTo?.trim() || null
}

export function QuotesPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialDealId = searchParams.get("dealId") ?? ""
  const initialLeadId = searchParams.get("leadId") ?? ""
  const initialComparisonId = searchParams.get("comparisonId") ?? ""
  const returnTo = parseReturnTo(searchParams)

  const [workflowStatus, setWorkflowStatus] = useState<
    QuoteWorkflowStatus | "all"
  >("all")
  const [dealId] = useState(initialDealId)
  const [leadId] = useState(initialLeadId)
  const [page, setPage] = useState(1)
  const [selectedComparisonId, setSelectedComparisonId] = useState<string | null>(
    initialComparisonId || null,
  )

  const filters = useMemo<QuoteComparisonListFilters>(
    () => ({
      workflowStatus,
      dealId: dealId || undefined,
      leadId: leadId || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [dealId, leadId, page, workflowStatus],
  )

  const comparisonsQuery = useQuoteComparisons(filters)
  const comparisons = comparisonsQuery.data?.data ?? []
  const meta = comparisonsQuery.data?.meta

  const detailQuery = useQuoteComparison(selectedComparisonId)
  const selectedComparison = detailQuery.data

  useEffect(() => {
    setPage(1)
  }, [workflowStatus, dealId, leadId])

  useEffect(() => {
    if (initialComparisonId) {
      setSelectedComparisonId(initialComparisonId)
    }
  }, [initialComparisonId])

  const handleBack = useCallback(() => {
    if (returnTo) {
      router.push(returnTo)
      return
    }
    router.back()
  }, [returnTo, router])

  const selected =
    comparisons.find((item) => item.id === selectedComparisonId) ??
    comparisons[0] ??
    null

  useEffect(() => {
    if (selected && !selectedComparisonId) {
      setSelectedComparisonId(selected.id)
    }
  }, [selected, selectedComparisonId])

  const lineCount = selectedComparison?.quotes.length ?? 0
  const proposalCount = selectedComparison?.proposals.length ?? 0
  const lowestPremium = useMemo(() => {
    const values = (selectedComparison?.quotes ?? [])
      .map((line) => line.premiumValue)
      .filter((value) => Number.isFinite(value))
    if (values.length === 0) return null
    return Math.min(...values)
  }, [selectedComparison?.quotes])

  const columns = useMemo<DataTableColumn<QuoteComparison>[]>(
    () => [
      {
        key: "title",
        header: "Comparativo",
        render: (row) => (
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#10294B]">
              {row.title ?? "Comparativo sem título"}
            </p>
            <p className="truncate text-[11px] text-[#5C6578]">{row.id}</p>
          </div>
        ),
      },
      {
        key: "context",
        header: "Vínculo",
        hideOnMobile: true,
        render: (row) => (
          <div className="text-sm text-[#10294B]">
            {row.deal?.title ?? row.lead?.name ?? (
              <span className="text-[#5C6578]">Sem vínculo</span>
            )}
          </div>
        ),
      },
      {
        key: "lines",
        header: "Linhas",
        hideOnMobile: true,
        render: (row) => (
          <span className="tabular-nums">{String(row.quotes.length)}</span>
        ),
      },
      {
        key: "workflowStatus",
        header: "Status",
        render: (row) => (
          <StatusPill
            tone={WORKFLOW_TONE[row.workflowStatus]}
            variant="soft"
            size="xs"
          >
            {quoteWorkflowLabel(row.workflowStatus)}
          </StatusPill>
        ),
      },
      {
        key: "updatedAt",
        header: "Atualizado",
        hideOnMobile: true,
        render: (row) => formatSubmissionDate(row.updatedAt),
      },
    ],
    [],
  )

  return (
    <PageContainer className={commercialPageClass}>
      <ContentContainer variant={dsContentLayoutVariant.quotations}>
        <CrmPageHeader
          badge="Comercial"
          title="Cotações"
          description="Comparativos de cotação, linhas por seguradora e propostas comerciais."
        >
          {returnTo ? (
            <Button type="button" variant="crmSecondary" onClick={handleBack}>
              <ArrowLeft className="size-3.5" />
              Voltar ao CRM
            </Button>
          ) : null}
        </CrmPageHeader>

        <CommercialMetricStrip
          loading={comparisonsQuery.isLoading && !meta}
          className="mb-4"
          metrics={[
            {
              key: "total",
              label: "Comparativos",
              value: meta?.total ?? 0,
            },
            {
              key: "lines",
              label: "Linhas no selecionado",
              value: lineCount,
              tone: "info",
            },
            {
              key: "proposals",
              label: "Propostas vinculadas",
              value: proposalCount,
              tone: "success",
            },
            {
              key: "lowest",
              label: "Menor prêmio",
              value:
                lowestPremium != null ? formatCurrency(lowestPremium) : "—",
              tone: "warn",
            },
          ]}
        />

        {(dealId || leadId) && (
          <div className={cn(commercialFilterCardClass, "mb-4 flex flex-wrap gap-2")}>
            {dealId ? (
              <span className="rounded-full border border-[#D6CFC4] bg-[#F6F1E8] px-3 py-1 text-xs font-semibold">
                Negócio: {dealId}
              </span>
            ) : null}
            {leadId ? (
              <span className="rounded-full border border-[#D6CFC4] bg-[#F6F1E8] px-3 py-1 text-xs font-semibold">
                Lead: {leadId}
              </span>
            ) : null}
          </div>
        )}

        <div className={cn(commercialFilterCardClass, "mb-4")}>
          <CrmFilterGroup label="Status do fluxo">
            <CrmFilterChip
              pressed={workflowStatus === "all"}
              onClick={() => setWorkflowStatus("all")}
            >
              Todos
            </CrmFilterChip>
            {QUOTE_WORKFLOW_STATUSES.map((status) => (
              <CrmFilterChip
                key={status}
                pressed={workflowStatus === status}
                onClick={() => setWorkflowStatus(status)}
              >
                {quoteWorkflowLabel(status)}
              </CrmFilterChip>
            ))}
          </CrmFilterGroup>
        </div>

        <div className={commercialSplitLayoutClass}>
          <div className={commercialTableWrapClass}>
            <DataTable
              data={comparisons}
              columns={columns}
              getRowId={(row) => row.id}
              loading={comparisonsQuery.isLoading}
              loadingLabel="Carregando comparativos…"
              error={comparisonsQuery.error}
              errorTitle="Erro ao carregar comparativos"
              onRetry={() => void comparisonsQuery.refetch()}
              onRowClick={(row) => setSelectedComparisonId(row.id)}
              emptyTitle="Nenhum registro encontrado"
              emptyDescription="Crie um comparativo a partir de um lead ou negócio."
              pagination={
                meta
                  ? {
                      meta: {
                        page: meta.page,
                        totalPages: meta.totalPages,
                        total: meta.total,
                      },
                      onPageChange: setPage,
                    }
                  : undefined
              }
            />
          </div>

          <div className={commercialDetailPanelClass}>
            {selectedComparisonId && selectedComparison ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold">
                      {selectedComparison.title ?? "Detalhe do comparativo"}
                    </h3>
                    <p className="mt-1 text-xs text-[#5C6578]">
                      Atualizado {formatSubmissionDate(selectedComparison.updatedAt)}
                    </p>
                  </div>
                  <StatusPill
                    tone={WORKFLOW_TONE[selectedComparison.workflowStatus]}
                    variant="soft"
                    size="xs"
                  >
                    {quoteWorkflowLabel(selectedComparison.workflowStatus)}
                  </StatusPill>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <CommercialDetailField label="Lead">
                    {selectedComparison.lead ? (
                      <Link
                        href={`/leads?lead=${selectedComparison.lead.id}`}
                        className="text-primary underline-offset-2 hover:underline"
                      >
                        {selectedComparison.lead.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </CommercialDetailField>
                  <CommercialDetailField label="Negócio">
                    {selectedComparison.deal ? (
                      <Link
                        href={`/crm/negocios?deal=${selectedComparison.deal.id}`}
                        className="text-primary underline-offset-2 hover:underline"
                      >
                        {selectedComparison.deal.title}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </CommercialDetailField>
                  <CommercialDetailField label="Cliente">
                    {selectedComparison.customer?.name ?? "—"}
                  </CommercialDetailField>
                  <CommercialDetailField label="Propostas">
                    <Link
                      href={`/propostas?leadId=${selectedComparison.leadId ?? ""}&returnTo=${encodeURIComponent("/cotacoes")}`}
                      className="text-primary underline-offset-2 hover:underline"
                    >
                      {proposalCount} vinculada(s)
                    </Link>
                  </CommercialDetailField>
                </dl>

                <div className="space-y-2 border-t border-[#D6CFC4] pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6578]">
                    Comparativo por seguradora
                  </p>
                  <QuoteComparisonTable
                    lines={selectedComparison.quotes}
                    loading={detailQuery.isLoading}
                    error={detailQuery.error}
                    onRetry={() => void detailQuery.refetch()}
                    highlightLowestPremium
                  />
                </div>
              </>
            ) : (
              <p className="m-auto max-w-xs text-center text-sm text-[#5C6578]">
                Selecione um comparativo na lista para ver linhas, valores e
                vínculos.
              </p>
            )}
          </div>
        </div>
      </ContentContainer>
    </PageContainer>
  )
}
