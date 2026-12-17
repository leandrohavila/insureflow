"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, ClipboardList, Filter } from "lucide-react"

import { crmFilterCardClass } from "@/components/crm/crm-controls"
import { CrmPageHeader } from "@/components/crm/crm-page-header"
import { commercialTableWrapClass } from "@/components/crm/commercial-light-shell"
import { StatusPill } from "@/components/crm/primitives"
import { formSelectClassName } from "@/components/design-system/forms"
import { QuestionnaireNavTabs } from "@/components/questionnaires/questionnaire-nav-tabs"
import { QuestionnaireSubmissionDetailSheet } from "@/components/questionnaires/questionnaire-submission-detail-sheet"
import {
  formatSubmissionDate,
  submissionResponsible,
} from "@/components/questionnaires/questionnaire-answer-utils"
import {
  questionnaireOriginLabels,
  questionnaireStatusLabels,
  questionnaireStatusTone,
} from "@/components/questionnaires/questionnaire-submission-constants"
import { DataTable, type DataTableColumn } from "@/components/shared"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  QUESTIONNAIRE_ORIGINS,
  QUESTIONNAIRE_SUBMISSION_STATUSES,
  useQuestionnaireSubmissions,
  useQuestionnaireTemplates,
  type QuestionnaireOrigin,
  type QuestionnaireSubmission,
  type QuestionnaireSubmissionListFilters,
  type QuestionnaireSubmissionStatus,
} from "@/lib/data-access/modules/questionnaires"
import { easeOut } from "@/lib/motion"
import {
  navigateBackToCrm,
  parseQuestionnaireCrmContext,
  resolveCrmBackLabel,
} from "@/lib/questionnaires/questionnaire-crm-navigation"
import { questionnaireBranchLabel } from "@/lib/questionnaires/lead-questionnaire-summary"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

export function QuestionnaireSubmissionsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTemplateId = searchParams.get("templateId") ?? ""
  const initialDealId = searchParams.get("dealId") ?? ""
  const initialLeadId = searchParams.get("leadId") ?? ""
  const crmContext = useMemo(
    () => parseQuestionnaireCrmContext(searchParams),
    [searchParams],
  )

  const handleBackToCrm = useCallback(() => {
    if (!crmContext) return
    navigateBackToCrm(router, crmContext.returnTo)
  }, [crmContext, router])

  const [status, setStatus] = useState<QuestionnaireSubmissionStatus | "all">(
    "all",
  )
  const [origin, setOrigin] = useState<QuestionnaireOrigin | "all">("all")
  const [templateId, setTemplateId] = useState(initialTemplateId)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [page, setPage] = useState(1)
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(
    null,
  )
  const reduce = useReducedMotion()

  const templatesQuery = useQuestionnaireTemplates({ page: 1, limit: 100 })
  const templates = templatesQuery.data?.data ?? []

  const filters = useMemo<QuestionnaireSubmissionListFilters>(
    () => ({
      status,
      origin,
      templateId: templateId || undefined,
      dealId: initialDealId || undefined,
      leadId: initialLeadId || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [
      dateFrom,
      dateTo,
      initialDealId,
      initialLeadId,
      origin,
      page,
      status,
      templateId,
    ],
  )

  const submissionsQuery = useQuestionnaireSubmissions(filters)
  const submissions = submissionsQuery.data?.data ?? []
  const meta = submissionsQuery.data?.meta

  useEffect(() => {
    setPage(1)
  }, [dateFrom, dateTo, origin, status, templateId])

  useEffect(() => {
    if (initialTemplateId) setTemplateId(initialTemplateId)
  }, [initialTemplateId])

  const columns = useMemo<DataTableColumn<QuestionnaireSubmission>[]>(
    () => [
      {
        key: "lead",
        header: "Lead",
        render: (row) => (
          <div className="min-w-0">
            <p className="truncate font-medium tracking-tight text-[var(--commercial-ink)]">
              {row.lead?.name ?? "Sem lead"}
            </p>
            <p className="text-[11px] text-[var(--commercial-muted)]">
              {questionnaireFillMode(row)}
            </p>
          </div>
        ),
      },
      {
        key: "template",
        header: "Questionário",
        hideOnMobile: true,
        render: (row) => {
          const version =
            row.templateVersion?.versionNumber ?? row.template?.version
          const product = questionnaireBranchLabel(row.branch)
          return (
            <div className="min-w-0">
              <p className="truncate text-sm text-[var(--commercial-ink)]">
                {row.template?.name ?? "—"}
              </p>
              <p className="text-[11px] text-[var(--commercial-muted)]">
                {[product, version != null ? `v${version}` : null]
                  .filter(Boolean)
                  .join(" · ") || "Versão histórica preservada"}
              </p>
            </div>
          )
        },
      },
      {
        key: "origin",
        header: "Origem",
        hideOnMobile: true,
        render: (row) => (
          <span className="text-xs text-[var(--commercial-muted)]">
            {questionnaireOriginLabels[row.origin] ?? row.origin}
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (row) => (
          <StatusPill tone={questionnaireStatusTone[row.status]} size="sm">
            {questionnaireStatusLabels[row.status]}
          </StatusPill>
        ),
      },
      {
        key: "date",
        header: "Envio",
        hideOnMobile: true,
        render: (row) => (
          <span className="text-xs text-[var(--commercial-muted)]">
            {formatSubmissionDate(row.submittedAt ?? row.completedAt ?? row.updatedAt)}
          </span>
        ),
      },
      {
        key: "owner",
        header: "Responsável",
        hideOnMobile: true,
        render: (row) => (
          <span className="text-xs text-[var(--commercial-muted)]">
            {submissionResponsible(row.lead?.assignedTo)}
          </span>
        ),
      },
    ],
    [],
  )

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: easeOut }}
      className="avila-crm-canvas flex flex-1 flex-col gap-6 px-5 py-6 text-[var(--commercial-ink)] sm:px-6 md:gap-8 md:px-8 md:py-8 xl:px-10 xl:py-10"
    >
      {crmContext ? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: easeOut }}
          className="flex flex-col gap-3"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 w-fit gap-2 px-2 text-[var(--commercial-muted)] hover:text-[var(--commercial-ink)]"
            onClick={handleBackToCrm}
          >
            <ArrowLeft className="size-4" />
            {resolveCrmBackLabel(crmContext)}
          </Button>
          {crmContext.dealName ? (
            <p className="text-sm text-[var(--commercial-muted)]">
              Visualizando questionários do negócio{" "}
              <span className="font-medium text-[var(--commercial-ink)]">
                {crmContext.dealName}
              </span>
            </p>
          ) : null}
        </motion.div>
      ) : null}

      <CrmPageHeader
        badge="Questionários"
        title="Respostas"
        description="Consulte submissões por Lead, questionário, origem e versão histórica (templateVersionId)."
      >
        <QuestionnaireNavTabs />
      </CrmPageHeader>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.35, ease: easeOut }}
        className={cn(crmFilterCardClass, "flex flex-col gap-3")}
      >
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--commercial-muted)]">
          <Filter className="size-3.5" strokeWidth={1.5} />
          Filtros
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as QuestionnaireSubmissionStatus | "all")
            }
            className={cn(formSelectClassName, "h-10")}
            aria-label="Status"
          >
            <option value="all">Todos os status</option>
            {QUESTIONNAIRE_SUBMISSION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {questionnaireStatusLabels[item]}
              </option>
            ))}
          </select>
          <select
            value={templateId}
            onChange={(event) => setTemplateId(event.target.value)}
            className={cn(formSelectClassName, "h-10")}
            aria-label="Questionário"
          >
            <option value="">Todos os questionários</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} v{template.version}
              </option>
            ))}
          </select>
          <select
            value={origin}
            onChange={(event) =>
              setOrigin(event.target.value as QuestionnaireOrigin | "all")
            }
            className={cn(formSelectClassName, "h-10")}
            aria-label="Origem"
          >
            <option value="all">Todas as origens</option>
            {QUESTIONNAIRE_ORIGINS.map((item) => (
              <option key={item} value={item}>
                {questionnaireOriginLabels[item]}
              </option>
            ))}
          </select>
          <Input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className="h-10"
            aria-label="Data inicial"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className="h-10"
            aria-label="Data final"
          />
        </div>
        {initialDealId || initialLeadId ? (
          <p className="text-xs text-[var(--commercial-muted)]">
            Filtro ativo:{" "}
            {initialDealId
              ? crmContext?.dealName
                ? `negócio ${crmContext.dealName}`
                : `negócio ${initialDealId}`
              : null}
            {initialDealId && initialLeadId ? " · " : null}
            {initialLeadId ? `lead ${initialLeadId}` : null}
          </p>
        ) : null}
      </motion.div>

      <div className={commercialTableWrapClass}>
        <DataTable
          data={submissions}
          columns={columns}
          getRowId={(row) => row.id}
          loading={submissionsQuery.isLoading}
          loadingLabel="Carregando respostas…"
          error={submissionsQuery.isError ? submissionsQuery.error : null}
          errorTitle="Não foi possível carregar as respostas."
          onRetry={() => submissionsQuery.refetch()}
          emptyIcon={ClipboardList}
          emptyTitle="Nenhuma resposta encontrada"
          emptyDescription="Ajuste os filtros ou compartilhe um questionário para receber respostas."
          onRowClick={(row) => setSelectedSubmissionId(row.id)}
          pagination={{
            meta: {
              page: meta?.page ?? page,
              totalPages: meta?.totalPages ?? 1,
              total: meta?.total,
            },
            onPageChange: setPage,
          }}
          title="Todas as respostas"
          subtitle={`${meta?.total ?? submissions.length} submissões registradas`}
        />
      </div>

      <QuestionnaireSubmissionDetailSheet
        submissionId={selectedSubmissionId}
        open={selectedSubmissionId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedSubmissionId(null)
        }}
      />
    </motion.div>
  )
}

function questionnaireFillMode(row: QuestionnaireSubmission) {
  return row.mode === "EXTERNAL" ? "Preenchimento do cliente" : "Preenchimento interno"
}
