"use client"

import { useState } from "react"
import { Eye, History, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  useQuestionnaireTemplateVersions,
  useRestoreQuestionnaireTemplateVersion,
  type QuestionnaireTemplate,
  type QuestionnaireTemplateVersion,
} from "@/lib/data-access/modules/questionnaires"
import { cn } from "@/lib/utils"

import {
  BuilderConfirmDialog,
  type BuilderConfirmState,
} from "./builder-confirm-dialog"
import { fieldTypeLabels } from "./constants"
import { formatDateTime } from "./utils"
import {
  buildRestoreConfirmCopy,
  buildRestoreSuccessCopy,
  canRestorePublishedVersion,
  isCurrentPublishedVersion,
  publisherLabel,
  resolveVersionsMenuState,
  summarizeVersionDefinition,
  type VersionPreviewField,
} from "./versions-menu.util"

type VersionsMenuProps = {
  template: QuestionnaireTemplate | null
  canManage?: boolean
  onRestored?: (template: QuestionnaireTemplate) => void
}

function fieldTypeLabel(type: string) {
  return (
    fieldTypeLabels[type as keyof typeof fieldTypeLabels] ?? type ?? "Texto"
  )
}

function PreviewFieldRow({ field }: { field: VersionPreviewField }) {
  return (
    <li className="rounded-md border border-[#d6cfc4]/80 bg-white/60 px-2.5 py-2">
      <p className="text-sm font-medium text-[var(--avila-navy-900)]">
        {field.label}
        {field.required ? (
          <span className="ml-1 text-xs font-normal text-[#9a4510]">
            · obrigatória
          </span>
        ) : null}
      </p>
      <p className="mt-0.5 text-xs text-[var(--avila-navy-900)]/65">
        {fieldTypeLabel(field.type)}
        {field.optionsCount > 0 ? ` · ${field.optionsCount} opção(ões)` : ""}
        {field.placeholder ? ` · placeholder: ${field.placeholder}` : ""}
      </p>
      {field.helpText ? (
        <p className="mt-0.5 text-xs text-[var(--avila-navy-900)]/65">
          Ajuda: {field.helpText}
        </p>
      ) : null}
      {field.settingsKeys.length > 0 ? (
        <p className="mt-0.5 text-xs text-[var(--avila-navy-900)]/55">
          Configurações: {field.settingsKeys.join(", ")}
        </p>
      ) : null}
    </li>
  )
}

/**
 * Lista versões publicadas, visualiza snapshots (somente leitura)
 * e restaura com segurança (POST .../versions/:versionId/restore).
 */
