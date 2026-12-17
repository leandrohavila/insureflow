import type { QuestionnaireTemplate } from "@/lib/data-access/modules/questionnaires"

/**
 * Publicar (CTA do Builder) = promover `status` para `active`.
 * Distinto de POST /templates/:id/versions (snapshot imutável).
 * Já ativo ⇒ CTA desabilitado; alterações em ativo usam Salvar.
 */
export function isPublishDisabled(
  template: Pick<QuestionnaireTemplate, "status"> | null | undefined,
) {
  return !template || template.status === "active"
}

export function publishDisabledReason(
  template: Pick<QuestionnaireTemplate, "status"> | null | undefined,
  options?: { dirty?: boolean },
) {
  if (!template) return "Selecione um template para publicar."
  if (template.status === "active") {
    if (options?.dirty) {
      return "Template já está ativo. Salve as alterações; use Ativar/Desativar no card para alternar o status operacional."
    }
    return "Template já está ativo. Use Ativar/Desativar no menu do card para alternar o status."
  }
  return "Publica o template tornando o status Ativo para uso operacional."
}
