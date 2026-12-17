"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileDown,
  FileText,
  Loader2,
  Send,
  TimerOff,
} from "lucide-react"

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
import { StatusPill } from "@/components/crm/primitives"
import {
  PROPOSAL_STATUS_TONE,
  proposalStatusLabel,
} from "@/components/quotes/quote-status-labels"
import {
  ContentContainer,
  DataTable,
  PageContainer,
  type DataTableColumn,
} from "@/components/design-system"
import { dsContentLayoutVariant } from "@/lib/design-system"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatSubmissionDate } from "@/components/questionnaires/questionnaire-answer-utils"
import {
  getProposalPdfDownloadUrl,
  useGenerateProposalPdf,
  useMarkProposalExpired,
  useMarkProposalSent,
  useMarkProposalViewed,
  useProposals,
  useUpdateProposal,
  type ProposalListFilters,
  type ProposalListItem,
  type ProposalStatus,
  PROPOSAL_STATUSES,
} from "@/lib/data-access/modules/quotes"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

function entityLabel(proposal: ProposalListItem) {
  return (
    proposal.customer?.name ??
    proposal.lead?.name ??
    proposal.deal?.title ??
    "—"
  )
}

export function ProposalsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialLeadId = searchParams.get("leadId") ?? ""
  const initialDealId = searchParams.get("dealId") ?? ""
  const initialCustomerId = searchParams.get("customerId") ?? ""
  const returnTo = searchParams.get("returnTo")?.trim() || null

  const [status, setStatus] = useState<ProposalStatus | "all">("all")
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filters = useMemo<ProposalListFilters>(
    () => ({
      status,
      leadId: initialLeadId || undefined,
      dealId: initialDealId || undefined,
      customerId: initialCustomerId || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [initialCustomerId, initialDealId, initialLeadId, page, status],
  )

  const listQuery = useProposals(filters)
  const proposals = listQuery.data?.data ?? []
  const selected =
    proposals.find((item) => item.id === selectedId) ?? proposals[0] ?? null

  const generatePdf = useGenerateProposalPdf()
  const markSent = useMarkProposalSent()
  const markViewed = useMarkProposalViewed()
  const markExpired = useMarkProposalExpired()
  const updateProposal = useUpdateProposal()

  const isBusy =
    generatePdf.isPending ||
    markSent.isPending ||
    markViewed.isPending ||
    markExpired.isPending ||
    updateProposal.isPending

  const columns = useMemo<DataTableColumn<ProposalListItem>[]>(
    () => [
      {
        key: "title",
        header: "Proposta",
        render: (row) => row.title ?? "Proposta comercial",
      },
      {
        key: "entity",
        header: "Cliente / Lead",
        hideOnMobile: true,
        render: (row) => entityLabel(row),
      },
      {
        key: "insurer",
        header: "Seguradora",
        hideOnMobile: true,
        render: (row) => row.quote?.insurer ?? "—",
      },
      {
        key: "status",
        header: "Status",
        render: (row) => (
          <StatusPill
            tone={PROPOSAL_STATUS_TONE[row.status]}
            variant="soft"
            size="xs"
          >
            {proposalStatusLabel(row.status)}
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

  const meta = listQuery.data?.meta
  const withPdf = proposals.filter((item) => item.hasPdf).length

  return (
    <PageContainer className={commercialPageClass}>
      <ContentContainer variant={dsContentLayoutVariant.quotations}>
        <CrmPageHeader
          badge="Comercial"
          title="Centro de Propostas"
          description="Gestão do ciclo comercial — PDF, envio, visualização, aceite e expiração."
        >
          {returnTo ? (
            <Link
              href={returnTo}
              className={cn(buttonVariants({ variant: "crmSecondary" }))}
            >
              <ArrowLeft className="size-3.5" />
              Voltar
            </Link>
          ) : null}
        </CrmPageHeader>

        <CommercialMetricStrip
          className="mb-4"
          loading={listQuery.isLoading && !meta}
          metrics={[
            { key: "total", label: "Propostas", value: meta?.total ?? 0 },
            {
              key: "pdf",
              label: "Com PDF (página)",
              value: withPdf,
              tone: "info",
            },
            {
              key: "status",
              label: "Filtro ativo",
              value: status === "all" ? "Todas" : proposalStatusLabel(status),
            },
          ]}
        />

        <div className={cn(commercialFilterCardClass, "mb-4")}>
          <CrmFilterGroup label="Status da proposta">
            <CrmFilterChip
              pressed={status === "all"}
              onClick={() => {
                setStatus("all")
                setPage(1)
              }}
            >
              Todas
            </CrmFilterChip>
            {PROPOSAL_STATUSES.map((item) => (
              <CrmFilterChip
                key={item}
                pressed={status === item}
                onClick={() => {
                  setStatus(item)
                  setPage(1)
                }}
              >
                {proposalStatusLabel(item)}
              </CrmFilterChip>
            ))}
          </CrmFilterGroup>
        </div>

        <div className={commercialSplitLayoutClass}>
          <div className={commercialTableWrapClass}>
            <DataTable
              columns={columns}
              data={proposals}
              loading={listQuery.isLoading}
              error={listQuery.error}
              errorTitle="Não foi possível carregar propostas."
              onRetry={() => void listQuery.refetch()}
              getRowId={(row) => row.id}
              onRowClick={(row) => setSelectedId(row.id)}
              pagination={{
                meta: {
                  page,
                  totalPages: listQuery.data?.meta.totalPages ?? 1,
                  total: listQuery.data?.meta.total,
                },
                onPageChange: setPage,
              }}
              emptyTitle="Nenhum registro encontrado"
              emptyDescription="Gere propostas a partir de um comparativo de cotações."
            />
          </div>

          <div className={commercialDetailPanelClass}>
            {selected ? (
              <ProposalDetailPanel
                proposal={selected}
                busy={isBusy}
                onGeneratePdf={() =>
                  generatePdf.mutate({
                    comparisonId: selected.comparisonId,
                    proposalId: selected.id,
                  })
                }
                onDownloadPdf={() => {
                  if (!selected.hasPdf) return
                  window.open(
                    getProposalPdfDownloadUrl(
                      selected.comparisonId,
                      selected.id,
                    ),
                    "_blank",
                  )
                }}
                onSend={() =>
                  markSent.mutate({
                    comparisonId: selected.comparisonId,
                    proposalId: selected.id,
                  })
                }
                onView={() =>
                  markViewed.mutate({
                    comparisonId: selected.comparisonId,
                    proposalId: selected.id,
                  })
                }
                onAccept={() =>
                  updateProposal.mutate({
                    comparisonId: selected.comparisonId,
                    proposalId: selected.id,
                    input: { status: "accepted" },
                  })
                }
                onReject={() =>
                  updateProposal.mutate({
                    comparisonId: selected.comparisonId,
                    proposalId: selected.id,
                    input: { status: "rejected" },
                  })
                }
                onExpire={() =>
                  markExpired.mutate({
                    comparisonId: selected.comparisonId,
                    proposalId: selected.id,
                  })
                }
                onOpenComparison={() =>
                  router.push(
                    `/cotacoes?comparisonId=${selected.comparisonId}&returnTo=${encodeURIComponent("/propostas")}`,
                  )
                }
              />
            ) : (
              <p className="m-auto text-center text-sm text-[#5C6578]">
                Selecione uma proposta para ver detalhes e ações.
              </p>
            )}
          </div>
        </div>
      </ContentContainer>
    </PageContainer>
  )
}

type ProposalDetailPanelProps = {
  proposal: ProposalListItem
  busy: boolean
  onGeneratePdf: () => void
  onDownloadPdf: () => void
  onSend: () => void
  onView: () => void
  onAccept: () => void
  onReject: () => void
  onExpire: () => void
  onOpenComparison: () => void
}

function proposalTimeline(proposal: ProposalListItem) {
  return [
    { label: "Criada", at: proposal.createdAt },
    { label: "PDF gerado", at: proposal.pdfGeneratedAt },
    { label: "Enviada", at: proposal.sentAt },
    { label: "Visualizada", at: proposal.viewedAt },
    { label: "Respondida", at: proposal.respondedAt },
    { label: "Expirada", at: proposal.expiredAt },
    { label: "Atualizada", at: proposal.updatedAt },
  ].filter((item) => Boolean(item.at))
}

function ProposalDetailPanel({
  proposal,
  busy,
  onGeneratePdf,
  onDownloadPdf,
  onSend,
  onView,
  onAccept,
  onReject,
  onExpire,
  onOpenComparison,
}: ProposalDetailPanelProps) {
  const timeline = proposalTimeline(proposal)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-[#10294B]">
            {proposal.title ?? "Proposta comercial"}
          </h3>
          <p className="mt-1 text-sm text-[#5C6578]">{entityLabel(proposal)}</p>
        </div>
        <StatusPill
          tone={PROPOSAL_STATUS_TONE[proposal.status]}
          variant="soft"
          size="sm"
        >
          {proposalStatusLabel(proposal.status)}
        </StatusPill>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <CommercialDetailField label="Valor">
          {proposal.value != null
            ? proposal.value.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })
            : "—"}
        </CommercialDetailField>
        <CommercialDetailField label="Seguradora">
          {proposal.quote?.insurer ?? "—"}
        </CommercialDetailField>
        <CommercialDetailField label="PDF">
          {proposal.hasPdf ? `v${proposal.pdfVersion}` : "Não gerado"}
        </CommercialDetailField>
        <CommercialDetailField label="Validade">
          {formatSubmissionDate(proposal.expiresAt)}
        </CommercialDetailField>
      </dl>

      <div className="space-y-2 rounded-lg border border-[#D6CFC4] bg-[#FBF6EF] px-3 py-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6578]">
          Histórico de movimentações
        </p>
        <ul className="space-y-1.5">
          {timeline.map((item) => (
            <li
              key={`${item.label}-${item.at}`}
              className="flex items-center justify-between gap-2 text-xs text-[#10294B]"
            >
              <span>{item.label}</span>
              <span className="tabular-nums text-[#5C6578]">
                {formatSubmissionDate(item.at)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2 rounded-lg border border-dashed border-[#D6CFC4] px-3 py-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6578]">
          Documentos
        </p>
        {proposal.signatureProvider ? (
          <p className="text-sm text-[#10294B]">
            Assinatura eletrônica: {proposal.signatureStatus ?? "pendente"} (
            {proposal.signatureProvider})
          </p>
        ) : (
          <p className="text-sm text-[#5C6578]">
            Assinatura eletrônica: integração com provedor é etapa futura. PDF
            profissional disponível via geração no sistema.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-[var(--if-layout-button-gap)]">
        <Button
          type="button"
          variant="info"
          className="h-9 justify-start"
          disabled={busy}
          onClick={onGeneratePdf}
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <FileText className="size-3.5" />
          )}
          Gerar PDF profissional
        </Button>
        <Button
          type="button"
          variant="crmSecondary"
          className="h-9 justify-start"
          disabled={!proposal.hasPdf}
          onClick={onDownloadPdf}
        >
          <FileDown className="size-3.5" />
          Baixar PDF
        </Button>
        <Button
          type="button"
          variant="info"
          className="h-9 justify-start"
          disabled={busy || proposal.status !== "draft"}
          onClick={onSend}
        >
          <Send className="size-3.5" />
          Marcar como enviada
        </Button>
        <Button
          type="button"
          variant="info"
          className="h-9 justify-start"
          disabled={
            busy ||
            (proposal.status !== "sent" && proposal.status !== "viewed")
          }
          onClick={onView}
        >
          <Eye className="size-3.5" />
          Registrar visualização
        </Button>
        <Button
          type="button"
          variant="success"
          className="h-9 justify-start"
          disabled={busy || proposal.status === "accepted"}
          onClick={onAccept}
        >
          <CheckCircle2 className="size-3.5" />
          Aceitar proposta
        </Button>
        <Button
          type="button"
          variant="danger"
          className="h-9 justify-start"
          disabled={busy || proposal.status === "rejected"}
          onClick={onReject}
        >
          Recusar proposta
        </Button>
        <Button
          type="button"
          variant="warning"
          className="h-9 justify-start"
          disabled={
            busy ||
            proposal.status === "accepted" ||
            proposal.status === "rejected" ||
            proposal.status === "expired"
          }
          onClick={onExpire}
        >
          <TimerOff className="size-3.5" />
          Marcar como expirada
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="h-9 justify-start"
          onClick={onOpenComparison}
        >
          Abrir comparativo de cotações
        </Button>
      </div>
    </div>
  )
}
