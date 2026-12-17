"use client"

import {
  Briefcase,
  ExternalLink,
  Eye,
  MoreHorizontal,
} from "lucide-react"
import { hasPermission } from "@repo/auth"

import { StatusPill } from "@/components/crm/primitives"
import { LeadActionMenuContent } from "@/components/leads/lead-action-menu"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon"
import {
  LEAD_STATUS_LABEL,
  LEAD_STATUS_TONE,
} from "@/components/leads/lead-shared"
import type { Lead } from "@/lib/data-access/modules/leads"
import { leadOwnerDisplayName } from "@/lib/leads/lead-owner"
import { leadPipelinePresentation } from "@/lib/leads/lead-pipeline-clarity"
import { leadWhatsAppHref } from "@/lib/leads/lead-operational-signals"
import { cn } from "@/lib/utils"

export type LeadListMobileHandlers = {
  session: Parameters<typeof hasPermission>[0]
  canConvertLeads: boolean
  canViewDeals: boolean
  convertPending: boolean
  deletePending: boolean
  onOpen: (lead: Lead) => void
  onSchedule: (lead: Lead) => void
  onConvert: (lead: Lead) => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
  onQuestionnaire: (lead: Lead) => void
  onShareQuestionnaire: (lead: Lead) => void
  onOpenDeal: (dealId: string) => void
}

function MobileCard({
  lead,
  handlers,
}: {
  lead: Lead
  handlers: LeadListMobileHandlers
}) {
  const wa = leadWhatsAppHref(lead.phone)
  const pipeline = leadPipelinePresentation(lead)
  const owner = leadOwnerDisplayName(lead) || "—"

  return (
    <article className="rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] p-3.5! text-[var(--commercial-ink)] shadow-[var(--commercial-shadow)]">
      <button
        type="button"
        className="flex w-full min-w-0 flex-col gap-2 text-left"
        onClick={() => handlers.onOpen(lead)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">
              {lead.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-[var(--commercial-muted)]">
              {owner}
              {lead.source ? ` · ${lead.source}` : ""}
            </p>
          </div>
          <StatusPill
            tone={LEAD_STATUS_TONE[lead.status]}
            size="sm"
            className="shrink-0"
          >
            {LEAD_STATUS_LABEL[lead.status]}
          </StatusPill>
        </div>
        <div className="space-y-0.5 text-[13px] text-[var(--commercial-ink)]">
          {lead.phone ? <p className="truncate">{lead.phone}</p> : null}
          {lead.email ? (
            <p className="truncate text-[var(--commercial-muted)]">
              {lead.email}
            </p>
          ) : null}
        </div>
        <p
          className={cn(
            "text-xs font-medium",
            pipeline.converted
              ? "text-[var(--crm-pill-success-fg)]"
              : "text-[var(--crm-pill-danger-fg)]",
          )}
        >
          {pipeline.statusLabel}
          {pipeline.stageLabel ? ` · ${pipeline.stageLabel}` : ""}
        </p>
      </button>

      <div
        className="mt-3! flex flex-wrap items-center gap-2"
        onClick={(event) => event.stopPropagation()}
      >
        {pipeline.showConvert && handlers.canConvertLeads ? (
          <Button
            type="button"
            variant="crmPrimary"
            size="sm"
            disabled={handlers.convertPending}
            onClick={() => handlers.onConvert(lead)}
          >
            <Briefcase className="size-3.5" />
            Converter
          </Button>
        ) : null}
        {pipeline.showOpenDeal && handlers.canViewDeals && lead.dealId ? (
          <Button
            type="button"
            variant="crmSecondary"
            size="sm"
            onClick={() => handlers.onOpenDeal(lead.dealId!)}
          >
            <ExternalLink className="size-3.5" />
            Negócio
          </Button>
        ) : null}
        <Button
          type="button"
          variant="whatsapp"
          size="sm"
          disabled={!wa}
          onClick={() => {
            if (wa) window.open(wa, "_blank", "noopener,noreferrer")
          }}
        >
          <WhatsAppIcon className="size-3.5" />
          WhatsApp
        </Button>
        <Button
          type="button"
          variant="crmSecondary"
          size="icon-sm"
          aria-label="Abrir lead"
          onClick={() => handlers.onOpen(lead)}
        >
          <Eye className="size-3.5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Mais ações"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--commercial-border)] text-[var(--commercial-muted)] hover:bg-[var(--commercial-hover)] hover:text-[var(--commercial-ink)]"
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <LeadActionMenuContent
            lead={lead}
            handlers={{
              session: handlers.session,
              convertPending: handlers.convertPending,
              deletePending: handlers.deletePending,
              onSchedule: handlers.onSchedule,
              onConvert: handlers.onConvert,
              onEdit: handlers.onEdit,
              onDelete: handlers.onDelete,
              onQuestionnaire: handlers.onQuestionnaire,
              onShareQuestionnaire: handlers.onShareQuestionnaire,
              onOpenDeal: handlers.onOpenDeal,
            }}
          />
        </DropdownMenu>
      </div>
    </article>
  )
}

export function LeadListMobile({
  leads,
  loading = false,
  handlers,
}: {
  leads: Lead[]
  loading?: boolean
  handlers: LeadListMobileHandlers
}) {
  if (loading) {
    return (
      <p className="px-1 py-6 text-sm text-[var(--commercial-muted)] md:hidden">
        Carregando leads…
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3 md:hidden">
      {leads.map((lead) => (
        <MobileCard key={lead.id} lead={lead} handlers={handlers} />
      ))}
    </div>
  )
}
