"use client"

import Link from "next/link"
import {
  ClipboardList,
  Eye,
  GitBranch,
  Layers,
  Plus,
  Save,
  Share2,
  Upload,
  Rocket,
} from "lucide-react"

import { PermissionGate } from "@/components/auth/permission-gate"
import {
  crmFilterCardClass,
  crmFilterFieldClass,
  CrmFilterGroup,
} from "@/components/crm/crm-controls"
import {
  FilterSearch,
  PageActions,
  PageActionsGroup,
  PageHeader,
} from "@/components/design-system"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  QUESTIONNAIRE_TEMPLATE_STATUSES,
  type QuestionnaireTemplate,
  type QuestionnaireTemplateStatus,
} from "@/lib/data-access/modules/questionnaires"
import { cn } from "@/lib/utils"

import { AutoSaveIndicator, type AutoSaveStatus } from "./autosave-indicator"
import { statusLabels } from "./constants"
import { VersionsMenu } from "./versions-menu"

type QuestionnaireBuilderHeaderProps = {
  search: string
  status: QuestionnaireTemplateStatus | "all"
  template: QuestionnaireTemplate | null
  autoSaveStatus: AutoSaveStatus
  onSearchChange: (value: string) => void
  onStatusChange: (value: QuestionnaireTemplateStatus | "all") => void
  onImport?: () => void
  onNewTemplate: () => void
  onTogglePreview: () => void
  onToggleTemplates?: () => void
  onToggleRules?: () => void
  onToggleBlocks?: () => void
  onSave: () => void
  onPublish: () => void
  onShare?: () => void
  previewOpen: boolean
  canManage: boolean
  onVersionRestored?: (template: QuestionnaireTemplate) => void
  publishDisabled?: boolean
  publishDisabledReason?: string
  shareDisabled?: boolean
  shareDisabledReason?: string
  savePending?: boolean
}

