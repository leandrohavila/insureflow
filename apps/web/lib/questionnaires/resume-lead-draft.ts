import type { QuestionnaireSubmission } from "@/lib/data-access/modules/questionnaires"
import { questionnaireCanContinue } from "@/lib/questionnaires/lead-questionnaire-summary"

export type LeadDraftCandidate = {
  id: string
  templateId: string
  status: string
  updatedAt: string
  branch?: string | null
}

const INTELLIGENT_BRANCHES = new Set(["auto", "residencial", "empresarial"])

export function isIntelligentQuestionnaireBranch(
  branch?: string | null,
): branch is "auto" | "residencial" | "empresarial" {
  return Boolean(branch && INTELLIGENT_BRANCHES.has(branch))
}

function draftTimestamp(value: string) {
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

/** Escolhe o rascunho mais recente que ainda pode ser retomado. */
export function selectLeadDraftToResume<T extends LeadDraftCandidate>(
  submissions: readonly T[],
): T | null {
  const drafts = submissions.filter((item) => item.status === "draft")
  const pool =
    drafts.length > 0
      ? drafts
      : submissions.filter((item) => questionnaireCanContinue(item.status))

  if (pool.length === 0) return null

  return [...pool].sort(
    (left, right) => draftTimestamp(right.updatedAt) - draftTimestamp(left.updatedAt),
  )[0] ?? null
}

export function submissionBelongsToLead(
  submission: Pick<QuestionnaireSubmission, "leadId" | "lead">,
  leadId: string,
) {
  const ownerId = submission.leadId ?? submission.lead?.id ?? null
  return ownerId === leadId
}

function branchFromDefinition(definition: unknown) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
    return null
  }
  const branch = (definition as { branch?: unknown }).branch
  return typeof branch === "string" ? branch : null
}

/** O ramo inteligente pode estar na submissão, no template ou na versão publicada. */
export function resolveSubmissionBranch(
  submission: Pick<
    QuestionnaireSubmission,
    "branch" | "template" | "templateVersion"
  >,
) {
  const candidates = [
    submission.branch,
    submission.template?.branch,
    branchFromDefinition(submission.templateVersion?.definition),
  ]
  return candidates.find((branch) => isIntelligentQuestionnaireBranch(branch)) ?? null
}
