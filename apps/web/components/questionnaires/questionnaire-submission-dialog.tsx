"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { CloudOff, Loader2 } from "lucide-react"

import { QuestionnaireAnswerField } from "@/components/questionnaires/questionnaire-answer-field"
import { ActionToast } from "@/components/shared"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  useCreateQuestionnaireSubmission,
  useQuestionnaireFields,
  useQuestionnaireTemplateSuggestions,
  useUpdateQuestionnaireSubmission,
  type JsonObject,
  type QuestionnaireField,
} from "@/lib/data-access/modules/questionnaires"
import {
  focusFirstFieldError,
  questionnaireCompletionPercent,
} from "@/lib/questionnaires/questionnaire-form-state"
import {
  buildSubmitAnswers,
  getFieldSettings,
  isEmptyAnswer,
  parseQuestionnaireSubmissionErrors,
  validateQuestionnaireAnswersForFinalize,
  type QuestionnaireFieldErrors,
} from "@/lib/questionnaires/questionnaire-field-validation"
import {
  useQuestionnaireDraftAutosave,
  type QuestionnaireDraftSaveStatus,
} from "@/lib/questionnaires/use-questionnaire-draft-autosave"
import { prefillLeadAnswers, type LeadAnswerSource } from "@/lib/questionnaires/lead-answer-prefill"
import { cn } from "@/lib/utils"

type QuestionnaireSubmissionDialogProps = {
  open: boolean
  leadId: string | null
  leadName?: string | null
  lead?: LeadAnswerSource | null
  resumeSubmissionId?: string | null
  resumeTemplateId?: string | null
  onOpenChange: (open: boolean) => void
}

const DEFAULT_SECTION = "Geral"

function groupFieldsBySection(fields: QuestionnaireField[]) {
  const groups: Array<{ section: string; fields: QuestionnaireField[] }> = []
  for (const field of fields) {
    const section = getFieldSettings(field).section?.trim() || DEFAULT_SECTION
    const group = groups.find((item) => item.section === section)
    if (group) {
      group.fields.push(field)
    } else {
      groups.push({ section, fields: [field] })
    }
  }
  return groups
}

function formatSavedTime(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

function DraftSaveIndicatorSlot({
  status,
  lastSavedAt,
  detail,
}: {
  status: QuestionnaireDraftSaveStatus
  lastSavedAt: Date | null
  detail?: string | null
}) {
  let content: React.ReactNode = (
    <span className="invisible select-none" aria-hidden>
      Rascunho
    </span>
  )

  if (status === "saving") {
    content = (
      <span className="inline-flex items-center gap-1.5">
        <Loader2 className="size-3 shrink-0 animate-spin" />
        Salvando rascunho…
      </span>
    )
  } else if (status === "error") {
    content = (
      <span className="inline-flex items-center gap-1.5 text-[#8a5a12]">
        <CloudOff className="size-3 shrink-0" />
        {detail ?? "As respostas não foram salvas. Falha ao sincronizar com o servidor."}
      </span>
    )
  } else if (status === "saved" && lastSavedAt) {
    content = <>Rascunho salvo às {formatSavedTime(lastSavedAt)}</>
  }

  return (
    <div
      aria-live="polite"
      className="min-h-5 min-w-0 text-xs text-[var(--commercial-muted)] sm:min-w-[14rem]"
    >
      {content}
    </div>
  )
}

function QuestionnaireDialogFooter({
  status,
  lastSavedAt,
  saveDetail,
  isBusy,
  canFinalize,
  leadId,
  templateId,
  isFinalizing,
  onCancel,
  onSaveDraft,
}: {
  status: QuestionnaireDraftSaveStatus
  lastSavedAt: Date | null
  saveDetail?: string | null
  isBusy: boolean
  canFinalize: boolean
  leadId: string | null
  templateId: string
  isFinalizing: boolean
  onCancel: () => void
  onSaveDraft: () => void
}) {
  return (
    <div
      role="group"
      aria-label="Ações do questionário"
      className="grid shrink-0 grid-cols-1 gap-3 border-t border-[var(--commercial-border)] bg-[var(--commercial-card)] px-5 py-4 sm:grid-cols-[minmax(14rem,1fr)_auto] sm:items-center sm:px-6"
    >
      <DraftSaveIndicatorSlot
        status={status}
        lastSavedAt={lastSavedAt}
        detail={saveDetail}
      />
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="outline" disabled={isBusy} onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={isBusy || !leadId || !templateId}
          onClick={onSaveDraft}
        >
          Salvar rascunho
        </Button>
        <Button type="submit" variant="save" disabled={!canFinalize || isBusy}>
          {isFinalizing ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Finalizando…
            </>
          ) : (
            "Finalizar questionário"
          )}
        </Button>
      </div>
    </div>
  )
}