export function QuestionnaireBuilderHeader({
  search,
  status,
  template,
  autoSaveStatus,
  onSearchChange,
  onStatusChange,
  onImport,
  onNewTemplate,
  onTogglePreview,
  onToggleTemplates,
  onToggleRules,
  onToggleBlocks,
  onSave,
  onPublish,
  onShare,
  previewOpen,
  canManage,
  onVersionRestored,
  publishDisabled,
  publishDisabledReason = "Selecione um template inativo para publicar.",
  shareDisabled,
  shareDisabledReason = "Publique o template (status Ativo) para compartilhar.",
  savePending,
}: QuestionnaireBuilderHeaderProps) {
  const importAvailable = typeof onImport === "function"
  const shareAvailable = typeof onShare === "function"
  return (
    <div className="flex shrink-0 flex-col gap-3">
      <PageHeader
        compact
        breadcrumbs={
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/questionarios/templates" className="hover:text-foreground">
                Questionários
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li className="font-medium text-foreground" aria-current="page">
              Builder
            </li>
          </ol>
        }
        title="Builder de Questionários"
        description="Monte templates, seções e perguntas com preview em tempo real."
        actions={
          <PageActions>
            <PageActionsGroup aria-label="Consulta e versões">
              <AutoSaveIndicator status={autoSaveStatus} />
              <VersionsMenu
                template={template}
                canManage={canManage}
                onRestored={onVersionRestored}
              />
            </PageActionsGroup>
            <PageActionsGroup
              variant="primary"
              aria-label="Publicação"
            >
              {canManage ? (
                <>
                  <Button
                    type="button"
                    variant="crmSecondary"
                    disabled={savePending}
                    onClick={onSave}
                    aria-label="Salvar alterações"
                  >
                    <Save className="size-3.5" />
                    Salvar
                  </Button>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="crmPrimary"
                          disabled={publishDisabled}
                          onClick={onPublish}
                          aria-label="Publicar template"
                          title={
                            publishDisabled ? publishDisabledReason : undefined
                          }
                        />
                      }
                    >
                      <Rocket className="size-3.5" />
                      Publicar
                    </TooltipTrigger>
                    {publishDisabled ? (
                      <TooltipContent>{publishDisabledReason}</TooltipContent>
                    ) : (
                      <TooltipContent>
                        Ativa o template para uso operacional (status Ativo).
                      </TooltipContent>
                    )}
                  </Tooltip>
                  {shareAvailable ? (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            type="button"
                            variant="crmSecondary"
                            disabled={shareDisabled}
                            onClick={onShare}
                            aria-label="Compartilhar questionário"
                            title={
                              shareDisabled ? shareDisabledReason : undefined
                            }
                          />
                        }
                      >
                        <Share2 className="size-3.5" />
                        <span className="hidden sm:inline">Compartilhar</span>
                      </TooltipTrigger>
                      <TooltipContent>
                        {shareDisabled
                          ? shareDisabledReason
                          : "Gera link público (submission + share) para um Lead."}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </>
              ) : null}
            </PageActionsGroup>
          </PageActions>
        }
      />

      <div className={cn(crmFilterCardClass, "flex flex-col gap-3")}>
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CrmFilterGroup
            label="Navegação e consulta"
            className="min-w-0 flex-1"
          >
            <FilterSearch
              label="Buscar template"
              placeholder="Buscar template..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              containerClassName="w-full min-w-[12rem] max-w-full basis-full sm:w-auto sm:min-w-[14rem] sm:max-w-[18rem] sm:basis-[14rem] sm:flex-1"
              className={cn(crmFilterFieldClass, "pl-10! pr-3!")}
            />
            <select
              value={status}
              aria-label="Filtrar por status"
              onChange={(event) =>
                onStatusChange(
                  event.target.value as QuestionnaireTemplateStatus | "all",
                )
              }
              className={cn(
                crmFilterFieldClass,
                "min-w-[9.5rem] cursor-pointer appearance-none",
              )}
            >
              <option value="all">Todos os status</option>
              {QUESTIONNAIRE_TEMPLATE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {statusLabels[item]}
                </option>
              ))}
            </select>
          </CrmFilterGroup>

          <div className="flex min-w-0 flex-wrap items-center gap-[var(--if-layout-button-gap)]">
            <CrmFilterGroup label="Edição">
              <PermissionGate permission="questionnaires:manage">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="crmSecondary"
                        disabled={!importAvailable}
                        onClick={onImport}
                        aria-label="Importar template"
                        aria-disabled={!importAvailable}
                        title={
                          importAvailable
                            ? undefined
                            : "Importação por arquivo ainda sem contrato de formato na API."
                        }
                      />
                    }
                  >
                    <Upload className="size-3.5" />
                    <span className="hidden sm:inline">Importar</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    {importAvailable
                      ? "Importar estrutura de template"
                      : "Indisponível: não há endpoint/contrato de importação de questionários. Não inventar formato até definição oficial."}
                  </TooltipContent>
                </Tooltip>
                <Button
                  type="button"
                  variant="crmPrimary"
                  onClick={onNewTemplate}
                  aria-label="Novo template"
                >
                  <Plus className="size-3.5" />
                  Novo template
                </Button>
              </PermissionGate>

              {onToggleBlocks && template ? (
                <Button
                  type="button"
                  variant="crmSecondary"
                  onClick={onToggleBlocks}
                  aria-label="Inserir bloco"
                >
                  <Layers className="size-3.5" />
                  <span className="hidden md:inline">Inserir bloco</span>
                </Button>
              ) : null}

              {onToggleRules && template ? (
                <Button
                  type="button"
                  variant="crmSecondary"
                  onClick={onToggleRules}
                  aria-label="Editor de regras"
                >
                  <GitBranch className="size-3.5" />
                  <span className="hidden md:inline">Regras</span>
                </Button>
              ) : null}
            </CrmFilterGroup>

            <CrmFilterGroup label="Visualização">
              {onToggleTemplates ? (
                <Button
                  type="button"
                  variant="crmSecondary"
                  className="xl:hidden"
                  onClick={onToggleTemplates}
                  aria-label="Abrir templates"
                >
                  <ClipboardList className="size-3.5" />
                  Templates
                </Button>
              ) : null}

              <Button
                type="button"
                variant="crmSecondary"
                aria-pressed={previewOpen}
                onClick={onTogglePreview}
                aria-expanded={previewOpen}
                aria-controls="questionnaire-preview-panel"
                aria-label={previewOpen ? "Recolher preview" : "Abrir preview"}
                className={
                  previewOpen
                    ? "border-[#C09048] bg-[#FBF6EF] text-[#10294B]"
                    : undefined
                }
              >
                <Eye className="size-3.5" />
                Preview
              </Button>
            </CrmFilterGroup>
          </div>
        </div>
      </div>
    </div>
  )
}
