"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Copy, Link2, Loader2, Search } from "lucide-react"

import { formControlClassName, formSelectClassName } from "@/components/design-system/forms"
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { getErrorMessage } from "@/lib/data-access"
import {
  useCreateLead,
  useLeadDuplicates,
  useLeads,
  type Lead,
} from "@/lib/data-access/modules/leads"
import {
  publishQuestionnaireTemplateVersion,
  useCreateQuestionnaireShare,
  useCreateQuestionnaireSubmission,
  useQuestionnaireTemplateVersions,
  useQuestionnaireTemplates,
  QUESTIONNAIRE_ORIGINS,
  type QuestionnaireOrigin,
  type QuestionnaireTemplate,
} from "@/lib/data-access/modules/questionnaires"
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value"
import {
  buildQuestionnairePublicUrl,
  buildQuestionnaireWhatsAppHref,
  canSharePublishedTemplate,
  describeAnonymousShareLimitation,
} from "@/lib/questionnaires/builder-share.util"
import {
  filterShareableTemplates,
  formatPublishedVersionLabel,
  resolveLatestPublishedVersionNumber,
  type IntelligentShareContext,
  type ShareableTemplateOption,
} from "@/lib/questionnaires/intelligent-share.util"
import { cn } from "@/lib/utils"

const EXPIRY_OPTIONS = [7, 14, 30] as const

const ORIGIN_LABELS: Record<QuestionnaireOrigin, string> = {
  SITE: "Site da corretora",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  INTERNAL: "Link direto",
  PHONE: "Telefone",
  INDICATION: "Indicação",
}

type ShareMode = "existing-lead" | "create-lead" | "anonymous"

type ShareLeadRef = {
  id: string
  name: string
  phone?: string | null
  document?: string | null
  email?: string | null
}

export type IntelligentQuestionnaireShareDialogProps = {
  open: boolean
  context: IntelligentShareContext
  canManage: boolean
  onOpenChange: (open: boolean) => void
  /** Builder: template pré-selecionado no workspace. */
  initialTemplate?: QuestionnaireTemplate | null
  /** Leads: Lead travado — não pede dados novamente. */
  lockedLead?: Lead | null
}

function SectionCard({
  step,
  title,
  children,
  className,
}: {
  step: number
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] p-3.5! shadow-[var(--commercial-shadow)] sm:p-4!",
        className,
      )}
    >
      <header className="mb-3! flex items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--avila-navy-900)] text-[11px] font-semibold text-[var(--avila-paper)]">
          {step}
        </span>
        <h3 className="text-sm font-semibold text-[var(--commercial-ink)]">
          {title}
        </h3>
      </header>
      {children}
    </section>
  )
}

