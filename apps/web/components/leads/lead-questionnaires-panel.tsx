"use client"

import { useState } from "react"
import { ClipboardList, Share2 } from "lucide-react"

import { usePermission } from "@/components/auth/session-provider"
import { StatusPill } from "@/components/crm/primitives"
import { Button } from "@/components/ui/button"
import { QuestionnaireShareDialog } from "@/components/questionnaires/questionnaire-share-dialog"
import {
  questionnaireStatusLabels,
  questionnaireStatusTone,
} from "@/components/questionnaires/questionnaire-submission-constants"
import { getErrorMessage } from "@/lib/data-access"
import { useLeadQuestionnaireSubmissions } from "@/lib/data-access/modules/questionnaires"
import type { QuestionnaireSubmission } from "@/lib/data-access/modules/questionnaires"
import { formatLeadDetailDate } from "@/lib/leads/lead-detail-view"
import {
  questionnaireBranchLabel,
  questionnaireCanContinue,
  questionnaireCanReview,
  questionnaireFillOriginLabel,
} from "@/lib/questionnaires/lead-questionnaire-summary"

type LeadQuestionnairesPanelProps = {
  leadId: string
  onStart?: () => void
  onContinue?: (submission: QuestionnaireSubmission) => void
  onView?: (submissionId: string) => void
  /** Abre o compartilhamento inteligente E11 (novo link). */
  onShareNew?: () => void
}

function submissionMeta(submission: QuestionnaireSubmission) {
  const version =
    submission.templateVersion?.versionNumber ?? submission.template?.version
  const created = formatLeadDetailDate(submission.createdAt)
  const completed = formatLeadDetailDate(submission.completedAt)
  return [
    questionnaireBranchLabel(submission.branch),
    questionnaireFillOriginLabel(submission.mode),
    version ? `Versão ${version}` : null,
    created ? `Criado em ${created}` : null,
    completed ? `Concluído em ${completed}` : null,
    clientProgress(submission),
  ]
    .filter(Boolean)
    .join(" · ")
}

function clientProgress(submission: QuestionnaireSubmission) {
  if (submission.mode === "EXTERNAL" && submission.status === "completed") {
    return "Cliente concluiu pelo link"
  }
  if (submission.mode === "EXTERNAL" && submission.status === "in_progress") {
    return "Cliente iniciou o preenchimento"
  }
  if (submission.status === "pending_client") return "Link aguardando o cliente"
  return null
}

export function LeadQuestionnairesPanel({
  leadId,
  onStart,
  onContinue,
  onView,
  onShareNew,
}: LeadQuestionnairesPanelProps) {
  const canView = usePermission("questionnaires:view")
  const canFill = usePermission("questionnaires:manage")
  const [shareSubmission, setShareSubmission] =
    useState<QuestionnaireSubmission | null>(null)
  const query = useLeadQuestionnaireSubmissions(leadId, {
    limit: 20,
    enabled: canView,
    refetchInterval: canView ? 30_000 : false,
  })

  if (!canView) {
    return (
      <p className="text-sm text-[var(--commercial-muted)]">
        Você não tem permissão para consultar os questionários deste lead.
      </p>
    )
  }

  if (query.isLoading) {
    return (
      <p className="text-sm text-[var(--commercial-muted)]">
        Carregando questionários…
      </p>
    )
  }

  if (query.isError) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-destructive">
          {getErrorMessage(
            query.error,
            "Não foi possível carregar os questionários.",
          )}
        </p>
        <Button
          type="button"
          size="sm"
          variant="crmSecondary"
          onClick={() => query.refetch()}
        >
          Tentar novamente
        </Button>
      </div>
    )
  }

  const submissions = query.data?.data ?? []
  const total = query.data?.meta.total ?? submissions.length

  return (
    <div className="flex flex-col gap-3">
      {canFill ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {onStart ? (
            <Button
              type="button"
              variant="crmPrimary"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={onStart}
            >
              <ClipboardList className="size-3.5" />
              Preencher internamente
            </Button>
          ) : null}
          {onShareNew ? (
            <Button
              type="button"
              variant="crmSecondary"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={onShareNew}
            >
              <Share2 className="size-3.5" />
              Compartilhar link
            </Button>
          ) : null}
        </div>
      ) : null}

      {submissions.length === 0 ? (
        <p className="text-sm text-[var(--commercial-muted)]">
          Nenhuma resposta associada a este lead.
        </p>
      ) : (
        submissions.map((submission) => {
          const label =
            questionnaireStatusLabels[submission.status] ?? submission.status
          return (
            <article
              key={submission.id}
              className="rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] px-3! py-2.5! shadow-[var(--commercial-shadow)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-[var(--commercial-ink)]">
                  {submission.template?.name ?? "Questionário"}
                </p>
                <StatusPill
                  tone={questionnaireStatusTone[submission.status] ?? "neutral"}
                  size="sm"
                >
                  {label}
                </StatusPill>
              </div>
              <p className="mt-1 text-xs text-[var(--commercial-muted)]">
                {submissionMeta(submission)}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {canFill &&
                onContinue &&
                questionnaireCanContinue(submission.status) ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="crmPrimary"
                    onClick={() => onContinue(submission)}
                  >
                    Continuar preenchimento
                  </Button>
                ) : null}
                {onView && questionnaireCanReview(submission.status) ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="crmSecondary"
                    onClick={() => onView(submission.id)}
                  >
                    Consultar respostas
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="crmSecondary"
                  onClick={() => setShareSubmission(submission)}
                >
                  Link desta submissão
                </Button>
              </div>
            </article>
          )
        })
      )}

      <QuestionnaireShareDialog
        submission={shareSubmission}
        canManage={canFill}
        onOpenChange={(open) => {
          if (!open) setShareSubmission(null)
        }}
      />

      {total > submissions.length ? (
        <p className="text-xs text-[var(--commercial-muted)]">
          Mostrando os {submissions.length} questionários mais recentes de{" "}
          {total}.
        </p>
      ) : null}
    </div>
  )
}
