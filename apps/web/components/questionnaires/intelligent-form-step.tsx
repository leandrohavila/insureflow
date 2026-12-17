"use client"

import { QuestionnaireAnswerField } from "@/components/questionnaires/questionnaire-answer-field"
import { Button } from "@/components/ui/button"
import type { JsonObject, QuestionnaireField } from "@/lib/data-access/modules/questionnaires"
import { cn } from "@/lib/utils"

type IntelligentFormStepProps = {
  title: string
  intro?: string | null
  progressLabel: string
  percent: number
  sectionTitle: string
  fields: QuestionnaireField[]
  answers: JsonObject
  errors: Record<string, string>
  requiredKeys: ReadonlySet<string>
  summary?: string | null
  notice?: string | null
  isFirst: boolean
  isLast: boolean
  isBusy: boolean
  completeLabel?: string
  /** `public` = touch targets maiores, footer sticky e tipografia mobile-first. */
  variant?: "default" | "public"
  onAnswer: (key: string, value: unknown) => void
  onBack: () => void
  onNext: () => void
  onSaveDraft: () => void
  onComplete: () => void
}

export function IntelligentFormStep({
  title,
  intro,
  progressLabel,
  percent,
  sectionTitle,
  fields,
  answers,
  errors,
  requiredKeys,
  summary,
  notice,
  isFirst,
  isLast,
  isBusy,
  completeLabel = "Concluir",
  variant = "default",
  onAnswer,
  onBack,
  onNext,
  onSaveDraft,
  onComplete,
}: IntelligentFormStepProps) {
  const isPublic = variant === "public"
  const nextLabel = isLast ? completeLabel : isPublic ? "Continuar" : "Avançar"

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          "border-b border-[var(--commercial-border)] bg-[var(--commercial-card)]",
          isPublic ? "px-4 py-4 sm:px-5" : "px-4 py-4 sm:px-6",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <p
            className={cn(
              "font-semibold tracking-wide text-[var(--avila-gold-600)] uppercase",
              isPublic ? "text-[11px]" : "text-xs",
            )}
          >
            {progressLabel}
          </p>
          {isPublic ? (
            <span className="text-xs tabular-nums text-[var(--commercial-muted)]">
              {Math.min(100, Math.max(0, percent))}%
            </span>
          ) : null}
        </div>
        <h2
          className={cn(
            "mt-1 font-semibold text-[var(--avila-navy-900)]",
            isPublic ? "text-xl leading-snug tracking-tight" : "text-lg",
          )}
        >
          {title}
        </h2>
        {intro ? (
          <p className="mt-2 text-sm text-[var(--commercial-muted)]">{intro}</p>
        ) : null}
        <div
          className={cn(
            "mt-3 overflow-hidden rounded-full bg-[var(--avila-navy-900)]/10",
            isPublic ? "h-2.5" : "h-1.5",
          )}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={progressLabel}
        >
          <div
            className="h-full rounded-full bg-[var(--avila-gold-600)] transition-[width] duration-300 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overflow-x-hidden",
          isPublic ? "px-4 py-5 sm:px-5" : "px-4 py-4 sm:px-6",
        )}
      >
        <h3
          className={cn(
            "font-semibold text-[var(--avila-navy-900)]",
            isPublic ? "text-base" : "text-sm",
          )}
        >
          {sectionTitle}
        </h3>
        <p className="mt-1 text-xs text-[var(--commercial-muted)]">
          Campos com * são essenciais. Os demais podem ficar em branco.
        </p>
        {summary ? (
          <p
            className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3! py-2.5! text-sm text-destructive"
            role="alert"
          >
            {summary}
          </p>
        ) : notice ? (
          <p
            className="mt-3 rounded-lg border border-[var(--crm-pill-success-fg)]/25 bg-[var(--crm-pill-success-bg)] px-3! py-2.5! text-sm text-[var(--crm-pill-success-fg)]"
            role="status"
          >
            {notice}
          </p>
        ) : null}
        <div
          className={cn(
            "mt-4 grid grid-cols-1 gap-4",
            !isPublic && "sm:grid-cols-2 sm:gap-4",
            isPublic && "gap-5",
          )}
        >
          {fields.map((field) => (
            <QuestionnaireAnswerField
              key={field.key}
              field={field}
              value={answers[field.key]}
              error={errors[field.key]}
              required={requiredKeys.has(field.key)}
              disabled={isBusy}
              density={isPublic ? "comfortable" : "default"}
              onChange={(value) => onAnswer(field.key, value)}
            />
          ))}
        </div>
      </div>

      <div
        className={cn(
          "shrink-0 border-t border-[var(--commercial-border)] bg-[var(--commercial-card)]",
          isPublic
            ? "px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
            : "px-4 py-3 sm:px-6",
        )}
      >
        <div
          className={cn(
            "flex gap-2",
            isPublic
              ? "flex-col"
              : "flex-col-reverse sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          {isPublic ? (
            <>
              <Button
                type="button"
                variant="crmPrimary"
                className="min-h-12 w-full text-base"
                disabled={isBusy}
                onClick={isLast ? onComplete : onNext}
              >
                {nextLabel}
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="crmSecondary"
                  className="min-h-11 w-full"
                  disabled={isFirst || isBusy}
                  onClick={onBack}
                >
                  Voltar
                </Button>
                <Button
                  type="button"
                  variant="crmSecondary"
                  className="min-h-11 w-full"
                  disabled={isBusy}
                  onClick={onSaveDraft}
                >
                  Salvar
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isFirst || isBusy}
                onClick={onBack}
              >
                Voltar
              </Button>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={onSaveDraft}
                >
                  Salvar rascunho
                </Button>
                {isLast ? (
                  <Button
                    type="button"
                    variant="save"
                    disabled={isBusy}
                    onClick={onComplete}
                  >
                    {completeLabel}
                  </Button>
                ) : (
                  <Button type="button" disabled={isBusy} onClick={onNext}>
                    Avançar
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
