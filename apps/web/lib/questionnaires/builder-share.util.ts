import { leadPhoneDigits } from "@/lib/leads/lead-operational-signals"

import { questionnairePublicPath } from "./questionnaire-share"

export type ShareableTemplate = {
  id: string
  status: string
  name: string
}

/** Compartilhar exige template ativo (regra operacional atual). */
export function canSharePublishedTemplate(
  template: ShareableTemplate | null | undefined,
) {
  return Boolean(template && template.status === "active")
}

export function buildQuestionnairePublicUrl(token: string, origin?: string) {
  const path = questionnairePublicPath(token)
  if (!origin) return path
  return `${origin.replace(/\/$/, "")}${path}`
}

export function buildQuestionnaireWhatsAppHref(input: {
  url: string
  phone?: string | null
  templateName?: string
}) {
  const message = [
    input.templateName
      ? `Olá! Segue o link do questionário "${input.templateName}":`
      : "Olá! Segue o link do questionário:",
    input.url,
  ].join("\n")
  const text = encodeURIComponent(message)
  const digits = leadPhoneDigits(input.phone)
  if (digits) {
    const withCountry = digits.startsWith("55") ? digits : `55${digits}`
    return `https://wa.me/${withCountry}?text=${text}`
  }
  return `https://wa.me/?text=${text}`
}

/**
 * E6: o complete público cria/identifica o Lead e vincula a submission
 * no mesmo update que conclui (antes do lock de leadId).
 */
export const LEAD_AFTER_PUBLIC_COMPLETE_STATUS = "implemented_on_complete" as const

export function describeAnonymousShareLimitation() {
  return "Gera o link sem Lead prévio. No envio do formulário público, o sistema cria ou identifica o Lead (CPF/e-mail/telefone), vincula a submission e prepara a origem comercial — sem sobrescrever cadastros existentes."
}
