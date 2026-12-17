"use client"

import { useEffect, useMemo, useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"

import { IntelligentFormStep } from "@/components/questionnaires/intelligent-form-step"
import { Button } from "@/components/ui/button"
import { apiClient, getErrorMessage } from "@/lib/data-access"
import type { JsonObject } from "@/lib/data-access/modules/questionnaires"
import { questionnaireBranchLabel } from "@/lib/questionnaires/lead-questionnaire-summary"
import {
  adjacentStep,
  buildIntelligentSteps,
  errorsForFields,
  firstStepWithError,
  retainAnswer,
  stepProgress,
  visibleIntelligentFields,
} from "@/lib/questionnaires/intelligent-form-flow"
import { answersToFormState } from "@/lib/questionnaires/questionnaire-form-state"
import {
  buildDraftAnswers,
  buildSubmitAnswers,
  validateQuestionnaireAnswersForFinalize,
} from "@/lib/questionnaires/questionnaire-field-validation"
import { formFromVersionDefinition } from "@/lib/questionnaires/version-form"
import { cn } from "@/lib/utils"

type PublicQuestionnairePayload = {
  state: "open" | "completed"
  title: string
  branch: string | null
  versionNumber: number | null
  expiresAt: string
  status: string
  instructions: string
  definition: unknown
  answers?: JsonObject
}

type PublicQuestionnaireFormProps = {
  token: string
}

export function PublicQuestionnaireForm({ token }: PublicQuestionnaireFormProps) {
  const [payload, setPayload] = useState<PublicQuestionnairePayload | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [answers, setAnswers] = useState<JsonObject>({})
  const [stepIndex, setStepIndex] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [summary, setSummary] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    setPayload(null)
    setAnswers({})
    setStepIndex(0)
    setErrors({})
    setSummary(null)
    setNotice(null)
    setConfirming(false)
    apiClient
      .get<PublicQuestionnairePayload>(
        `/api/public/questionnaires/${encodeURIComponent(token)}`,
      )
      .then((data) => {
        if (cancelled) return
        setPayload(data)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(
          getErrorMessage(error, "Não foi possível abrir o questionário."),
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const form = useMemo(
    () =>
      formFromVersionDefinition(payload?.definition, {
        templateId: "public",
        tenantId: "public",
        name: payload?.title ?? "Questionário",
      }),
    [payload?.definition, payload?.title],
  )
  const steps = useMemo(
    () => buildIntelligentSteps(form?.fields ?? []),
    [form?.fields],
  )
  const progress = stepProgress(stepIndex, steps.length)
  const currentStep = steps[progress.index]
  const templateDescriptor = useMemo(
    () => ({
      name: form?.name ?? payload?.title ?? "Questionário",
      settings: form?.settings ?? {},
    }),
    [form?.name, form?.settings, payload?.title],
  )
  const visibleCurrent = useMemo(() => {
    if (!currentStep || !form) return { fields: [], requiredKeys: new Set<string>() }
    return visibleIntelligentFields(templateDescriptor, currentStep.fields, answers)
  }, [answers, currentStep, form, templateDescriptor])
  const branchLabel = questionnaireBranchLabel(payload?.branch) ?? "Questionário"

  useEffect(() => {
    if (!form || payload?.state !== "open") return
    setAnswers(answersToFormState(form.fields, payload.answers ?? {}))
  }, [form, payload])

  function updateAnswer(key: string, value: unknown) {
    setAnswers((current) => retainAnswer(current, key, value))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
    setSummary(null)
    setNotice(null)
  }

  function visiblePayload(mode: "draft" | "complete") {
    if (!form) return {}
    const visible = visibleIntelligentFields(templateDescriptor, form.fields, answers)
    const visibleKeys = new Set(visible.fields.map((field) => field.key))
    const prepared =
      mode === "draft"
        ? buildDraftAnswers(
            form.fields,
            answers,
            templateDescriptor.settings,
            templateDescriptor.name,
          )
        : buildSubmitAnswers(form.fields, answers)
    return Object.fromEntries(
      Object.entries(prepared).filter(([key]) => visibleKeys.has(key)),
    )
  }

  function validateAll() {
    if (!form) return {}
    const visible = visibleIntelligentFields(templateDescriptor, form.fields, answers)
    return errorsForFields(
      validateQuestionnaireAnswersForFinalize(
        form.fields,
        answers,
        templateDescriptor.settings,
        templateDescriptor.name,
      ),
      visible.fields,
    )
  }

  function goNext() {
    if (!currentStep || !form) return
    const visible = visibleIntelligentFields(
      templateDescriptor,
      currentStep.fields,
      answers,
    )
    const stepErrors = errorsForFields(validateAll(), visible.fields)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      setSummary("Corrija os campos destacados antes de avançar.")
      return
    }
    setErrors({})
    setSummary(null)
    setStepIndex((index) => adjacentStep(index, steps.length, "next"))
  }

  async function saveDraft() {
    setBusy(true)
    setSummary(null)
    try {
      await apiClient.patch(`/api/public/questionnaires/${encodeURIComponent(token)}`, {
        answers: visiblePayload("draft"),
      })
      setNotice("Progresso salvo. Você pode continuar por este mesmo link.")
    } catch (error) {
      setNotice(null)
      setSummary(
        getErrorMessage(
          error,
          "Não foi possível salvar. Verifique a conexão e tente de novo.",
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  function review() {
    const nextErrors = validateAll()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSummary("Corrija os campos essenciais antes de enviar.")
      const destination = firstStepWithError(steps, nextErrors)
      if (destination >= 0) setStepIndex(destination)
      return
    }
    setErrors({})
    setSummary(null)
    setConfirming(true)
  }

  async function sendAnswers() {
    setBusy(true)
    setSummary(null)
    try {
      const completed = await apiClient.post<PublicQuestionnairePayload>(
        `/api/public/questionnaires/${encodeURIComponent(token)}/complete`,
        { answers: visiblePayload("complete") },
      )
      setPayload(completed)
      setConfirming(false)
      setAnswers({})
    } catch (error) {
      setSummary(getErrorMessage(error, "Não foi possível enviar as respostas."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main
      className={cn(
        "avila-crm-canvas min-h-svh text-[var(--commercial-ink)]",
        "bg-[radial-gradient(120%_80%_at_50%_-10%,color-mix(in_srgb,var(--avila-gold-600)_18%,transparent),transparent_55%),var(--avila-ivory)]",
      )}
    >
      <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-6 sm:py-6">
        <header className="mb-3 shrink-0 sm:mb-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--avila-gold-600)] uppercase sm:text-xs">
                InsureFlow · Ávila
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--avila-navy-900)] sm:text-[1.75rem]">
                {branchLabel}
              </h1>
            </div>
            {payload?.versionNumber != null ? (
              <span className="rounded-full border border-[var(--commercial-border)] bg-[var(--commercial-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--commercial-muted)]">
                v{payload.versionNumber}
              </span>
            ) : null}
          </div>
          {payload?.state === "open" && payload.instructions ? (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--commercial-muted)]">
              {payload.instructions}
            </p>
          ) : null}
        </header>

        <section
          className={cn(
            "flex min-h-0 flex-1 flex-col overflow-hidden",
            "rounded-2xl border border-[var(--commercial-border)] bg-[var(--avila-paper)] shadow-[var(--commercial-shadow)]",
            "min-h-[min(36rem,calc(100svh-7.5rem))]",
          )}
        >
          {loading ? (
            <div className="flex flex-1 items-center justify-center gap-2 p-6 text-sm text-[var(--commercial-muted)]">
              <Loader2 className="size-4 animate-spin" />
              Abrindo questionário…
            </div>
          ) : loadError ? (
            <div className="space-y-2 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[var(--avila-navy-900)]">
                Link indisponível
              </h2>
              <p className="text-sm text-[var(--commercial-muted)]">{loadError}</p>
            </div>
          ) : payload?.state === "completed" ? (
            <div className="flex flex-1 flex-col justify-center gap-4 p-5 sm:p-8">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[var(--crm-pill-success-bg)] text-[var(--crm-pill-success-fg)]">
                <CheckCircle2 className="size-7" />
              </div>
              <div className="space-y-2 text-center">
                <h2 className="text-xl font-semibold text-[var(--avila-navy-900)]">
                  Recebemos suas respostas
                </h2>
                <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--commercial-muted)]">
                  Obrigado por preencher {payload.title}. Sua solicitação foi
                  registrada com sucesso. Nossa equipe entrará em contato quando
                  necessário — não é preciso enviar de novo.
                </p>
              </div>
            </div>
          ) : !form || !currentStep ? (
            <div className="space-y-2 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-[var(--avila-navy-900)]">
                Questionário indisponível
              </h2>
              <p className="text-sm text-[var(--commercial-muted)]">
                Este link não possui uma versão de formulário que possa ser preenchida.
              </p>
            </div>
          ) : confirming ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
                <h2 className="text-xl font-semibold text-[var(--avila-navy-900)]">
                  Revisar e enviar
                </h2>
                <p className="text-sm leading-relaxed text-[var(--commercial-muted)]">
                  Confira se as etapas estão corretas. O envio é definitivo e o
                  link deixa de aceitar alterações.
                </p>
                <ul className="space-y-2 rounded-xl border border-[var(--commercial-border)] bg-[var(--avila-ivory)] p-3.5 text-sm">
                  <li>
                    <span className="text-[var(--commercial-muted)]">Questionário:</span>{" "}
                    <strong>{payload?.title ?? form.name}</strong>
                  </li>
                  <li>
                    <span className="text-[var(--commercial-muted)]">Etapas:</span>{" "}
                    <strong>{steps.length}</strong>
                  </li>
                  {payload?.versionNumber != null ? (
                    <li>
                      <span className="text-[var(--commercial-muted)]">Versão:</span>{" "}
                      <strong>v{payload.versionNumber}</strong>
                    </li>
                  ) : null}
                </ul>
                {summary ? (
                  <p
                    className="rounded-lg border border-destructive/30 bg-destructive/10 px-3! py-2.5! text-sm text-destructive"
                    role="alert"
                  >
                    {summary}
                  </p>
                ) : null}
              </div>
              <div className="shrink-0 border-t border-[var(--commercial-border)] bg-[var(--commercial-card)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    variant="crmPrimary"
                    className="min-h-12 w-full text-base"
                    disabled={busy}
                    onClick={() => void sendAnswers()}
                  >
                    {busy ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Enviando…
                      </>
                    ) : (
                      "Enviar respostas"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="crmSecondary"
                    className="min-h-11 w-full"
                    disabled={busy}
                    onClick={() => setConfirming(false)}
                  >
                    Voltar
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <IntelligentFormStep
              variant="public"
              title={payload?.title ?? form.name}
              intro={null}
              progressLabel={progress.label}
              percent={progress.percent}
              sectionTitle={currentStep.title}
              fields={visibleCurrent.fields}
              answers={answers}
              errors={errors}
              requiredKeys={visibleCurrent.requiredKeys}
              summary={summary}
              notice={notice}
              isFirst={progress.index === 0}
              isLast={progress.index === steps.length - 1}
              isBusy={busy}
              completeLabel="Revisar e enviar"
              onAnswer={updateAnswer}
              onBack={() => {
                setSummary(null)
                setStepIndex((index) => adjacentStep(index, steps.length, "back"))
              }}
              onNext={goNext}
              onSaveDraft={() => {
                void saveDraft()
              }}
              onComplete={review}
            />
          )}
        </section>
      </div>
    </main>
  )
}
