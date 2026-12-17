"use client"

import {
  applyInputMask,
  formatDateBrMask,
  getFieldMask,
  isDateField,
} from "@/lib/questionnaires/questionnaire-field-validation"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import {
  getFieldOptions,
  resolveFieldAutoComplete,
  type QuestionnaireAnswerFieldProps,
} from "./questionnaire-answer-field.shared"

export type { QuestionnaireAnswerFieldProps }

export function QuestionnaireAnswerField({
  field,
  value,
  error,
  onChange,
  registerRef,
  required,
  disabled = false,
  density = "default",
}: QuestionnaireAnswerFieldProps) {
  const isRequired = required ?? field.required
  const comfortable = density === "comfortable"
  const label = (
    <span className={cn("font-medium", comfortable ? "text-[15px]" : "text-sm")}>
      {field.label}
      {isRequired ? <span className="text-destructive"> *</span> : null}
    </span>
  )
  const invalid = Boolean(error)
  const controlHeight = comfortable ? "min-h-12 text-base" : "min-h-9 text-sm"
  const fieldClass = cn(
    "w-full rounded-lg border bg-[var(--commercial-card)] px-3 py-2 outline-none transition-colors focus-visible:ring-3",
    controlHeight,
    invalid
      ? "border-destructive/70 focus-visible:border-destructive focus-visible:ring-destructive/25"
      : "border-[var(--commercial-border)] focus-visible:border-[var(--avila-navy-900)] focus-visible:ring-[var(--avila-navy-900)]/20",
  )
  const mask = getFieldMask(field)
  const options = getFieldOptions(field)
  const autoComplete = resolveFieldAutoComplete(field)
  const errorMessage = error ? (
    <p className="text-xs text-destructive" role="alert">
      {error}
    </p>
  ) : null

  const wrap = (content: React.ReactNode, className?: string) => (
    <div ref={registerRef} className={className}>
      {content}
    </div>
  )

  if (field.type === "FILE") {
    const currentName =
      typeof value === "string"
        ? value
        : value && typeof value === "object" && "name" in value
          ? String((value as { name?: unknown }).name ?? "")
          : ""
    const accept =
      typeof field.settings?.accept === "string"
        ? field.settings.accept
        : "image/*,application/pdf,.pdf"
    const allowCamera =
      field.settings?.capture === true ||
      String(field.settings?.capture ?? "").toLowerCase() === "environment" ||
      /foto|imagem|camera|câmera/i.test(field.label)
    return wrap(
      <label className="block space-y-2 sm:col-span-2">
        {label}
        <Input
          type="file"
          accept={accept}
          capture={allowCamera ? "environment" : undefined}
          disabled={disabled}
          aria-invalid={invalid}
          className={cn(comfortable && "min-h-12 py-2.5 text-base")}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (!file) {
              onChange(null)
              return
            }
            // Contrato público atual aceita JSON de respostas — guarda metadados do arquivo.
            onChange({
              name: file.name,
              size: file.size,
              type: file.type,
            })
          }}
        />
        {currentName ? (
          <span className="text-xs text-[var(--commercial-muted)]">
            Selecionado: {currentName}
          </span>
        ) : null}
        {errorMessage}
        {field.helpText && !error ? (
          <span className="text-xs text-[var(--commercial-muted)]">
            {field.helpText}
          </span>
        ) : null}
      </label>,
      "sm:col-span-2",
    )
  }

  if (field.type === "TEXTAREA") {
    return wrap(
      <label className="block space-y-2 sm:col-span-2">
        {label}
        <textarea
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder ?? undefined}
          aria-invalid={invalid}
          disabled={disabled}
          autoComplete={autoComplete}
          className={cn(
            fieldClass,
            "min-h-28 resize-y",
            disabled && "opacity-60",
          )}
        />
        {errorMessage}
        {field.helpText && !error ? (
          <span className="text-xs text-[var(--commercial-muted)]">
            {field.helpText}
          </span>
        ) : null}
      </label>,
      "sm:col-span-2",
    )
  }

  if (field.type === "SELECT") {
    return wrap(
      <fieldset className="space-y-2" aria-invalid={invalid} tabIndex={invalid ? -1 : undefined}>
        {label}
        <SelectOptionsBox invalid={invalid} comfortable={comfortable}>
          {options.length > 0 ? (
            options.map((option) => (
              <label
                key={option.value}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2 py-2 text-[var(--commercial-ink)]",
                  comfortable ? "min-h-11 text-[15px]" : "text-sm",
                )}
              >
                <input
                  type="radio"
                  name={field.id}
                  className={comfortable ? "size-4" : undefined}
                  checked={value === option.value}
                  disabled={disabled}
                  onChange={() => onChange(option.value)}
                />
                {option.label}
              </label>
            ))
          ) : (
            <p className="text-xs text-[var(--commercial-muted)]">
              Nenhuma opção cadastrada.
            </p>
          )}
        </SelectOptionsBox>
        {errorMessage}
      </fieldset>,
    )
  }

  if (field.type === "MULTI_SELECT") {
    const selected = Array.isArray(value) ? value : []
    return wrap(
      <fieldset className="space-y-2" aria-invalid={invalid} tabIndex={invalid ? -1 : undefined}>
        {label}
        <SelectOptionsBox invalid={invalid} comfortable={comfortable}>
          {options.length > 0 ? (
            options.map((option) => (
              <label
                key={option.value}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2 py-2 text-[var(--commercial-ink)]",
                  comfortable ? "min-h-11 text-[15px]" : "text-sm",
                )}
              >
                <input
                  type="checkbox"
                  className={comfortable ? "size-4" : undefined}
                  checked={selected.includes(option.value)}
                  disabled={disabled}
                  onChange={(event) => {
                    onChange(
                      event.target.checked
                        ? [...selected, option.value]
                        : selected.filter((item) => item !== option.value),
                    )
                  }}
                />
                {option.label}
              </label>
            ))
          ) : (
            <p className="text-xs text-[var(--commercial-muted)]">
              Nenhuma opção cadastrada.
            </p>
          )}
        </SelectOptionsBox>
        {errorMessage}
      </fieldset>,
    )
  }

  if (field.type === "BOOLEAN") {
    return wrap(
      <label className="block space-y-2">
        {label}
        <select
          value={String(Boolean(value))}
          onChange={(event) => onChange(event.target.value === "true")}
          aria-invalid={invalid}
          disabled={disabled}
          className={cn(fieldClass, disabled && "opacity-60")}
        >
          <option value="false">Não</option>
          <option value="true">Sim</option>
        </select>
        {errorMessage}
      </label>,
    )
  }

  const inputType =
    field.type === "EMAIL"
      ? "email"
      : field.type === "PHONE"
        ? "tel"
        : field.type === "NUMBER" || field.type === "CURRENCY"
          ? "number"
          : "text"

  const isDate = isDateField(field)
  const inputMode =
    isDate || mask === "cpf" || mask === "cnpj" || mask === "cep" || mask === "phone"
      ? ("numeric" as const)
      : mask === "plate"
        ? ("text" as const)
        : field.type === "EMAIL"
          ? ("email" as const)
          : field.type === "PHONE"
            ? ("tel" as const)
            : field.type === "NUMBER" || field.type === "CURRENCY"
              ? ("decimal" as const)
              : undefined

  return wrap(
    <label className="block space-y-2">
      {label}
      <Input
        type={isDate ? "text" : inputType}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={isDate ? 10 : undefined}
        value={String(value ?? "")}
        disabled={disabled}
        onChange={(event) => {
          const next = isDate
            ? formatDateBrMask(event.target.value)
            : applyInputMask(event.target.value, mask)
          onChange(next)
        }}
        placeholder={isDate ? "DD/MM/AAAA" : (field.placeholder ?? undefined)}
        aria-invalid={invalid}
        className={cn(
          comfortable && "min-h-12 text-base md:text-base",
          invalid ? "border-destructive/70 focus-visible:ring-destructive/25" : undefined,
        )}
      />
      {errorMessage}
      {field.helpText && !error ? (
        <span className="text-xs text-[var(--commercial-muted)]">
          {field.helpText}
        </span>
      ) : null}
    </label>,
  )
}

function SelectOptionsBox({
  invalid,
  comfortable,
  children,
}: {
  invalid: boolean
  comfortable?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "space-y-1 rounded-lg border bg-[var(--commercial-card)]",
        comfortable ? "p-2" : "p-3",
        invalid
          ? "border-destructive/70"
          : "border-[var(--commercial-border)]",
      )}
    >
      {children}
    </div>
  )
}