export function VersionsMenu({
  template,
  canManage = false,
  onRestored,
}: VersionsMenuProps) {
  const templateId = template?.id ?? null
  const versionsQuery = useQuestionnaireTemplateVersions(templateId)
  const restoreMutation = useRestoreQuestionnaireTemplateVersion()
  const menuState = resolveVersionsMenuState({
    templateId,
    isLoading: versionsQuery.isLoading,
    isError: versionsQuery.isError,
    versions: versionsQuery.data,
  })
  const currentVersion = template?.version

  const [preview, setPreview] = useState<QuestionnaireTemplateVersion | null>(
    null,
  )
  const [successOpen, setSuccessOpen] = useState(false)
  const [successCopy, setSuccessCopy] = useState({
    title: "",
    description: "",
  })
  const [confirmState, setConfirmState] = useState<BuilderConfirmState>({
    open: false,
    title: "",
    description: "",
    onConfirm: () => undefined,
  })

  function openRestoreConfirm(version: QuestionnaireTemplateVersion) {
    if (!templateId || !canManage) return
    if (!canRestorePublishedVersion(version.versionNumber, currentVersion)) {
      return
    }
    const copy = buildRestoreConfirmCopy(version.versionNumber)
    setConfirmState({
      open: true,
      title: copy.title,
      description: copy.description,
      confirmLabel: copy.confirmLabel,
      pending: false,
      onConfirm: () => {
        setConfirmState((current) => ({ ...current, pending: true }))
        restoreMutation.mutate(
          { templateId, versionId: version.id },
          {
            onSuccess: (result) => {
              onRestored?.(result.template)
              setConfirmState({
                open: false,
                title: "",
                description: "",
                pending: false,
                onConfirm: () => undefined,
              })
              setSuccessCopy(
                buildRestoreSuccessCopy({
                  restoredFromVersion: version.versionNumber,
                  publishedVersion: result.publishedVersion.versionNumber,
                }),
              )
              setSuccessOpen(true)
            },
            onError: (error) => {
              setConfirmState((current) => ({
                ...current,
                pending: false,
                description:
                  error instanceof Error
                    ? error.message
                    : "Não foi possível restaurar a versão. Tente novamente.",
              }))
            },
          },
        )
      },
    })
  }

  const previewSummary = preview
    ? summarizeVersionDefinition(preview.definition)
    : null

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="crmSecondary"
              disabled={!template}
              aria-label="Histórico de versões"
            />
          }
        >
          <History className="size-3.5" />
          <span className="hidden sm:inline">Versões</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="questionnaire-builder avila-crm-canvas w-[22rem] border-[#d6cfc4] bg-[var(--avila-paper)] text-[var(--avila-navy-900)]"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Histórico de versões</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          {menuState.kind === "no-template" ? (
            <DropdownMenuItem disabled>
              Selecione um template
            </DropdownMenuItem>
          ) : null}
          {menuState.kind === "loading" ? (
            <DropdownMenuItem disabled>Carregando versões…</DropdownMenuItem>
          ) : null}
          {menuState.kind === "error" ? (
            <DropdownMenuItem disabled className="text-destructive">
              Não foi possível carregar o histórico
            </DropdownMenuItem>
          ) : null}
          {menuState.kind === "empty" ? (
            <DropdownMenuItem disabled>
              Nenhuma versão publicada
            </DropdownMenuItem>
          ) : null}
          {menuState.kind === "ready"
            ? menuState.versions.map((item) => {
                const isCurrent = isCurrentPublishedVersion(
                  item.versionNumber,
                  currentVersion,
                )
                const canRestore =
                  canManage &&
                  canRestorePublishedVersion(
                    item.versionNumber,
                    currentVersion,
                  )
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-md px-1.5 py-1.5",
                      isCurrent && "bg-[#10294B]/[0.06]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--avila-navy-900)]">
                          v{item.versionNumber}
                          {isCurrent ? " · Atual" : ""}
                        </p>
                        <p className="text-xs text-[var(--avila-navy-900)]/65">
                          {formatDateTime(item.publishedAt)}
                        </p>
                        <p className="text-xs text-[var(--avila-navy-900)]/65">
                          {publisherLabel(item)}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <Button
                          type="button"
                          size="xs"
                          variant="crmSecondary"
                          aria-label={`Visualizar versão ${item.versionNumber}`}
                          onClick={() => setPreview(item)}
                        >
                          <Eye className="size-3" />
                        </Button>
                        {canRestore ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="crmPrimary"
                            aria-label={`Restaurar versão ${item.versionNumber}`}
                            onClick={() => openRestoreConfirm(item)}
                          >
                            <RotateCcw className="size-3" />
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })
            : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled
            className="text-xs text-[var(--avila-navy-900)]/65"
          >
            Restaurar cria novas versões; o histórico permanece intacto.
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreview(null)
        }}
      >
        <DialogContent className="questionnaire-builder avila-crm-canvas max-h-[85vh] overflow-y-auto border-[#d6cfc4] bg-[var(--avila-paper)] text-[var(--avila-navy-900)] sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              Visualizar v{preview?.versionNumber ?? "—"}
            </DialogTitle>
            <DialogDescription>
              Consulta somente leitura do snapshot. O questionário atual não é
              alterado.
              {preview
                ? ` Publicado em ${formatDateTime(preview.publishedAt)}. Responsável: ${publisherLabel(preview)}.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          {previewSummary ? (
            <div className="space-y-4 text-sm">
              <p className="text-[var(--avila-navy-900)]/80">
                {previewSummary.fieldCount} pergunta(s)
                {previewSummary.sectionCount > 0
                  ? ` · ${previewSummary.sectionCount} seção(ões)`
                  : ""}
                {previewSummary.branch
                  ? ` · ramo ${previewSummary.branch}`
                  : ""}
                {previewSummary.rulesCount > 0
                  ? ` · ${previewSummary.rulesCount} regra(s)`
                  : ""}
              </p>

              {previewSummary.sections.map((section) => (
                <section key={section.key} className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-wide text-[var(--avila-navy-900)]/70 uppercase">
                    {section.title}
                  </h3>
                  {section.fields.length > 0 ? (
                    <ul className="space-y-1.5">
                      {section.fields.map((field) => (
                        <PreviewFieldRow key={field.key} field={field} />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--avila-navy-900)]/55">
                      Sem perguntas nesta seção.
                    </p>
                  )}
                </section>
              ))}

              {previewSummary.unsectionedFields.length > 0 ? (
                <section className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-wide text-[var(--avila-navy-900)]/70 uppercase">
                    Sem seção
                  </h3>
                  <ul className="space-y-1.5">
                    {previewSummary.unsectionedFields.map((field) => (
                      <PreviewFieldRow key={field.key} field={field} />
                    ))}
                  </ul>
                </section>
              ) : null}

              {previewSummary.fieldCount === 0 ? (
                <p className="text-[var(--avila-navy-900)]/65">
                  Sem campos neste snapshot.
                </p>
              ) : null}
            </div>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="crmSecondary"
              onClick={() => setPreview(null)}
            >
              Fechar
            </Button>
            {preview &&
            canManage &&
            canRestorePublishedVersion(
              preview.versionNumber,
              currentVersion,
            ) ? (
              <Button
                type="button"
                variant="crmPrimary"
                onClick={() => {
                  const version = preview
                  setPreview(null)
                  openRestoreConfirm(version)
                }}
              >
                <RotateCcw className="size-3.5" />
                Restaurar esta versão
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className="questionnaire-builder avila-crm-canvas border-[#d6cfc4] bg-[var(--avila-paper)] text-[var(--avila-navy-900)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{successCopy.title}</DialogTitle>
            <DialogDescription>{successCopy.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="crmPrimary"
              onClick={() => setSuccessOpen(false)}
            >
              Entendi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BuilderConfirmDialog
        state={confirmState}
        onOpenChange={(open) => {
          if (!open && confirmState.pending) return
          setConfirmState((current) => ({ ...current, open }))
        }}
      />
    </>
  )
}