export function IntelligentQuestionnaireShareDialog({
  open,
  context,
  canManage,
  onOpenChange,
  initialTemplate = null,
  lockedLead = null,
}: IntelligentQuestionnaireShareDialogProps) {
  const locked = context === "leads"
  const [mode, setMode] = useState<ShareMode>("existing-lead")
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  )
  const [leadQuery, setLeadQuery] = useState("")
  const [selectedLead, setSelectedLead] = useState<ShareLeadRef | null>(null)
  const [days, setDays] = useState<(typeof EXPIRY_OPTIONS)[number]>(14)
  const [origin, setOrigin] = useState<QuestionnaireOrigin>(
    locked ? "WHATSAPP" : "INTERNAL",
  )
  const [issuedUrl, setIssuedUrl] = useState<string | null>(null)
  const [issuedMeta, setIssuedMeta] = useState<{
    submissionId: string
    shareId: string
    templateName: string
    versionLabel: string
  } | null>(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [newLeadName, setNewLeadName] = useState("")
  const [newLeadPhone, setNewLeadPhone] = useState("")
  const [newLeadDocument, setNewLeadDocument] = useState("")
  const [newLeadEmail, setNewLeadEmail] = useState("")

  const templatesQuery = useQuestionnaireTemplates({
    status: "active",
    page: 1,
    limit: 50,
  })
  const shareableOptions = useMemo(
    () =>
      open
        ? filterShareableTemplates(templatesQuery.data?.data ?? [])
        : ([] as ShareableTemplateOption[]),
    [open, templatesQuery.data?.data],
  )

  const selectedOption =
    shareableOptions.find((item) => item.id === selectedTemplateId) ?? null

  const versionsQuery = useQuestionnaireTemplateVersions(
    open ? selectedTemplateId : null,
  )
  const publishedVersionNumber = resolveLatestPublishedVersionNumber(
    versionsQuery.data,
    selectedOption?.version,
  )
  const versionLabel = formatPublishedVersionLabel({
    versionNumber: publishedVersionNumber,
    templateVersion: selectedOption?.version,
  })

  const debouncedLeadQuery = useDebouncedValue(leadQuery, 300)
  const leadsQuery = useLeads(
    { search: debouncedLeadQuery.trim(), page: 1, limit: 8 },
    { enabled: open && !locked && mode === "existing-lead" },
  )
  const duplicatesQuery = useLeadDuplicates({
    document: newLeadDocument,
    enabled: open && !locked && mode === "create-lead",
  })
  const createSubmission = useCreateQuestionnaireSubmission()
  const createShare = useCreateQuestionnaireShare()
  const createLead = useCreateLead()

  const leadOptions = leadsQuery.data?.data ?? []
  const duplicateLeads = duplicatesQuery.data ?? []
  const activeLead = locked ? lockedLead : selectedLead
  const shareable = Boolean(
    selectedOption && canSharePublishedTemplate(selectedOption),
  )

  const whatsappHref = useMemo(() => {
    if (!issuedUrl) return null
    return buildQuestionnaireWhatsAppHref({
      url: issuedUrl,
      phone: activeLead?.phone ?? newLeadPhone,
      templateName: selectedOption?.name ?? issuedMeta?.templateName,
    })
  }, [
    issuedUrl,
    activeLead?.phone,
    newLeadPhone,
    selectedOption?.name,
    issuedMeta?.templateName,
  ])

  useEffect(() => {
    if (!open) {
      setMode("existing-lead")
      setLeadQuery("")
      setSelectedLead(null)
      setIssuedUrl(null)
      setIssuedMeta(null)
      setCopied(false)
      setError(null)
      setPending(false)
      setNewLeadName("")
      setNewLeadPhone("")
      setNewLeadDocument("")
      setNewLeadEmail("")
      setDays(14)
      setOrigin(locked ? "WHATSAPP" : "INTERNAL")
      setSelectedTemplateId(null)
      return
    }
    // Pré-seleciona só o template do workspace Builder quando ainda elegível.
    if (
      initialTemplate?.id &&
      canSharePublishedTemplate(initialTemplate)
    ) {
      setSelectedTemplateId(initialTemplate.id)
    } else {
      setSelectedTemplateId(null)
    }
    if (lockedLead) {
      setSelectedLead(lockedLead)
      setMode("existing-lead")
    }
  }, [open, initialTemplate, locked, lockedLead])

  useEffect(() => {
    if (!open || selectedTemplateId) return
    // Auto-seleciona apenas quando há um único template elegível.
    if (shareableOptions.length === 1) {
      setSelectedTemplateId(shareableOptions[0]!.id)
    }
  }, [open, selectedTemplateId, shareableOptions])

  useEffect(() => {
    if (!open || !selectedTemplateId) return
    const stillValid = shareableOptions.some(
      (item) => item.id === selectedTemplateId,
    )
    if (!stillValid && shareableOptions.length > 0) {
      setSelectedTemplateId(null)
    }
  }, [open, selectedTemplateId, shareableOptions])

  async function ensurePublishedVersion(templateId: string) {
    const versions = versionsQuery.data
    if (versions && versions.length > 0) return
    await publishQuestionnaireTemplateVersion(templateId)
    await versionsQuery.refetch()
  }

  async function resolveLeadId(): Promise<string | undefined> {
    if (locked) {
      if (!lockedLead) {
        throw new Error("Lead não identificado para compartilhamento.")
      }
      return lockedLead.id
    }
    if (mode === "anonymous") return undefined
    if (mode === "existing-lead") {
      if (!selectedLead) {
        throw new Error("Selecione um Lead existente para compartilhar.")
      }
      return selectedLead.id
    }
    if (duplicateLeads.length > 0) {
      throw new Error(
        "Já existe Lead com este documento. Selecione o cadastro existente para evitar duplicidade.",
      )
    }
    if (!newLeadName.trim()) {
      throw new Error("Informe o nome do interessado.")
    }
    const lead = await createLead.mutateAsync({
      name: newLeadName.trim(),
      phone: newLeadPhone.trim() || undefined,
      email: newLeadEmail.trim() || undefined,
      document: newLeadDocument.trim() || undefined,
      documentType: newLeadDocument.trim() ? "cpf" : undefined,
      source: "questionario",
    })
    setSelectedLead(lead)
    return lead.id
  }

  async function generateLink() {
    if (!canManage) return
    if (!selectedTemplateId || !selectedOption) {
      setError("Selecione um questionário publicado.")
      return
    }
    if (!shareable) {
      setError("Publique o template (status Ativo) antes de compartilhar.")
      return
    }
    setError(null)
    setCopied(false)
    setPending(true)
    try {
      await ensurePublishedVersion(selectedTemplateId)
      const leadId = await resolveLeadId()
      const submission = await createSubmission.mutateAsync({
        templateId: selectedTemplateId,
        leadId,
        status: "draft",
        mode: "EXTERNAL",
        origin,
      })
      const share = await createShare.mutateAsync({
        submissionId: submission.id,
        expiresInDays: days,
      })
      if (!share.token) {
        throw new Error(
          "O link foi criado, mas o endereço não pôde ser exibido. Tente novamente.",
        )
      }
      const url = buildQuestionnairePublicUrl(
        share.token,
        window.location.origin,
      )
      setIssuedUrl(url)
      setIssuedMeta({
        submissionId: submission.id,
        shareId: share.id,
        templateName: selectedOption.name,
        versionLabel,
      })
    } catch (cause) {
      setError(getErrorMessage(cause, "Não foi possível gerar o link."))
    } finally {
      setPending(false)
    }
  }

  async function copyLink() {
    if (!issuedUrl) return
    setError(null)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(issuedUrl)
      } else {
        throw new Error("clipboard-unavailable")
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback para contextos sem permissão de clipboard (ex.: automação).
      try {
        const input = document.createElement("textarea")
        input.value = issuedUrl
        input.setAttribute("readonly", "")
        input.style.position = "fixed"
        input.style.left = "-9999px"
        document.body.appendChild(input)
        input.select()
        const ok = document.execCommand("copy")
        document.body.removeChild(input)
        if (!ok) throw new Error("execCommand-failed")
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } catch {
        setError(
          "Não foi possível copiar. Selecione o link e copie manualmente.",
        )
      }
    }
  }

  const leadStepNumber = 1
  const templateStepNumber = 2
  const configStepNumber = 3
  const resultStepNumber = 4

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        showCloseButton
        className={cn(
          "questionnaire-builder avila-crm-canvas flex max-h-[min(92dvh,880px)] flex-col gap-0 overflow-hidden border-[var(--commercial-border)] bg-[var(--avila-ivory)] p-0 text-[var(--commercial-ink)]",
          "w-[calc(100%-1rem)] sm:w-full",
        )}
      >
        <DialogHeader className="shrink-0 gap-1.5 border-b border-[var(--commercial-border)] bg-[var(--commercial-card)] px-4! py-4! pr-12! sm:px-5!">
          <DialogTitle className="text-lg font-semibold tracking-tight">
            Compartilhar questionário
          </DialogTitle>
          <DialogDescription className="text-sm text-[var(--commercial-muted)]">
            {locked
              ? "Lead já identificado. Escolha o questionário publicado, a origem e a validade do link."
              : "Escolha o questionário, o vínculo do Lead e as configurações do link público (E5/E6)."}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4! py-4! sm:space-y-4 sm:px-5!">
          {locked && lockedLead ? (
            <SectionCard step={leadStepNumber} title="Lead selecionado">
              <div className="rounded-lg border border-[var(--crm-pill-success-fg)]/25 bg-[var(--crm-pill-success-bg)] px-3! py-2.5!">
                <p className="font-semibold text-[var(--commercial-ink)]">
                  {lockedLead.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--commercial-muted)]">
                  {[lockedLead.phone, lockedLead.document, lockedLead.email]
                    .filter(Boolean)
                    .join(" · ") || "Sem contato cadastrado"}
                </p>
              </div>
            </SectionCard>
          ) : null}

          {!locked ? (
            <SectionCard step={leadStepNumber} title="Vínculo do Lead">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["existing-lead", "Lead existente"],
                    ["create-lead", "Cadastrar Lead"],
                    ["anonymous", "Sem Lead"],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    className="min-h-9"
                    variant={mode === value ? "crmPrimary" : "crmSecondary"}
                    onClick={() => {
                      setMode(value)
                      setIssuedUrl(null)
                      setIssuedMeta(null)
                      setError(null)
                    }}
                  >
                    {label}
                  </Button>
                ))}
              </div>

              {mode === "existing-lead" ? (
                <div className="mt-3! space-y-2">
                  <label className="block text-sm">
                    <span className="text-xs font-medium text-[var(--commercial-muted)]">
                      Buscar Lead
                    </span>
                    <div className="relative mt-1.5">
                      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--commercial-muted)]" />
                      <Input
                        value={leadQuery}
                        onChange={(event) => setLeadQuery(event.target.value)}
                        placeholder="Nome, telefone ou documento"
                        className="h-10 pl-10!"
                      />
                    </div>
                  </label>
                  {selectedLead ? (
                    <p className="rounded-lg border border-[var(--crm-pill-success-fg)]/25 bg-[var(--crm-pill-success-bg)] px-3! py-2! text-sm">
                      Selecionado: <strong>{selectedLead.name}</strong>
                      {selectedLead.phone ? ` · ${selectedLead.phone}` : ""}
                    </p>
                  ) : null}
                  <ul className="max-h-36 space-y-1.5 overflow-y-auto sm:max-h-40">
                    {leadsQuery.isLoading ? (
                      <li className="text-sm text-[var(--commercial-muted)]">
                        Buscando…
                      </li>
                    ) : leadOptions.length === 0 ? (
                      <li className="text-sm text-[var(--commercial-muted)]">
                        Nenhum Lead encontrado.
                      </li>
                    ) : (
                      leadOptions.map((lead) => (
                        <li key={lead.id}>
                          <button
                            type="button"
                            className={cn(
                              "min-h-11 w-full rounded-lg border px-3! py-2.5! text-left text-sm transition-colors",
                              selectedLead?.id === lead.id
                                ? "border-[var(--avila-navy-900)] bg-[var(--avila-ivory)]"
                                : "border-[var(--commercial-border)] bg-[var(--commercial-card)] hover:border-[var(--commercial-accent)]",
                            )}
                            onClick={() => setSelectedLead(lead)}
                          >
                            <span className="font-medium">{lead.name}</span>
                            <span className="mt-0.5 block text-xs text-[var(--commercial-muted)]">
                              {[lead.phone, lead.document, lead.email]
                                .filter(Boolean)
                                .join(" · ") || "Sem contato"}
                            </span>
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              ) : null}

              {mode === "create-lead" ? (
                <div className="mt-3! grid gap-3 sm:grid-cols-2">
                  <p className="text-xs text-[var(--commercial-muted)] sm:col-span-2">
                    Cadastro via API de Leads, com checagem de duplicados por
                    documento antes de criar.
                  </p>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-xs font-medium text-[var(--commercial-muted)]">
                      Nome *
                    </span>
                    <Input
                      className="mt-1.5 h-10"
                      value={newLeadName}
                      onChange={(event) => setNewLeadName(event.target.value)}
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-xs font-medium text-[var(--commercial-muted)]">
                      Telefone / WhatsApp
                    </span>
                    <Input
                      className="mt-1.5 h-10"
                      value={newLeadPhone}
                      onChange={(event) => setNewLeadPhone(event.target.value)}
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-xs font-medium text-[var(--commercial-muted)]">
                      CPF
                    </span>
                    <Input
                      className="mt-1.5 h-10"
                      value={newLeadDocument}
                      onChange={(event) =>
                        setNewLeadDocument(event.target.value)
                      }
                      placeholder="000.000.000-00"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-xs font-medium text-[var(--commercial-muted)]">
                      E-mail
                    </span>
                    <Input
                      className="mt-1.5 h-10"
                      value={newLeadEmail}
                      onChange={(event) => setNewLeadEmail(event.target.value)}
                    />
                  </label>
                  {duplicateLeads.length > 0 ? (
                    <div className="rounded-lg border border-[var(--crm-pill-warn-fg)]/30 bg-[var(--crm-pill-warn-bg)] px-3! py-2! text-sm text-[var(--crm-pill-warn-fg)] sm:col-span-2">
                      <p className="font-medium">Duplicado encontrado</p>
                      <ul className="mt-1 space-y-1">
                        {duplicateLeads.map((lead) => (
                          <li key={lead.id}>
                            <button
                              type="button"
                              className="underline"
                              onClick={() => {
                                setSelectedLead(lead)
                                setMode("existing-lead")
                                setLeadQuery(lead.name)
                              }}
                            >
                              Usar {lead.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {mode === "anonymous" ? (
                <p className="mt-3! rounded-lg border border-[var(--commercial-border)] bg-[var(--avila-ivory)] px-3! py-2.5! text-sm text-[var(--commercial-ink)]/85">
                  {describeAnonymousShareLimitation()}
                </p>
              ) : null}
            </SectionCard>
          ) : null}

          <SectionCard
            step={templateStepNumber}
            title="Questionário publicado"
          >
            <label className="block text-sm">
              <span className="text-xs font-medium text-[var(--commercial-muted)]">
                Selecione o template ativo
              </span>
              <select
                className={cn(formSelectClassName, "mt-1.5 h-10")}
                value={selectedTemplateId ?? ""}
                disabled={templatesQuery.isLoading || pending}
                onChange={(event) => {
                  setSelectedTemplateId(event.target.value || null)
                  setIssuedUrl(null)
                  setIssuedMeta(null)
                  setError(null)
                }}
                aria-label="Selecionar questionário publicado"
              >
                <option value="">
                  {templatesQuery.isLoading
                    ? "Carregando templates…"
                    : "Selecione um questionário"}
                </option>
                {shareableOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name} · {option.productLabel} · v{option.version}
                  </option>
                ))}
              </select>
            </label>
            {templatesQuery.isError ? (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {getErrorMessage(
                  templatesQuery.error,
                  "Não foi possível listar os questionários.",
                )}
              </p>
            ) : null}
            {!templatesQuery.isLoading &&
            !templatesQuery.isFetching &&
            shareableOptions.length === 0 ? (
              <p className="mt-2 rounded-lg border border-[var(--crm-pill-warn-fg)]/30 bg-[var(--crm-pill-warn-bg)] px-3! py-2! text-sm text-[var(--crm-pill-warn-fg)]">
                Nenhum template ativo encontrado. Publique um questionário no
                Builder antes de compartilhar.
              </p>
            ) : null}
            {selectedOption ? (
              <div className="mt-3! rounded-lg border border-[var(--commercial-border)] bg-[var(--avila-ivory)] px-3! py-2.5!">
                <p className="font-medium text-[var(--commercial-ink)]">
                  {selectedOption.name}
                </p>
                <p className="mt-1 text-xs text-[var(--commercial-muted)]">
                  Produto: {selectedOption.productLabel}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[var(--commercial-ink)]">
                  {versionLabel}
                  {versionsQuery.isLoading ? " · confirmando…" : ""}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[var(--commercial-muted)]">
                Nenhum questionário selecionado — escolha na lista acima.
              </p>
            )}
          </SectionCard>

          <SectionCard step={configStepNumber} title="Configurações do link">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="text-xs font-medium text-[var(--commercial-muted)]">
                  Origem da captação
                </span>
                <select
                  className={cn(formSelectClassName, "mt-1.5 h-10")}
                  value={origin}
                  onChange={(event) =>
                    setOrigin(event.target.value as QuestionnaireOrigin)
                  }
                >
                  {QUESTIONNAIRE_ORIGINS.map((option) => (
                    <option key={option} value={option}>
                      {ORIGIN_LABELS[option]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-xs font-medium text-[var(--commercial-muted)]">
                  Validade do link
                </span>
                <select
                  className={cn(formSelectClassName, "mt-1.5 h-10")}
                  value={days}
                  onChange={(event) =>
                    setDays(
                      Number(
                        event.target.value,
                      ) as (typeof EXPIRY_OPTIONS)[number],
                    )
                  }
                >
                  {EXPIRY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option} dias
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="mt-2 text-xs text-[var(--commercial-muted)]">
              Origem: <strong>{ORIGIN_LABELS[origin]}</strong> · Validade:{" "}
              <strong>{days} dias</strong>
              {selectedOption
                ? ` · ${selectedOption.name} (${versionLabel})`
                : ""}
            </p>
          </SectionCard>

          {issuedUrl && issuedMeta ? (
            <SectionCard step={resultStepNumber} title="Link gerado">
              <div className="space-y-3 rounded-lg border border-[var(--crm-pill-success-fg)]/25 bg-[var(--crm-pill-success-bg)] p-3!">
                <p className="text-xs font-semibold tracking-wide text-[var(--crm-pill-success-fg)] uppercase">
                  Link gerado com sucesso
                </p>
                <p className="text-sm text-[var(--commercial-ink)]">
                  {issuedMeta.templateName} · {issuedMeta.versionLabel}
                  {activeLead
                    ? ` · Lead: ${activeLead.name}`
                    : " · Sem Lead prévio"}
                </p>
                <input
                  readOnly
                  value={issuedUrl}
                  className={cn(formControlClassName, "h-10 font-mono text-xs")}
                  aria-label="Link público do questionário"
                  onFocus={(event) => event.currentTarget.select()}
                />
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <Button
                    type="button"
                    variant="crmSecondary"
                    className="min-h-10 w-full sm:w-auto"
                    onClick={() => void copyLink()}
                  >
                    {copied ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    {copied ? "Copiado" : "Copiar link"}
                  </Button>
                  {whatsappHref ? (
                    <Button
                      type="button"
                      variant="whatsapp"
                      className="min-h-10 w-full sm:w-auto"
                      onClick={() => {
                        window.open(
                          whatsappHref,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }}
                    >
                      <WhatsAppIcon className="size-3.5" />
                      WhatsApp
                    </Button>
                  ) : null}
                </div>
                <p className="text-[11px] text-[var(--commercial-muted)]">
                  O token público não inclui dados pessoais. Submission{" "}
                  <span className="font-mono">
                    {issuedMeta.submissionId.slice(0, 10)}…
                  </span>
                </p>
              </div>
            </SectionCard>
          ) : null}

          {error ? (
            <p
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3! py-2! text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-[var(--commercial-border)] bg-[var(--commercial-card)] px-4! py-3! sm:px-5!">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="crmSecondary"
              className="min-h-10 w-full sm:w-auto"
              onClick={() => onOpenChange(false)}
            >
              Fechar
            </Button>
            <Button
              type="button"
              variant="crmPrimary"
              className="min-h-10 w-full sm:w-auto"
              disabled={
                !canManage ||
                !shareable ||
                !selectedTemplateId ||
                pending ||
                (locked && !lockedLead)
              }
              onClick={() => void generateLink()}
            >
              {pending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Gerando…
                </>
              ) : (
                <>
                  <Link2 className="size-3.5" />
                  Gerar link
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