function SectionHeader({ section }: { section: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-px flex-1 bg-[var(--commercial-border)]" />
      <span className="text-xs font-semibold tracking-wide text-[var(--commercial-muted)] uppercase">
        {section}
      </span>
      <span className="h-px flex-1 bg-[var(--commercial-border)]" />
    </div>
  )
}

function CompletionProgress({ percent }: { percent: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--avila-navy-900)]/10">
      <div
        className={cn(
          "h-full rounded-full transition-all duration-300",
          percent === 100 ? "bg-emerald-500" : "bg-primary",
        )}
        style={{ width: `${percent}%` }}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progresso dos campos obrigatórios"
      />
    </div>
  )
}

export function QuestionnaireSubmissionDialog({
  open,
  leadId,
  leadName,
  lead,
  resumeSubmissionId = null,
  resumeTemplateId = null,
  onOpenChange,
}: QuestionnaireSubmissionDialogProps) {
  const [templateId, setTemplateId] = useState("")
  const [answers, setAnswers] = useState<JsonObject>({})
  const [fieldErrors, setFieldErrors] = useState<QuestionnaireFieldErrors>({})
  const [finalizeAttempted, setFinalizeAttempted] = useState(false)
  const [submitSummary, setSubmitSummary] = useState<string | null>(null)
  const [draftSavedToastOpen, setDraftSavedToastOpen] = useState(false)
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({})
  const scrollRootRef = useRef<HTMLDivElement | null>(null)
  const formInteractionRef = useRef<"idle" | "draft" | "finalize">("idle")

  const suggestionQuery = useQuestionnaireTemplateSuggestions(open ? leadId : null)
  const suggestion = suggestionQuery.data ?? null
  const templates = useMemo(
    () => suggestion?.templates ?? [],
    [suggestion?.templates],
  )
  const selectedTemplate = templates.find((template) => template.id === templateId)
  const fieldsQuery = useQuestionnaireFields(templateId || null)
  const fields = useMemo(() => fieldsQuery.data ?? [], [fieldsQuery.data])
  const createSubmission = useCreateQuestionnaireSubmission()
  const finalizeSubmission = useUpdateQuestionnaireSubmission()

  const orderedFields = useMemo(
    () => [...fields].sort((a, b) => a.order - b.order),
    [fields],
  )
  const fieldGroups = useMemo(
    () => groupFieldsBySection(orderedFields),
    [orderedFields],
  )

  const finalizeValidationErrors = useMemo(
    () =>
      validateQuestionnaireAnswersForFinalize(
        orderedFields,
        answers,
        selectedTemplate?.settings as Record<string, unknown> | undefined,
      ),
    [answers, orderedFields, selectedTemplate?.settings],
  )

  const mergedFinalizeErrors = useMemo(
    () => ({ ...finalizeValidationErrors, ...fieldErrors }),
    [fieldErrors, finalizeValidationErrors],
  )

  const completionPercent = useMemo(
    () => questionnaireCompletionPercent(orderedFields, answers, isEmptyAnswer),
    [answers, orderedFields],
  )

  const hasBlockingFinalizeErrors =
    finalizeAttempted && Object.keys(mergedFinalizeErrors).length > 0

  const canFinalize =
    Boolean(leadId && templateId && fields.length > 0) &&
    !hasBlockingFinalizeErrors &&
    !createSubmission.isPending &&
    !finalizeSubmission.isPending

  const handleHydrate = useCallback((
    hydrated: JsonObject,
    context: { persistedKeys: readonly string[] },
  ) => {
    const persisted = new Set(context.persistedKeys)
    const next = prefillLeadAnswers(orderedFields, hydrated, {
      name: lead?.name ?? leadName,
      email: lead?.email,
      phone: lead?.phone,
      company: lead?.company,
      document: lead?.document,
      documentType: lead?.documentType,
    }, persisted)
    setAnswers(next)
    const materializedKeys = orderedFields
      .filter((field) => !persisted.has(field.key) && next[field.key])
      .map((field) => field.key)
    return { materializedKeys }
  }, [lead, leadName, orderedFields])

  const autosave = useQuestionnaireDraftAutosave({
    open,
    enabled: Boolean(leadId && templateId),
    leadId,
    templateId,
    fields: orderedFields,
    answers,
    resumeSubmissionId,
    onHydrate: handleHydrate,
  })

  function visibleFieldError(key: string) {
    if (!finalizeAttempted) return undefined
    if (fieldErrors[key]) return fieldErrors[key]
    return finalizeValidationErrors[key]
  }

  const resetFinalizeValidationUi = useCallback(() => {
    setFinalizeAttempted(false)
    setFieldErrors({})
    setSubmitSummary(null)
  }, [])

  const appliedLeadRef = useRef<string | null>(null)

  useEffect(() => {
    if (!open) {
      appliedLeadRef.current = null
      return
    }
    resetFinalizeValidationUi()
    formInteractionRef.current = "idle"
  }, [open, resetFinalizeValidationUi])

  useEffect(() => {
    if (!open || !leadId) return
    if (resumeSubmissionId && resumeTemplateId) {
      const resumeKey = `${leadId}:${resumeSubmissionId}`
      if (appliedLeadRef.current === resumeKey) return
      appliedLeadRef.current = resumeKey
      setTemplateId(resumeTemplateId)
      return
    }
    if (!suggestion || suggestion.leadId !== leadId) return
    if (appliedLeadRef.current === leadId) return
    appliedLeadRef.current = leadId
    if (suggestion.match === "unique" && suggestion.suggestedTemplateId) {
      setTemplateId(suggestion.suggestedTemplateId)
      return
    }
    setTemplateId("")
    setAnswers({})
  }, [leadId, open, resumeSubmissionId, resumeTemplateId, suggestion])

  useEffect(() => {
    if (formInteractionRef.current !== "finalize") return
    if (!createSubmission.error && !finalizeSubmission.error) return

    const error = createSubmission.error ?? finalizeSubmission.error
    const parsed = parseQuestionnaireSubmissionErrors(error, orderedFields)
    setFinalizeAttempted(true)
    setFieldErrors(parsed.fieldErrors)
    setSubmitSummary(parsed.summary)
    focusFirstFieldError(
      parsed.fieldErrors,
      fieldRefs.current,
      orderedFields,
      scrollRootRef.current,
    )
  }, [createSubmission.error, finalizeSubmission.error, orderedFields])

  function clearFieldError(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
    setSubmitSummary(null)
  }

  function updateAnswer(key: string, value: unknown) {
    setAnswers((current) => ({ ...current, [key]: value }))
    clearFieldError(key)
  }

  function handleFinalizeValidationFailure(errors: QuestionnaireFieldErrors) {
    setFinalizeAttempted(true)
    setFieldErrors(errors)
    setSubmitSummary("Corrija os campos destacados antes de finalizar.")
    focusFirstFieldError(
      errors,
      fieldRefs.current,
      orderedFields,
      scrollRootRef.current,
    )
  }

  async function handleSaveDraft() {
    if (!leadId || !templateId) return

    formInteractionRef.current = "draft"
    resetFinalizeValidationUi()

    const saved = await autosave.saveDraftNow()
    if (!saved) return

    setDraftSavedToastOpen(true)
    onOpenChange(false)
  }

  async function handleFinalize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!leadId || !templateId) return

    formInteractionRef.current = "finalize"
    setFinalizeAttempted(true)

    const errors = validateQuestionnaireAnswersForFinalize(orderedFields, answers)
    if (Object.keys(errors).length > 0) {
      handleFinalizeValidationFailure(errors)
      return
    }

    setFieldErrors({})
    setSubmitSummary(null)

    const payload = {
      templateId,
      leadId,
      mode: "INTERNAL" as const,
      origin: "INTERNAL" as const,
      status: "submitted" as const,
      answers: buildSubmitAnswers(orderedFields, answers),
      submittedAt: new Date().toISOString(),
    }

    try {
      if (autosave.draftId) {
        await finalizeSubmission.mutateAsync({
          id: autosave.draftId,
          input: payload,
          autosave: false,
        })
      } else {
        await createSubmission.mutateAsync({ ...payload, autosave: false })
      }

      autosave.clearDraft()
      setAnswers({})
      onOpenChange(false)
    } catch {
      // erros tratados pelo efeito de mutation
    }
  }

  const isBusy =
    createSubmission.isPending ||
    finalizeSubmission.isPending ||
    autosave.saveStatus === "saving"

  return (
    <>
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          resetFinalizeValidationUi()
          formInteractionRef.current = "idle"
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="avila-lead-surface flex max-h-[min(90svh,840px)] w-[min(760px,calc(100%-1.5rem))] max-w-none flex-col gap-0 overflow-hidden border border-[var(--border)] bg-[var(--avila-ivory)] p-0 text-[var(--avila-navy-900)] shadow-xl sm:max-w-[760px] [&_fieldset_label]:min-h-9! [&_fieldset_label]:flex-row! [&_fieldset_label]:items-center! [&_fieldset_label]:gap-3! [&_fieldset_label]:px-2! [&_fieldset_label]:py-2! [&_select]:px-3! [&_[data-slot=input]]:px-3! [&_[data-slot=input]]:py-1!">
        <form
          onSubmit={handleFinalize}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <DialogHeader className="shrink-0 gap-1.5 border-b border-[var(--commercial-border)] bg-[var(--commercial-card)] px-5 py-4 pr-12 sm:px-6">
            <DialogTitle className="text-lg font-semibold tracking-tight text-[var(--avila-navy-900)]">
              Preencher questionário
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-[var(--commercial-muted)]">
              Registro interno para {leadName || "lead selecionado"}. Campos
              obrigatórios: {completionPercent}% preenchidos.
            </DialogDescription>
            <div className="pt-2">
              <CompletionProgress percent={completionPercent} />
            </div>
          </DialogHeader>

          <div
            ref={scrollRootRef}
            className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6"
          >
            <label className="gap-2">
              <span className="text-sm font-medium text-[var(--avila-navy-900)]">Template</span>
              <select
                value={templateId}
                onChange={(event) => {
                  setTemplateId(event.target.value)
                  setAnswers({})
                  resetFinalizeValidationUi()
                  formInteractionRef.current = "idle"
                }}
                disabled={suggestionQuery.isLoading || templates.length === 0}
                className="flex h-10 w-full rounded-lg border border-[var(--commercial-border)] bg-white px-3 py-2 text-sm text-[var(--avila-navy-900)] shadow-none outline-none transition-colors focus-visible:border-[var(--avila-navy-900)] focus-visible:ring-[3px] focus-visible:ring-[var(--avila-navy-900)]/20"
              >
                <option value="">
                  {suggestion?.match === "unique"
                    ? "Questionário sugerido"
                    : "Selecione um template"}
                </option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} v{template.version}
                  </option>
                ))}
              </select>
              {suggestion?.match === "unique" ? (
                <p className="text-xs text-[var(--commercial-muted)]">
                  Questionário sugerido para o produto e a unidade deste lead.
                </p>
              ) : null}
              {suggestion?.match === "ambiguous" ? (
                <p className="text-xs text-[#8a5a12]">
                  Há mais de um questionário compatível. Escolha qual preencher.
                </p>
              ) : null}
              {suggestion?.match === "none" ? (
                <p className="text-xs text-[#8a5a12]">
                  {suggestion.reason === "missing_interest"
                    ? "Este lead não tem tipo de seguro definido. Escolha um template explicitamente."
                    : "Nenhum questionário ativo corresponde ao produto deste lead. Escolha um template explicitamente."}
                </p>
              ) : null}
            </label>

            {autosave.isLoadingDraft ? (
              <p className="flex items-center gap-2 text-sm text-[var(--commercial-muted)]">
                <Loader2 className="size-4 animate-spin" />
                Recuperando rascunho…
              </p>
            ) : null}

            <QuestionnaireFieldGroups
              fieldGroups={fieldGroups}
              answers={answers}
              visibleFieldError={visibleFieldError}
              updateAnswer={updateAnswer}
              fieldRefs={fieldRefs}
            />

            {suggestionQuery.isError ? (
              <p
                className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                role="alert"
              >
                Não foi possível identificar o questionário deste lead.
              </p>
            ) : null}

            {!suggestionQuery.isLoading &&
            !suggestionQuery.isError &&
            templates.length === 0 ? (
              <p className="rounded-lg border border-[#e4c48a] bg-[#fbf6ef] p-3 text-sm text-[#8a5a12]">
                Nenhum template ativo disponível. Ative um template antes de
                preencher questionários.
              </p>
            ) : null}

            {submitSummary ? (
              <p
                className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                role="alert"
              >
                {submitSummary}
              </p>
            ) : null}
          </div>

          <QuestionnaireDialogFooter
            status={autosave.saveStatus}
            lastSavedAt={autosave.lastSavedAt}
            saveDetail={autosave.saveDetail}
            isBusy={isBusy}
            canFinalize={canFinalize}
            leadId={leadId}
            templateId={templateId}
            isFinalizing={
              createSubmission.isPending || finalizeSubmission.isPending
            }
            onCancel={() => onOpenChange(false)}
            onSaveDraft={() => void handleSaveDraft()}
          />
        </form>
      </DialogContent>
    </Dialog>

    <ActionToast
      open={draftSavedToastOpen}
      message="Rascunho salvo"
      onDismiss={() => setDraftSavedToastOpen(false)}
      autoHideMs={3000}
    />
    </>
  )
}

function QuestionnaireFieldGroups({
  fieldGroups,
  answers,
  visibleFieldError,
  updateAnswer,
  fieldRefs,
}: {
  fieldGroups: Array<{ section: string; fields: QuestionnaireField[] }>
  answers: JsonObject
  visibleFieldError: (key: string) => string | undefined
  updateAnswer: (key: string, value: unknown) => void
  fieldRefs: React.MutableRefObject<Record<string, HTMLElement | null>>
}) {
  return (
    <div className="space-y-6">
      {fieldGroups.map((group) => (
        <section key={group.section} className="space-y-4">
          <SectionHeader section={group.section} />
          <div className="grid gap-5 sm:grid-cols-2">
            {group.fields.map((field) => (
              <QuestionnaireAnswerField
                key={field.id}
                registerRef={(element) => {
                  fieldRefs.current[field.key] = element
                }}
                field={field}
                value={answers[field.key]}
                error={visibleFieldError(field.key)}
                onChange={(value) => updateAnswer(field.key, value)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
