import type { QuestionnaireTemplateVersion } from "@/lib/data-access/modules/questionnaires"

export type VersionsMenuState =
  | { kind: "no-template" }
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "empty" }
  | { kind: "ready"; versions: QuestionnaireTemplateVersion[] }

export function resolveVersionsMenuState(input: {
  templateId: string | null
  isLoading: boolean
  isError: boolean
  versions: QuestionnaireTemplateVersion[] | undefined
}): VersionsMenuState {
  if (!input.templateId) return { kind: "no-template" }
  if (input.isLoading) return { kind: "loading" }
  if (input.isError) return { kind: "error" }
  const versions = input.versions ?? []
  if (versions.length === 0) return { kind: "empty" }
  return { kind: "ready", versions }
}

export function isCurrentPublishedVersion(
  versionNumber: number,
  currentTemplateVersion: number | undefined,
) {
  return versionNumber === currentTemplateVersion
}

export function canRestorePublishedVersion(
  versionNumber: number,
  currentTemplateVersion: number | undefined,
) {
  if (typeof currentTemplateVersion !== "number") return false
  return versionNumber !== currentTemplateVersion
}

export function publisherLabel(
  version: Pick<QuestionnaireTemplateVersion, "publishedBy" | "publishedById">,
) {
  const name = version.publishedBy?.name?.trim()
  if (name) return name
  if (version.publishedById) return "Usuário do sistema"
  return "Responsável não registrado"
}

export type VersionPreviewField = {
  key: string
  label: string
  type: string
  required: boolean
  order: number
  sectionKey: string | null
  placeholder: string | null
  helpText: string | null
  optionsCount: number
  settingsKeys: string[]
}

export type VersionPreviewSection = {
  key: string
  title: string
  fields: VersionPreviewField[]
}

export type VersionPreviewSummary = {
  fieldCount: number
  sectionCount: number
  branch: string | null
  fieldLabels: string[]
  sections: VersionPreviewSection[]
  unsectionedFields: VersionPreviewField[]
  rulesCount: number
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function readPreviewField(raw: unknown, index: number): VersionPreviewField | null {
  const field = asRecord(raw)
  if (!field) return null
  if (typeof field.key !== "string" || typeof field.label !== "string") return null
  const settings = asRecord(field.settings) ?? {}
  const sectionFromSettings =
    typeof settings.section === "string" ? settings.section : null
  const sectionKey =
    typeof field.sectionKey === "string" ? field.sectionKey : sectionFromSettings
  return {
    key: field.key,
    label: field.label.trim() || field.key,
    type: typeof field.type === "string" ? field.type : "TEXT",
    required: field.required === true,
    order: typeof field.order === "number" ? field.order : index,
    sectionKey,
    placeholder: typeof field.placeholder === "string" ? field.placeholder : null,
    helpText: typeof field.helpText === "string" ? field.helpText : null,
    optionsCount: Array.isArray(field.options) ? field.options.length : 0,
    settingsKeys: Object.keys(settings).sort(),
  }
}

/** Preview somente leitura — não altera o template atual. */
export function summarizeVersionDefinition(
  definition: unknown,
): VersionPreviewSummary {
  const empty: VersionPreviewSummary = {
    fieldCount: 0,
    sectionCount: 0,
    branch: null,
    fieldLabels: [],
    sections: [],
    unsectionedFields: [],
    rulesCount: 0,
  }
  const record = asRecord(definition)
  if (!record) return empty

  const rawFields = Array.isArray(record.fields) ? record.fields : []
  const rawSections = Array.isArray(record.sections) ? record.sections : []
  const fields = rawFields
    .map((field, index) => readPreviewField(field, index))
    .filter((field): field is VersionPreviewField => Boolean(field))
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key))

  const sectionMeta = new Map<string, string>()
  for (const section of rawSections) {
    const item = asRecord(section)
    if (!item || typeof item.key !== "string") continue
    const title =
      typeof item.title === "string" && item.title.trim()
        ? item.title.trim()
        : item.key
    sectionMeta.set(item.key, title)
  }

  const grouped = new Map<string, VersionPreviewField[]>()
  const unsectionedFields: VersionPreviewField[] = []
  for (const field of fields) {
    if (!field.sectionKey) {
      unsectionedFields.push(field)
      continue
    }
    const list = grouped.get(field.sectionKey) ?? []
    list.push(field)
    grouped.set(field.sectionKey, list)
    if (!sectionMeta.has(field.sectionKey)) {
      sectionMeta.set(field.sectionKey, field.sectionKey)
    }
  }

  const sections: VersionPreviewSection[] = [...sectionMeta.entries()]
    .map(([key, title]) => ({
      key,
      title,
      fields: grouped.get(key) ?? [],
    }))
    .filter((section) => section.fields.length > 0)

  return {
    fieldCount: fields.length,
    sectionCount: sections.length,
    branch: typeof record.branch === "string" ? record.branch : null,
    fieldLabels: fields.map((field) => field.label).slice(0, 12),
    sections,
    unsectionedFields,
    rulesCount: Array.isArray(record.rules) ? record.rules.length : 0,
  }
}

export function buildRestoreConfirmCopy(versionNumber: number) {
  return {
    title: `Restaurar versão v${versionNumber}?`,
    description:
      `Será restaurada a configuração da versão v${versionNumber}. O estado atual do editor será publicado no histórico e, em seguida, uma nova versão será criada com a cópia desse snapshot. As versões anteriores permanecem intactas e auditáveis.`,
    confirmLabel: "Restaurar esta versão",
  }
}

export function buildRestoreSuccessCopy(input: {
  restoredFromVersion: number
  publishedVersion: number
}) {
  return {
    title: "Versão restaurada",
    description: `A configuração de v${input.restoredFromVersion} foi publicada como v${input.publishedVersion}. O histórico anterior permanece preservado.`,
  }
}
