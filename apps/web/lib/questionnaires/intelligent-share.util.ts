import type { QuestionnaireTemplate } from "@/lib/data-access/modules/questionnaires"
import { questionnaireBranchLabel } from "@/lib/questionnaires/lead-questionnaire-summary"

import {
  canSharePublishedTemplate,
  type ShareableTemplate,
} from "./builder-share.util"

export type IntelligentShareContext = "builder" | "leads"

export type ShareableTemplateOption = {
  id: string
  name: string
  status: string
  version: number
  productLabel: string
  updatedAt?: string
}

/** Extrai o rótulo de produto/ramo a partir de settings do template. */
export function templateProductLabel(
  template: Pick<QuestionnaireTemplate, "settings"> | null | undefined,
): string {
  if (!template?.settings || typeof template.settings !== "object") {
    return "Personalizado"
  }
  const settings = template.settings as Record<string, unknown>
  const branch =
    typeof settings.branch === "string"
      ? settings.branch
      : typeof settings.wizardBranch === "string"
        ? settings.wizardBranch
        : null
  return questionnaireBranchLabel(branch) ?? "Personalizado"
}

export function toShareableTemplateOption(
  template: QuestionnaireTemplate,
): ShareableTemplateOption {
  return {
    id: template.id,
    name: template.name,
    status: template.status,
    version: template.version,
    productLabel: templateProductLabel(template),
    updatedAt: template.updatedAt,
  }
}

/** Templates ativos (publicados) elegíveis para compartilhamento. */
export function filterShareableTemplates(
  templates: QuestionnaireTemplate[],
): ShareableTemplateOption[] {
  return templates
    .filter((template) =>
      canSharePublishedTemplate(template as ShareableTemplate),
    )
    .map(toShareableTemplateOption)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
}

export function formatPublishedVersionLabel(input: {
  versionNumber?: number | null
  templateVersion?: number | null
}) {
  const version = input.versionNumber ?? input.templateVersion
  if (!version || version < 1) return "Versão publicada indisponível"
  return `Versão publicada v${version}`
}

export function resolveLatestPublishedVersionNumber(
  versions: Array<{ versionNumber: number }> | null | undefined,
  fallbackTemplateVersion?: number | null,
) {
  if (versions && versions.length > 0) {
    return Math.max(...versions.map((item) => item.versionNumber))
  }
  return fallbackTemplateVersion && fallbackTemplateVersion > 0
    ? fallbackTemplateVersion
    : null
}

export function shareDialogLeadModes(context: IntelligentShareContext) {
  if (context === "leads") {
    return ["locked-lead"] as const
  }
  return ["existing-lead", "create-lead", "anonymous"] as const
}
