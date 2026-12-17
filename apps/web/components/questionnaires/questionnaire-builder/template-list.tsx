"use client"

import { memo } from "react"
import Link from "next/link"
import { ClipboardList, Loader2, MoreHorizontal } from "lucide-react"

import { StatusPill, type StatusPillTone } from "@/components/crm/primitives"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getErrorMessage } from "@/lib/data-access"
import type {
  QuestionnaireTemplate,
  QuestionnaireTemplateStatus,
} from "@/lib/data-access/modules/questionnaires"
import { cn } from "@/lib/utils"

import { builderPortalClass } from "./builder-surfaces"
import { statusLabels } from "./constants"
import { formatDate } from "./utils"

type QuestionnaireTemplateListProps = {
  templates: QuestionnaireTemplate[]
  selectedId: string | null
  loading: boolean
  error: unknown
  onSelect: (template: QuestionnaireTemplate) => void
  onEdit: (template: QuestionnaireTemplate) => void
  onToggle: (template: QuestionnaireTemplate) => void
  onDelete: (template: QuestionnaireTemplate) => void
  onRetry: () => void
  canManage: boolean
  onCreate?: () => void
}

const statusTone: Record<QuestionnaireTemplateStatus, StatusPillTone> = {
  draft: "neutral",
  active: "success",
  archived: "warn",
}

function classificationLabel(template: QuestionnaireTemplate) {
  const branch =
    template.settings &&
    typeof template.settings === "object" &&
    "branch" in template.settings
      ? template.settings.branch
      : null
  if (branch === "auto") return "Automóvel"
  if (branch === "residencial") return "Residencial"
  if (branch === "empresarial") return "Empresarial"
  return "Personalizado"
}

function TemplateCard({
  template,
  selected,
  canManage,
  onSelect,
  onEdit,
  onToggle,
  onDelete,
}: {
  template: QuestionnaireTemplate
  selected: boolean
  canManage: boolean
  onSelect: () => void
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}) {
  const fieldCount = template.fields?.length ?? 0
  const classification = classificationLabel(template)

  return (
    <article
      role="button"
      tabIndex={0}
      aria-current={selected ? "true" : undefined}
      aria-label={`Template ${template.name}, versão ${template.version}`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onSelect()
        }
      }}
      data-builder-level="template"
      className={cn(
        "group cursor-pointer rounded-xl border bg-[var(--commercial-card)] p-3.5! transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--avila-navy-900)]/30",
        selected
          ? "border-[var(--avila-gold-600)] bg-[var(--avila-ivory)] shadow-[var(--commercial-shadow)] ring-1 ring-[var(--avila-gold-600)]/35"
          : "border-[var(--commercial-border)] shadow-[var(--commercial-shadow)] hover:border-[var(--avila-gold-600)] hover:bg-[var(--avila-ivory)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <p
            className={cn(
              "break-words text-[var(--commercial-ink)]",
              selected ? "text-[0.9375rem] font-semibold" : "text-sm font-medium",
            )}
          >
            {template.name}
          </p>
          <p className="text-xs text-[var(--commercial-muted)]">
            Versão atual {template.version}
            <span className="mx-1.5 text-[var(--commercial-border)]" aria-hidden>
              ·
            </span>
            {classification}
            {template.status === "active" ? (
              <span className="ml-1.5 text-[var(--crm-pill-success-fg)]">
                · Publicado
              </span>
            ) : null}
          </p>
        </div>
        {canManage ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[#5C6578] outline-none transition-colors hover:bg-[#EBE5DC] hover:text-[#10294B] focus-visible:ring-2 focus-visible:ring-[#C09048]"
              aria-label={`Ações do template ${template.name}`}
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className={builderPortalClass}
              onClick={(event) => event.stopPropagation()}
            >
              <DropdownMenuItem onClick={onEdit}>Editar</DropdownMenuItem>
              {template.status !== "archived" ? (
                <DropdownMenuItem onClick={onToggle}>
                  {template.status === "active" ? "Desativar" : "Ativar"}
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={onDelete}
              >
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      <div className="mt-3">
        <StatusPill tone={statusTone[template.status]} size="sm">
          {statusLabels[template.status]}
        </StatusPill>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <div>
          <dt className="text-[var(--commercial-muted)]">Perguntas</dt>
          <dd className="font-semibold tabular-nums text-[var(--commercial-ink)]">
            {fieldCount}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--commercial-muted)]">Respostas</dt>
          <dd>
            <Link
              href={`/questionarios/respostas?templateId=${template.id}`}
              className="font-semibold tabular-nums text-[var(--avila-navy-900)] underline-offset-2 hover:underline"
              onClick={(event) => event.stopPropagation()}
            >
              {template.submissionsCount}
            </Link>
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[var(--commercial-muted)]">Atualizado</dt>
          <dd className="font-medium text-[var(--commercial-ink)]">
            {formatDate(template.updatedAt)}
          </dd>
        </div>
      </dl>
    </article>
  )
}

const MemoTemplateCard = memo(TemplateCard)

export function QuestionnaireTemplateList({
  templates,
  selectedId,
  loading,
  error,
  onSelect,
  onEdit,
  onToggle,
  onDelete,
  onRetry,
  canManage,
  onCreate,
}: QuestionnaireTemplateListProps) {
  return (
    <aside
      className="flex h-full min-h-0 flex-col gap-3 overflow-hidden"
      aria-label="Lista de templates"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--commercial-ink)]">
          Modelos
        </h2>
        <span className="rounded-full border border-[var(--commercial-border)] bg-[var(--avila-ivory)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--commercial-muted)]">
          {templates.length}
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-2.5 overflow-x-hidden overflow-y-auto overscroll-contain pr-1">
        {loading ? (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] p-4 text-sm text-[var(--commercial-muted)]">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Carregando modelos...
          </div>
        ) : error ? (
          <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            <p>
              {getErrorMessage(error, "Não foi possível carregar templates.")}
            </p>
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Tentar novamente
            </Button>
          </div>
        ) : templates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D6CFC4] bg-white p-6 text-center">
            <ClipboardList
              className="mx-auto size-7 text-[#5C6578]"
              aria-hidden
            />
            <p className="mt-2 text-sm font-medium text-[#10294B]">
              Nenhum template encontrado
            </p>
            <p className="mt-1 text-xs text-[#5C6578]">
              Crie um novo template para começar a montar o formulário.
            </p>
            {canManage && onCreate ? (
              <Button
                type="button"
                size="sm"
                variant="crmPrimary"
                className="mt-3"
                onClick={onCreate}
              >
                Novo template
              </Button>
            ) : null}
          </div>
        ) : (
          templates.map((template) => (
            <MemoTemplateCard
              key={template.id}
              template={template}
              selected={template.id === selectedId}
              canManage={canManage}
              onSelect={() => onSelect(template)}
              onEdit={() => onEdit(template)}
              onToggle={() => onToggle(template)}
              onDelete={() => onDelete(template)}
            />
          ))
        )}
      </div>
    </aside>
  )
}
